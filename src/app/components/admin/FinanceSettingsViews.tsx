import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Edit2, PauseCircle, PlayCircle, Plus, Save, Settings, Trash2, X } from 'lucide-react';
import { loadCustomersStore } from '../../data/customerStore';
import {
  loadFinanceStore,
  saveFinanceStore,
  type InvoiceCycleRule,
  type PromoCode,
} from '../../data/financeStore';
import { formatBHD } from '../../data/mockOperations';
import { downloadCsv } from '../../data/orderLifecycle';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader, PaginationBar } from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

function formatInvoiceTimestamp(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h24 = date.getHours();
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = String(h24 % 12 || 12).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const sec = String(date.getSeconds()).padStart(2, '0');
  return `${y}/${m}/${d} ${h12}:${min}:${sec} ${ampm}`;
}

export function InvoiceSettingsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InvoiceCycleRule | null>(null);
  const [name, setName] = useState('');
  const [cycle, setCycle] = useState<InvoiceCycleRule['cycle']>('Weekly');
  const [invoiceStart, setInvoiceStart] = useState('Sunday');
  const [invoiceEnd, setInvoiceEnd] = useState('Saturday');
  const [dueDays, setDueDays] = useState('7');
  const [vatPercent, setVatPercent] = useState('10');
  const [autoIssue, setAutoIssue] = useState(true);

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

  const customers = useMemo(() => loadCustomersStore(), []);

  const usageCounts = useMemo(() => {
    const map: Record<string, number> = {};
    customers.forEach((c) => {
      if (c.invoiceSetting) {
        map[c.invoiceSetting] = (map[c.invoiceSetting] ?? 0) + 1;
      }
    });
    return map;
  }, [customers]);

  const sortedRules = useMemo(
    () =>
      [...store.invoiceRules].sort((a, b) => {
        const ca = a.createdAt ?? '2026/01/01 09:00:00 AM';
        const cb = b.createdAt ?? '2026/01/01 09:00:00 AM';
        return sortDir === 'desc' ? cb.localeCompare(ca) : ca.localeCompare(cb);
      }),
    [store.invoiceRules, sortDir],
  );

  const pagedRules = useMemo(
    () => sortedRules.slice((page - 1) * pageSize, page * pageSize),
    [sortedRules, page, pageSize],
  );

  const commit = (next: typeof store) => {
    setStore(next);
    saveFinanceStore(next);
  };

  const openEdit = (rule: InvoiceCycleRule | null) => {
    setEditing(rule);
    setName(rule?.name ?? '');
    setCycle(rule?.cycle ?? 'Weekly');
    setInvoiceStart(rule?.invoiceStart ?? (rule?.cycle === 'Monthly' ? '1st of month' : 'Sunday'));
    setInvoiceEnd(rule?.invoiceEnd ?? (rule?.cycle === 'Monthly' ? 'Last day' : 'Saturday'));
    setDueDays(String(rule?.dueDays ?? 7));
    setVatPercent(String(rule?.vatPercent ?? 10));
    setAutoIssue(rule?.autoIssue ?? true);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: InvoiceCycleRule = {
      id: editing?.id ?? `ir-${Date.now()}`,
      name: name.trim(),
      cycle,
      dueDays: Number(dueDays) || 7,
      vatPercent: Number(vatPercent) || 0,
      autoIssue,
      active: editing?.active ?? true,
      createdAt: editing?.createdAt ?? formatInvoiceTimestamp(new Date()),
      invoiceStart: invoiceStart.trim() || '-',
      invoiceEnd: invoiceEnd.trim() || '-',
    };
    commit({
      ...store,
      invoiceRules: editing
        ? store.invoiceRules.map((r) => (r.id === editing.id ? rec : r))
        : [rec, ...store.invoiceRules],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Invoice setting updated' : 'Invoice setting created' });
  };

  const handleToggleActive = (rule: InvoiceCycleRule) => {
    commit({
      ...store,
      invoiceRules: store.invoiceRules.map((r) =>
        r.id === rule.id ? { ...r, active: !r.active } : r,
      ),
    });
    setOpenMenuId(null);
  };

  const handleDelete = (rule: InvoiceCycleRule) => {
    setOpenMenuId(null);
    const usedBy = usageCounts[rule.name] ?? 0;
    if (usedBy > 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete setting in use',
        description: `${usedBy} customer(s) are assigned to ${rule.name}.`,
      });
      return;
    }
    commit({ ...store, invoiceRules: store.invoiceRules.filter((r) => r.id !== rule.id) });
    pushToast({ type: 'info', title: `${rule.name} deleted` });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'إعدادات الفواتير' : 'Invoice setting'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Invoice setting']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Automated billing cycle setup', 'Assigning invoice rules to merchants']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      {/* Main White Table Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                <th className="px-5 py-3.5 text-start">{isAr ? 'الاسم' : 'NAME'}</th>
                <th className="px-4 py-3.5 text-start">
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.06em] font-semibold text-[#647494] hover:text-[#001036] cursor-pointer"
                  >
                    {isAr ? 'تاريخ الإنشاء' : 'CREATED AT'}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        sortDir === 'asc' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'فترة الفاتورة' : 'INVOICE PERIOD'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'بداية الفاتورة' : 'INVOICE START'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'نهاية الفاتورة' : 'INVOICE END'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'المستخدمون' : 'USERS OF THIS SETTING'}</th>
                <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراء' : 'ACTION'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {pagedRules.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-xs font-medium text-[#52658a]">
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                  </td>
                </tr>
              ) : (
                pagedRules.map((rule) => {
                  const ts = rule.createdAt ?? '2026/01/10 09:30:00 AM';
                  const [datePart, ...timeParts] = ts.split(' ');
                  const timePart = timeParts.join(' ');
                  const usedBy = usageCounts[rule.name] ?? 0;
                  const isOpen = openMenuId === rule.id;
                  return (
                    <tr key={rule.id} className="hover:bg-[#f8fafd]">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#001036]">{rule.name}</span>
                          {!rule.active && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {isAr ? 'متوقف' : 'Off'}
                            </span>
                          )}
                        </div>
                        <span className="block text-[11px] text-[#647494] mt-0.5 tabular-nums">
                          Net-{rule.dueDays} · VAT {rule.vatPercent}% · {rule.autoIssue ? 'Auto-issue' : 'Manual'}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="block text-xs font-semibold text-[#0066ff] tabular-nums">
                          {datePart}
                        </span>
                        <span className="block text-[11px] text-[#647494] tabular-nums mt-0.5">
                          {timePart}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[#001036] font-medium whitespace-nowrap">
                        {rule.cycle}
                      </td>
                      <td className="px-4 py-4 text-[#475569] whitespace-nowrap">
                        {rule.invoiceStart ?? '-'}
                      </td>
                      <td className="px-4 py-4 text-[#475569] whitespace-nowrap">
                        {rule.invoiceEnd ?? '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#eef3fb] text-[#001036] font-semibold text-[11px] tabular-nums">
                          {usedBy} {usedBy === 1 ? 'user' : 'users'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-end relative whitespace-nowrap">
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === rule.id ? null : rule.id))}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                            {isAr ? 'إجراءات' : 'Actions'}
                          </button>
                          {isOpen && (
                            <div className="absolute end-5 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(rule)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(rule)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                {rule.active ? (
                                  <PauseCircle className="w-3.5 h-3.5 text-[#52658a]" />
                                ) : (
                                  <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                )}
                                {rule.active
                                  ? isAr ? 'تعطيل' : 'Disable'
                                  : isAr ? 'تفعيل' : 'Enable'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(rule)}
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
          total={sortedRules.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Invoice Setting' : 'New Invoice Setting'} size="md"
        footer={<>
          <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
          <button type="submit" form="ir-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
        </>}
      >
        <form id="ir-form" onSubmit={handleSave} className="space-y-3.5">
          <label className="block"><span className="text-xs font-semibold block mb-1">Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Monthly Net-15" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="block"><span className="text-xs font-semibold block mb-1">Invoice Period</span>
              <select value={cycle} onChange={(e) => setCycle(e.target.value as InvoiceCycleRule['cycle'])} className="w-full h-9 px-2 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Weekly">Weekly</option>
                <option value="Bi-Weekly">Bi-Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Invoice Start</span>
              <input value={invoiceStart} onChange={(e) => setInvoiceStart(e.target.value)} placeholder="e.g. 1st of month" className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Invoice End</span>
              <input value={invoiceEnd} onChange={(e) => setInvoiceEnd(e.target.value)} placeholder="e.g. Last day" className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block"><span className="text-xs font-semibold block mb-1">Due Days</span>
              <input type="number" value={dueDays} onChange={(e) => setDueDays(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">VAT %</span>
              <input type="number" value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={autoIssue} onChange={(e) => setAutoIssue(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Auto-issue invoices at cycle close
          </label>
        </form>
      </AppModal>
    </div>
  );
}

export function PromotionsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);

  // Filter chip, optional columns, sort & pagination
  const [codeFilterOpen, setCodeFilterOpen] = useState(false);
  const [codeFilter, setCodeFilter] = useState('');
  const [showExtraCols, setShowExtraCols] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<PromoCode['discountType']>('Percent');
  const [value, setValue] = useState('10');
  const [maxDiscount, setMaxDiscount] = useState('3');
  const [startDate, setStartDate] = useState('2026-12-24');
  const [validUntil, setValidUntil] = useState('2027-06-30');
  const [active, setActive] = useState(true);
  const [activeForFirstOrders, setActiveForFirstOrders] = useState(true);
  const [firstN, setFirstN] = useState('1');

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

  const filtered = useMemo(() => {
    const q = codeFilter.trim().toLowerCase();
    return store.promotions.filter((p) => {
      if (q && !p.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.promotions, codeFilter]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  const commit = (next: typeof store) => {
    setStore(next);
    saveFinanceStore(next);
  };

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setDiscountType('Percent');
    setValue('10');
    setMaxDiscount('3');
    setStartDate(new Date().toISOString().slice(0, 10));
    setValidUntil('2027-06-30');
    setActive(true);
    setActiveForFirstOrders(true);
    setFirstN('1');
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const openEdit = (promo: PromoCode) => {
    setEditing(promo);
    setCode(promo.code);
    setDiscountType(promo.discountType);
    setValue(String(promo.value));
    setMaxDiscount(String(promo.maxDiscount));
    setStartDate(promo.startDate ?? '');
    setValidUntil(promo.validUntil);
    setActive(promo.active);
    setActiveForFirstOrders(promo.activeForFirstOrders ?? promo.firstNOrders > 0);
    setFirstN(String(promo.firstNOrders || 1));
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      pushToast({ type: 'error', title: isAr ? 'رمز العرض مطلوب' : 'Promo code is required' });
      return;
    }
    const numericVal = Number(value) || 0;
    const numericCap = discountType === 'Fixed BHD' ? numericVal : Number(maxDiscount) || 0;
    const promo: PromoCode = {
      id: editing?.id ?? `pr-${Date.now()}`,
      code: code.trim().toUpperCase(),
      discountType,
      value: numericVal,
      maxDiscount: numericCap,
      firstNOrders: activeForFirstOrders ? Math.max(1, Number(firstN) || 1) : 0,
      activeForFirstOrders,
      startDate: startDate || undefined,
      validUntil,
      usedCount: editing?.usedCount ?? 0,
      active,
    };
    commit({
      ...store,
      promotions: editing
        ? store.promotions.map((x) => (x.id === editing.id ? promo : x))
        : [promo, ...store.promotions],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing
        ? isAr ? `تم تحديث الرمز ${promo.code}` : `Promotion ${promo.code} updated`
        : isAr ? `تم إنشاء الرمز ${promo.code}` : `Promotion ${promo.code} created`,
    });
  };

  const handleToggleActive = (promo: PromoCode) => {
    commit({
      ...store,
      promotions: store.promotions.map((x) => (x.id === promo.id ? { ...x, active: !x.active } : x)),
    });
    setOpenMenuId(null);
  };

  const handleDelete = (promo: PromoCode) => {
    setOpenMenuId(null);
    commit({ ...store, promotions: store.promotions.filter((x) => x.id !== promo.id) });
    pushToast({ type: 'info', title: isAr ? `تم حذف ${promo.code}` : `${promo.code} deleted` });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-promotions.csv',
      [
        'Code',
        'Type',
        'Start Date',
        'End Date',
        'Active',
        'Active For First Orders',
        'N First Orders',
        'Usage Count',
        'Fix Discount (BHD)',
        'Percent (%)',
        'Max Cap (BHD)',
      ],
      filtered.map((p) => [
        p.code,
        p.discountType,
        p.startDate ?? '',
        p.validUntil,
        p.active ? 'Yes' : 'No',
        (p.activeForFirstOrders ?? p.firstNOrders > 0) ? 'Yes' : 'No',
        p.firstNOrders,
        p.usedCount,
        p.discountType === 'Fixed BHD' ? p.value : '',
        p.discountType === 'Percent' ? p.value : '',
        p.maxDiscount,
      ]),
    );
    pushToast({ type: 'success', title: isAr ? 'تم تصدير العروض' : 'Promotions exported' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'العروض والخصومات' : 'Promotions'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Promotions']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Creating discount & promo codes', 'Restricting codes to first-time orders']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setShowExtraCols((v) => !v)}
            title={showExtraCols ? 'Hide Max Cap & Percent columns' : 'Show Max Cap & Percent columns'}
            aria-label={showExtraCols ? 'Hide extra columns' : 'Show extra columns'}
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
        {/* Filter Chip Toolbar (+ Code) */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center gap-2">
          {codeFilterOpen || codeFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">
                {isAr ? 'الرمز:' : 'Code:'}
              </span>
              <input
                type="text"
                autoFocus={codeFilterOpen && !codeFilter}
                value={codeFilter}
                onChange={(e) => {
                  setCodeFilter(e.target.value);
                  setPage(1);
                }}
                placeholder={isAr ? 'بحث...' : 'Filter...'}
                className="w-32 bg-transparent text-xs font-mono uppercase text-[#001036] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setCodeFilter('');
                  setCodeFilterOpen(false);
                  setPage(1);
                }}
                aria-label="Clear code filter"
                className="text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCodeFilterOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#647494]" />
              {isAr ? 'الرمز' : 'Code'}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                <th className="px-5 py-3.5 text-start">{isAr ? 'الرمز' : 'CODE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'النوع' : 'TYPE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'تاريخ البدء' : 'START DATE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'تاريخ الانتهاء' : 'END DATE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'نشط' : 'ACTIVE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'للطلبات الأولى' : 'ACTIVE FOR FIRST ORDERS'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'عدد الطلبات الأولى' : 'N FIRST ORDERS'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'عدد الاستخدام' : 'USAGE COUNT'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'خصم ثابت' : 'FIX DISCOUNT'}</th>
                {showExtraCols && (
                  <>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'النسبة' : 'PERCENT'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'الحد الأقصى' : 'MAX CAP'}</th>
                  </>
                )}
                <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراءات' : 'ACTIONS'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.length === 0 ? (
                <tr>
                  <td
                    colSpan={showExtraCols ? 12 : 10}
                    className="px-5 py-12 text-center text-xs font-medium text-[#52658a]"
                  >
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                  </td>
                </tr>
              ) : (
                paged.map((p) => {
                  const firstOrdersEnabled = p.activeForFirstOrders ?? p.firstNOrders > 0;
                  const isOpen = openMenuId === p.id;
                  return (
                    <tr key={p.id} className="hover:bg-[#f8fafd]">
                      <td className="px-5 py-4 font-mono font-bold text-[#001036] whitespace-nowrap">
                        {p.code}
                      </td>
                      <td className="px-4 py-4 text-[#001036] font-medium whitespace-nowrap">
                        {p.discountType === 'Percent'
                          ? isAr ? 'نسبة مئوية' : 'Percent'
                          : isAr ? 'مبلغ ثابت' : 'Fixed'}
                      </td>
                      <td className="px-4 py-4 tabular-nums text-[#52658a] whitespace-nowrap">
                        {p.startDate || '-'}
                      </td>
                      <td className="px-4 py-4 tabular-nums text-[#52658a] whitespace-nowrap">
                        {p.validUntil || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {p.active ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            firstOrdersEnabled
                              ? 'bg-[#eef3fb] text-[#001036]'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {firstOrdersEnabled ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                        </span>
                      </td>
                      <td className="px-4 py-4 tabular-nums font-medium text-[#001036] whitespace-nowrap">
                        {firstOrdersEnabled ? p.firstNOrders : '-'}
                      </td>
                      <td className="px-4 py-4 tabular-nums font-semibold text-[#001036] whitespace-nowrap">
                        {p.usedCount}
                      </td>
                      <td className="px-4 py-4 tabular-nums text-[#001036] whitespace-nowrap">
                        {p.discountType === 'Fixed BHD' ? formatBHD(p.value) : '-'}
                      </td>
                      {showExtraCols && (
                        <>
                          <td className="px-4 py-4 tabular-nums text-[#001036] whitespace-nowrap">
                            {p.discountType === 'Percent' ? `${p.value}%` : '-'}
                          </td>
                          <td className="px-4 py-4 tabular-nums text-[#475569] whitespace-nowrap">
                            {formatBHD(p.maxDiscount)}
                          </td>
                        </>
                      )}
                      <td className="px-5 py-4 text-end relative whitespace-nowrap">
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === p.id ? null : p.id))}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                            {isAr ? 'إجراءات' : 'Actions'}
                          </button>
                          {isOpen && (
                            <div className="absolute end-5 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(p)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(p)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                {p.active ? (
                                  <PauseCircle className="w-3.5 h-3.5 text-[#52658a]" />
                                ) : (
                                  <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                )}
                                {p.active
                                  ? isAr ? 'تعطيل' : 'Disable'
                                  : isAr ? 'تفعيل' : 'Enable'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(p)}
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

      {/* Create / Edit Promotion Popup */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? isAr ? 'تعديل العرض' : 'Edit Promotion'
            : isAr ? 'إضافة عرض جديد' : 'New Promotion'
        }
        description={
          isAr
            ? 'حدد رمز الخصم والنوع وفترة الصلاحية وقواعد الطلبات الأولى.'
            : 'Configure promo code, discount type, validity dates, and first-order eligibility.'
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-medium text-[#001036] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="promo-form"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0a1f5c] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              {editing ? (isAr ? 'حفظ التغييرات' : 'Save Changes') : (isAr ? 'إنشاء' : 'Create')}
            </button>
          </>
        }
      >
        <form id="promo-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'الرمز *' : 'Code *'}
              </span>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                placeholder="SAVE15"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono uppercase text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'النوع *' : 'Type *'}
              </span>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as PromoCode['discountType'])}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
              >
                <option value="Percent">{isAr ? 'نسبة مئوية (%)' : 'Percent (%)'}</option>
                <option value="Fixed BHD">{isAr ? 'خصم ثابت (د.ب)' : 'Fixed discount (BHD)'}</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {discountType === 'Percent'
                  ? isAr ? 'نسبة الخصم (%) *' : 'Percent discount (%) *'
                  : isAr ? 'قيمة الخصم الثابت (د.ب) *' : 'Fix discount (BHD) *'}
              </span>
              <input
                type="number"
                min="0"
                step={discountType === 'Percent' ? '1' : '0.05'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
            {discountType === 'Percent' && (
              <label className="block">
                <span className="text-xs font-semibold text-[#334155] block mb-1">
                  {isAr ? 'الحد الأقصى للخصم (د.ب)' : 'Max discount cap (BHD)'}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums text-[#001036] focus:outline-none focus:border-[#001036]"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'تاريخ البدء' : 'Start date'}
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'تاريخ الانتهاء *' : 'End date *'}
              </span>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                required
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
          </div>

          <div className="rounded-xl bg-[#f8fafd] border border-[#e8edf5] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#001036]">
                  {isAr ? 'نشط' : 'Active'}
                </p>
                <p className="text-[11px] text-[#647494]">
                  {isAr ? 'السماح للعملاء باستخدام هذا الرمز فوراً' : 'Allow customers to redeem this promotion code'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => setActive((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  active ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    active
                      ? 'translate-x-6 rtl:-translate-x-6 bg-[#7bfa00]'
                      : 'translate-x-1 rtl:-translate-x-1 bg-white'
                  }`}
                />
              </button>
            </div>

            <div className="border-t border-[#e8edf5] pt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#001036]">
                  {isAr ? 'نشط للطلبات الأولى فقط' : 'Active for first orders'}
                </p>
                <p className="text-[11px] text-[#647494]">
                  {isAr ? 'تقييد الخصم بأول N من طلبات العميل' : 'Restrict eligibility to a customer’s first N orders'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={activeForFirstOrders}
                onClick={() => setActiveForFirstOrders((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  activeForFirstOrders ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    activeForFirstOrders
                      ? 'translate-x-6 rtl:-translate-x-6 bg-[#7bfa00]'
                      : 'translate-x-1 rtl:-translate-x-1 bg-white'
                  }`}
                />
              </button>
            </div>

            {activeForFirstOrders && (
              <label className="block pt-1">
                <span className="text-xs font-semibold text-[#334155] block mb-1">
                  {isAr ? 'عدد الطلبات الأولى (N)' : 'N first orders'}
                </span>
                <input
                  type="number"
                  min="1"
                  value={firstN}
                  onChange={(e) => setFirstN(e.target.value)}
                  className="w-full sm:w-40 h-9 px-3 rounded-lg border border-[#cfd8e8] bg-white text-xs tabular-nums text-[#001036] focus:outline-none focus:border-[#001036]"
                />
              </label>
            )}
          </div>
        </form>
      </AppModal>
    </div>
  );
}

export function CustomerWithdrawSettingView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);
  const [draft, setDraft] = useState(store.customerWithdrawRules);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next = { ...store, customerWithdrawRules: draft };
    setStore(next);
    saveFinanceStore(next);
    pushToast({ type: 'success', title: 'Customer withdrawal rules saved' });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title={isAr ? 'سياسات سحب العملاء' : 'Customer Withdraw'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Customer Withdraw']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <form onSubmit={handleSave} className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block"><span className="text-xs font-semibold block mb-1">Flat Fee (BHD)</span>
            <input type="number" step="0.05" value={draft.flatFee} onChange={(e) => setDraft({ ...draft, flatFee: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Percentage Fee (%)</span>
            <input type="number" step="0.1" value={draft.percentFee} onChange={(e) => setDraft({ ...draft, percentFee: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Minimum Withdrawal (BHD)</span>
            <input type="number" step="1" value={draft.minAmount} onChange={(e) => setDraft({ ...draft, minAmount: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Maximum Withdrawal (BHD)</span>
            <input type="number" step="10" value={draft.maxAmount} onChange={(e) => setDraft({ ...draft, maxAmount: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Auto-Approve Under (BHD)</span>
            <input type="number" step="5" value={draft.autoApproveUnder} onChange={(e) => setDraft({ ...draft, autoApproveUnder: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Settlement SLA</span>
            <input type="text" value={draft.settlementSla} onChange={(e) => setDraft({ ...draft, settlementSla: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm" />
          </label>
        </div>

        <div className="pt-4 border-t border-[#e8edf5] flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
            <Save className="w-4 h-4" />
            Save Policy
          </button>
        </div>
      </form>
    </div>
  );
}
