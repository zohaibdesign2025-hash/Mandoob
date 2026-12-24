import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Edit2,
  PauseCircle,
  PlayCircle,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import {
  loadFleetStore,
  saveFleetStore,
  type WorkingType,
} from '../../data/fleetStore';
import { formatBHD } from '../../data/mockOperations';
import { downloadCsv } from '../../data/orderLifecycle';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader, PaginationBar } from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface WorkingTypesViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

export function WorkingTypesView({ language, onBackHome }: WorkingTypesViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [fleet, setFleet] = useState(loadFleetStore);

  // Reference chip filter, sort, optional columns & pagination
  const [titleFilterOpen, setTitleFilterOpen] = useState(false);
  const [titleFilter, setTitleFilter] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [showExtraCols, setShowExtraCols] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WorkingType | null>(null);
  const [title, setTitle] = useState('');
  const [model, setModel] = useState<WorkingType['model']>('Commission %');
  const [commissionRate, setCommissionRate] = useState('20');
  const [minNegative, setMinNegative] = useState('-50');
  const [maxTopUp, setMaxTopUp] = useState('');
  const [withdrawFee, setWithdrawFee] = useState('0.500');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openMenuId]);

  const driverCounts = useMemo(() => {
    const map: Record<string, number> = {};
    Object.values(fleet.profiles).forEach((p) => {
      map[p.workingTypeId] = (map[p.workingTypeId] ?? 0) + 1;
    });
    return map;
  }, [fleet.profiles]);

  const filtered = useMemo(() => {
    const q = titleFilter.trim().toLowerCase();
    const list = fleet.workingTypes.filter((wt) => {
      if (q && !`${wt.title} ${wt.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) =>
      sortDir === 'asc'
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title),
    );
  }, [fleet.workingTypes, titleFilter, sortDir]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setModel('Commission %');
    setCommissionRate('20');
    setMinNegative('-50');
    setMaxTopUp('');
    setWithdrawFee('0.500');
    setDescription('');
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const openEdit = (wt: WorkingType) => {
    setEditing(wt);
    setTitle(wt.title);
    setModel(wt.model);
    setCommissionRate(String(wt.commissionRate));
    setMinNegative(String(wt.minNegativeBalance));
    setMaxTopUp(wt.maxTopUpBalance != null ? String(wt.maxTopUpBalance) : '');
    setWithdrawFee(String(wt.withdrawFee));
    setDescription(wt.description);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      pushToast({ type: 'error', title: 'Working type title is required' });
      return;
    }
    const parsedMax = maxTopUp.trim() ? Number(maxTopUp) : undefined;
    const record: WorkingType = {
      id: editing?.id ?? `wt-${Date.now()}`,
      title: title.trim(),
      model,
      commissionRate: Number(commissionRate) || 0,
      minNegativeBalance: Number(minNegative) || 0,
      maxTopUpBalance: parsedMax != null && Number.isFinite(parsedMax) ? parsedMax : undefined,
      withdrawFee: Number(withdrawFee) || 0,
      active: editing?.active ?? true,
      description: description.trim() || 'Custom courier payout and commission policy.',
    };
    const next = {
      ...fleet,
      workingTypes: editing
        ? fleet.workingTypes.map((w) => (w.id === editing.id ? record : w))
        : [...fleet.workingTypes, record],
    };
    setFleet(next);
    saveFleetStore(next);
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Working type updated' : 'Working type created',
      description: record.title,
    });
  };

  const toggleActive = (id: string) => {
    const next = {
      ...fleet,
      workingTypes: fleet.workingTypes.map((w) =>
        w.id === id ? { ...w, active: !w.active } : w,
      ),
    };
    setFleet(next);
    saveFleetStore(next);
    setOpenMenuId(null);
  };

  const handleDelete = (wt: WorkingType) => {
    setOpenMenuId(null);
    if ((driverCounts[wt.id] ?? 0) > 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete working type in use',
        description: `${driverCounts[wt.id]} driver(s) are currently assigned to ${wt.title}.`,
      });
      return;
    }
    const next = {
      ...fleet,
      workingTypes: fleet.workingTypes.filter((w) => w.id !== wt.id),
    };
    setFleet(next);
    saveFleetStore(next);
    pushToast({ type: 'info', title: `${wt.title} deleted` });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-working-types.csv',
      [
        'Title',
        'Description',
        'Earning Model',
        'Commission %',
        'Min Driver Balance (BHD)',
        'Max Top-Up Balance (BHD)',
        'Withdraw Fee (BHD)',
        'Status',
        'Assigned Drivers',
      ],
      filtered.map((wt) => [
        wt.title,
        wt.description,
        wt.model,
        wt.commissionRate,
        wt.minNegativeBalance,
        wt.maxTopUpBalance ?? '',
        wt.withdrawFee,
        wt.active ? 'Active' : 'Paused',
        driverCounts[wt.id] ?? 0,
      ]),
    );
    pushToast({ type: 'success', title: 'Working types exported' });
  };

  const formatEarningModel = (m: WorkingType['model']) => {
    if (m === 'Commission %') return 'commission';
    if (m === 'Fixed per order') return 'fixed per order';
    return 'salary + bonus';
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'أنواع العمل' : 'Working type'}
        breadcrumb={['Home', 'Settings', 'Driver Setup', 'Working type']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Setting commission vs fixed earnings', 'Configuring minimum negative balance']}
        onLearnClick={(t) => pushToast({ type: 'info', title: t })}
        extraActions={
          <button
            type="button"
            onClick={() => setShowExtraCols((v) => !v)}
            title={showExtraCols ? 'Hide extra columns' : 'Show Commission & Drivers columns'}
            aria-label={showExtraCols ? 'Hide extra columns' : 'Show Commission & Drivers columns'}
            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
              showExtraCols
                ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                : 'bg-white border-[#dce3ef] text-[#52658a] hover:text-[#001036] hover:bg-[#f1f5fc]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        }
        onExport={handleExport}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: openCreate }}
      />

      {/* Main White Table Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        {/* Filter Chip Toolbar (+ Title) */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center gap-2">
          {titleFilterOpen || titleFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">Title:</span>
              <input
                type="text"
                autoFocus={titleFilterOpen && !titleFilter}
                value={titleFilter}
                onChange={(e) => {
                  setTitleFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter..."
                className="w-32 bg-transparent text-xs text-[#001036] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setTitleFilter('');
                  setTitleFilterOpen(false);
                  setPage(1);
                }}
                aria-label="Clear title filter"
                className="text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setTitleFilterOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#647494]" />
              {isAr ? 'العنوان' : 'Title'}
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                <th className="px-5 py-3.5 text-start">
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.06em] font-semibold text-[#647494] hover:text-[#001036] cursor-pointer"
                  >
                    {isAr ? 'العنوان' : 'TITLE'}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        sortDir === 'desc' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'الوصف' : 'DESCRIPTION'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'نموذج الأرباح' : 'EARNING MODEL'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'الحد الأدنى للرصيد' : 'MINIMUM DRIVER BALANCE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'الحد الأقصى للشحن' : 'MAXIMUM TOP-UP BALANCE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'رسوم السحب' : 'WITHDRAW TRANSACTION FEE'}</th>
                {showExtraCols && (
                  <>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'العمولة' : 'COMMISSION'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'السائقون' : 'DRIVERS'}</th>
                  </>
                )}
                <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراء' : 'ACTION'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={showExtraCols ? 9 : 7}
                    className="px-5 py-12 text-center text-xs text-[#647494]"
                  >
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No working types match your filter.'}
                  </td>
                </tr>
              ) : (
                paged.map((wt) => {
                  const isOpen = openMenuId === wt.id;
                  return (
                    <tr key={wt.id} className="hover:bg-[#f8fafd]">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#001036]">{wt.title}</span>
                          {!wt.active && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {isAr ? 'متوقف' : 'Paused'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#475569] max-w-[260px] truncate">
                        {wt.description}
                      </td>
                      <td className="px-4 py-4 text-[#001036] font-medium whitespace-nowrap">
                        {formatEarningModel(wt.model)}
                      </td>
                      <td className="px-4 py-4 font-mono text-[#001036] tabular-nums whitespace-nowrap">
                        {wt.minNegativeBalance}
                      </td>
                      <td className="px-4 py-4 font-mono text-[#647494] tabular-nums whitespace-nowrap">
                        {wt.maxTopUpBalance != null ? formatBHD(wt.maxTopUpBalance) : '-'}
                      </td>
                      <td className="px-4 py-4 font-mono text-[#647494] tabular-nums whitespace-nowrap">
                        {wt.withdrawFee > 0 ? formatBHD(wt.withdrawFee) : '-'}
                      </td>
                      {showExtraCols && (
                        <>
                          <td className="px-4 py-4 font-semibold text-[#001036] tabular-nums whitespace-nowrap">
                            {wt.commissionRate}%
                          </td>
                          <td className="px-4 py-4 font-semibold text-[#001036] tabular-nums whitespace-nowrap">
                            {driverCounts[wt.id] ?? 0}
                          </td>
                        </>
                      )}
                      <td className="px-5 py-4 text-end relative whitespace-nowrap">
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === wt.id ? null : wt.id))}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                            {isAr ? 'إجراءات' : 'Actions'}
                          </button>
                          {isOpen && (
                            <div className="absolute end-5 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(wt)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleActive(wt.id)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                {wt.active ? (
                                  <PauseCircle className="w-3.5 h-3.5 text-[#52658a]" />
                                ) : (
                                  <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                )}
                                {wt.active
                                  ? isAr ? 'إيقاف مؤقت' : 'Pause'
                                  : isAr ? 'تفعيل' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(wt)}
                                className="w-full px-3 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {isAr ? 'حذف' : 'Delete'}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Working Type' : 'Create Working Type'}
        description="Configure earning model, balance limits, and withdrawal fee."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="wt-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              Save
            </button>
          </>
        }
      >
        <form id="wt-form" onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Title *</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekend Express"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Earning Model</span>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as WorkingType['model'])}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
              >
                <option value="Commission %">Commission %</option>
                <option value="Fixed per order">Fixed per order</option>
                <option value="Salary + Bonus">Salary + Bonus</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Commission %</span>
              <input
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Min Driver Balance</span>
              <input
                type="number"
                step="0.5"
                value={minNegative}
                onChange={(e) => setMinNegative(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Max Top-Up Balance (BHD)</span>
              <input
                type="number"
                step="1"
                value={maxTopUp}
                onChange={(e) => setMaxTopUp(e.target.value)}
                placeholder="Optional ceiling"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Withdraw Fee (BHD)</span>
              <input
                type="number"
                step="0.05"
                value={withdrawFee}
                onChange={(e) => setWithdrawFee(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums"
              />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-semibold text-[#334155] mb-1">Description</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
            />
          </label>
        </form>
      </AppModal>
    </div>
  );
}
