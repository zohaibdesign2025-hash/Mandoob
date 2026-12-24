import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  ChevronDown,
  Download,
  Edit2,
  Grid3X3,
  List,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import { downloadCsv } from '../../../data/orderLifecycle';
import {
  computeLiveQuote,
  loadPricingStore,
  savePricingStore,
  type ZoneBaseFareRule,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

const ORDER_TYPES = ['On-Demand', 'Same-Day', 'Scheduled', 'Multi-Stop'];

function formatPricingTimestamp(date: Date): string {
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

function FilterSelectChip({
  label,
  value,
  options,
  isOpen,
  onOpen,
  onChange,
  onClear,
}: {
  label: string;
  value: string;
  options: string[];
  isOpen: boolean;
  onOpen: () => void;
  onChange: (next: string) => void;
  onClear: () => void;
}) {
  if (isOpen || value) {
    return (
      <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
        <span className="text-[11px] font-semibold text-[#52658a] whitespace-nowrap">{label}:</span>
        <select
          autoFocus={isOpen && !value}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="bg-transparent text-xs font-medium text-[#001036] focus:outline-none cursor-pointer"
        >
          <option value="">All</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onClear}
          aria-label={`Clear ${label} filter`}
          className="text-[#647494] hover:text-[#001036] cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer whitespace-nowrap"
    >
      <Plus className="w-3 h-3 text-[#647494]" />
      {label}
    </button>
  );
}

export function ZoneBaseFaresView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const ops = useMemo(() => loadOperationSetupStore(), []);
  const zoneNames = ops.zones.map((z) => z.name);
  const serviceNames = store.serviceRates.map((s) => s.service);
  const vehicleNames = store.vehicleRates.map((v) => v.vehicle);

  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Chip filters matching reference
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [originFilter, setOriginFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ZoneBaseFareRule | null>(null);
  const [orderType, setOrderType] = useState('On-Demand');
  const [originZone, setOriginZone] = useState(zoneNames[0] ?? 'Manama');
  const [destinationZone, setDestinationZone] = useState(zoneNames[1] ?? 'Seef District');
  const [service, setService] = useState(serviceNames[0] ?? 'On-Demand');
  const [vehicle, setVehicle] = useState(vehicleNames[0] ?? 'Bike');
  const [fixedFare, setFixedFare] = useState('2.200');
  const [active, setActive] = useState(true);

  // Live Quote Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const [qOrigin, setQOrigin] = useState(zoneNames[0] ?? 'Manama');
  const [qDest, setQDest] = useState(zoneNames[1] ?? 'Seef District');
  const [qService, setQService] = useState(serviceNames[0] ?? 'On-Demand');
  const [qVehicle, setQVehicle] = useState(vehicleNames[0] ?? 'Bike');
  const [qDist, setQDist] = useState('9');
  const [qStops, setQStops] = useState('1');
  const [qCoeffIds, setQCoeffIds] = useState<string[]>([]);
  const [qPricingZoneId, setQPricingZoneId] = useState<string>('');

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

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const filtered = useMemo(() => {
    const list = store.zoneBaseFares.filter((z) => {
      const zType = z.orderType ?? 'On-Demand';
      if (typeFilter && zType !== typeFilter) return false;
      if (originFilter && z.originZone !== originFilter) return false;
      if (destFilter && z.destinationZone !== destFilter) return false;
      if (serviceFilter && z.service !== serviceFilter) return false;
      if (vehicleFilter && z.vehicle !== vehicleFilter) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const ca = a.createdAt ?? '2026/01/01 09:00:00 AM';
      const cb = b.createdAt ?? '2026/01/01 09:00:00 AM';
      return sortDir === 'desc' ? cb.localeCompare(ca) : ca.localeCompare(cb);
    });
  }, [store.zoneBaseFares, typeFilter, originFilter, destFilter, serviceFilter, vehicleFilter, sortDir]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  const matrixZones = useMemo(() => {
    const set = new Set<string>();
    filtered.forEach((r) => {
      set.add(r.originZone);
      set.add(r.destinationZone);
    });
    return Array.from(set);
  }, [filtered]);

  const quote = useMemo(
    () =>
      computeLiveQuote({
        service: qService,
        vehicle: qVehicle,
        distanceKm: Number(qDist) || 0,
        stopCount: Math.max(1, Number(qStops) || 1),
        originZone: qOrigin,
        destinationZone: qDest,
        coefficientIds: qCoeffIds,
        pricingZoneId: qPricingZoneId || null,
        store,
      }),
    [qService, qVehicle, qDist, qStops, qOrigin, qDest, qCoeffIds, qPricingZoneId, store],
  );

  const openEdit = (rule: ZoneBaseFareRule | null, presetOrigin?: string, presetDest?: string) => {
    setEditing(rule);
    setOrderType(rule?.orderType ?? 'On-Demand');
    setOriginZone(rule?.originZone ?? presetOrigin ?? zoneNames[0] ?? 'Manama');
    setDestinationZone(rule?.destinationZone ?? presetDest ?? zoneNames[1] ?? 'Seef District');
    setService(rule?.service ?? serviceNames[0] ?? 'On-Demand');
    setVehicle(rule?.vehicle ?? vehicleNames[0] ?? 'Bike');
    setFixedFare((rule?.fixedFare ?? 2.2).toFixed(3));
    setActive(rule?.active ?? true);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const fare = Number(fixedFare);
    if (!Number.isFinite(fare) || fare <= 0) {
      pushToast({ type: 'warning', title: 'Enter a fixed fare above 0 BHD' });
      return;
    }
    const rec: ZoneBaseFareRule = {
      id: editing?.id ?? `zbf-${Date.now()}`,
      orderType,
      originZone,
      destinationZone,
      service,
      vehicle,
      fixedFare: Number(fare.toFixed(3)),
      active,
      createdAt: editing?.createdAt ?? formatPricingTimestamp(new Date()),
    };
    commit({
      ...store,
      zoneBaseFares: editing
        ? store.zoneBaseFares.map((z) => (z.id === editing.id ? rec : z))
        : [rec, ...store.zoneBaseFares],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Zone base fare updated' : 'Zone base fare created',
      description: `${originZone} → ${destinationZone}: ${formatBHD(rec.fixedFare)}`,
    });
  };

  const handleToggleActive = (rule: ZoneBaseFareRule) => {
    commit({
      ...store,
      zoneBaseFares: store.zoneBaseFares.map((x) =>
        x.id === rule.id ? { ...x, active: !x.active } : x,
      ),
    });
    setOpenMenuId(null);
  };

  const handleDelete = (rule: ZoneBaseFareRule) => {
    setOpenMenuId(null);
    commit({ ...store, zoneBaseFares: store.zoneBaseFares.filter((x) => x.id !== rule.id) });
    pushToast({ type: 'info', title: 'Route fare removed' });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-zone-base-fares.csv',
      ['Order Type', 'Origin Zone', 'Destination Zone', 'Service', 'Vehicle', 'Price (BHD)', 'Created At', 'Active'],
      filtered.map((r) => [
        r.orderType ?? 'On-Demand',
        r.originZone,
        r.destinationZone,
        r.service,
        r.vehicle,
        r.fixedFare.toFixed(3),
        r.createdAt ?? '',
        r.active ? 'Yes' : 'No',
      ]),
    );
    pushToast({ type: 'success', title: 'Zone base fares CSV exported' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'التسعير والأسعار' : 'Pricing & Rates'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Zone Base Fares']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Fixed zone-to-zone pricing rules', 'Priority over distance-based rates']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      {/* Main White Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        {/* Filter Chip Toolbar */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelectChip
              label={isAr ? 'النوع' : 'Type'}
              value={typeFilter}
              options={ORDER_TYPES}
              isOpen={openFilter === 'type'}
              onOpen={() => setOpenFilter('type')}
              onChange={(v) => { setTypeFilter(v); setPage(1); }}
              onClear={() => { setTypeFilter(''); setOpenFilter(null); setPage(1); }}
            />
            <FilterSelectChip
              label={isAr ? 'منطقة الانطلاق' : 'Origins Zone'}
              value={originFilter}
              options={zoneNames}
              isOpen={openFilter === 'origin'}
              onOpen={() => setOpenFilter('origin')}
              onChange={(v) => { setOriginFilter(v); setPage(1); }}
              onClear={() => { setOriginFilter(''); setOpenFilter(null); setPage(1); }}
            />
            <FilterSelectChip
              label={isAr ? 'منطقة الوصول' : 'Destinations Zone'}
              value={destFilter}
              options={zoneNames}
              isOpen={openFilter === 'dest'}
              onOpen={() => setOpenFilter('dest')}
              onChange={(v) => { setDestFilter(v); setPage(1); }}
              onClear={() => { setDestFilter(''); setOpenFilter(null); setPage(1); }}
            />
            <FilterSelectChip
              label={isAr ? 'الخدمة' : 'Service'}
              value={serviceFilter}
              options={serviceNames}
              isOpen={openFilter === 'service'}
              onOpen={() => setOpenFilter('service')}
              onChange={(v) => { setServiceFilter(v); setPage(1); }}
              onClear={() => { setServiceFilter(''); setOpenFilter(null); setPage(1); }}
            />
            <FilterSelectChip
              label={isAr ? 'نوع المركبة' : 'Vehicle Type'}
              value={vehicleFilter}
              options={vehicleNames}
              isOpen={openFilter === 'vehicle'}
              onOpen={() => setOpenFilter('vehicle')}
              onChange={(v) => { setVehicleFilter(v); setPage(1); }}
              onClear={() => { setVehicleFilter(''); setOpenFilter(null); setPage(1); }}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCalcOpen(true)}
              title={isAr ? 'حاسبة الأسعار' : 'Fare Calculator'}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
            >
              <Calculator className="w-3.5 h-3.5 text-[#0066ff]" />
              {isAr ? 'الحاسبة' : 'Calculator'}
            </button>
            <button
              type="button"
              onClick={handleExport}
              title={isAr ? 'تصدير CSV' : 'Export CSV'}
              aria-label="Export CSV"
              className="w-8 h-8 rounded-lg border border-[#dce3ef] bg-white text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc] inline-flex items-center justify-center cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            <div className="inline-flex rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                aria-label="Matrix view"
                className={`inline-flex items-center justify-center w-7 h-7 rounded-md cursor-pointer ${
                  viewMode === 'matrix' ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                    <th className="px-5 py-3.5 text-start">{isAr ? 'نوع الطلب' : 'ORDER TYPE'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'منطقة الانطلاق' : 'ORIGINS ZONE'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'منطقة الوصول' : 'DESTINATIONS ZONE'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'الخدمات' : 'SERVICES'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'أنواع المركبات' : 'VEHICLE TYPES'}</th>
                    <th className="px-4 py-3.5 text-start">{isAr ? 'السعر' : 'PRICE'}</th>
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
                    <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراءات' : 'ACTIONS'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f9]">
                  {paged.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-12 text-center text-xs font-medium text-[#52658a]">
                        {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                      </td>
                    </tr>
                  ) : (
                    paged.map((r) => {
                      const ts = r.createdAt ?? '2026/01/15 11:20:00 AM';
                      const [datePart, ...timeParts] = ts.split(' ');
                      const timePart = timeParts.join(' ');
                      const isOpen = openMenuId === r.id;
                      return (
                        <tr key={r.id} className="hover:bg-[#f8fafd]">
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-[#001036]">{r.orderType ?? 'On-Demand'}</span>
                              {!r.active && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                  {isAr ? 'متوقف' : 'Off'}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-semibold text-[#001036] whitespace-nowrap">
                            {r.originZone}
                          </td>
                          <td className="px-4 py-4 font-semibold text-[#001036] whitespace-nowrap">
                            {r.destinationZone}
                          </td>
                          <td className="px-4 py-4 text-[#475569] whitespace-nowrap">
                            {r.service}
                          </td>
                          <td className="px-4 py-4 text-[#475569] whitespace-nowrap">
                            {r.vehicle}
                          </td>
                          <td className="px-4 py-4 font-mono font-bold tabular-nums text-[#001036] whitespace-nowrap">
                            {formatBHD(r.fixedFare)}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="block text-xs font-semibold text-[#0066ff] tabular-nums">
                              {datePart}
                            </span>
                            <span className="block text-[11px] text-[#647494] tabular-nums mt-0.5">
                              {timePart}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-end relative whitespace-nowrap">
                            <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                              <button
                                type="button"
                                onClick={() => setOpenMenuId((cur) => (cur === r.id ? null : r.id))}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'إجراءات' : 'Actions'}
                              </button>
                              {isOpen && (
                                <div className="absolute end-5 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                                  <button
                                    type="button"
                                    onClick={() => openEdit(r)}
                                    className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                    {isAr ? 'تعديل' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleActive(r)}
                                    className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                  >
                                    {r.active ? (
                                      <PauseCircle className="w-3.5 h-3.5 text-[#52658a]" />
                                    ) : (
                                      <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                    )}
                                    {r.active
                                      ? isAr ? 'تعطيل' : 'Disable'
                                      : isAr ? 'تفعيل' : 'Enable'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(r)}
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
          </>
        ) : (
          /* Matrix View */
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd]">
                  <th className="px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#52658a] text-start sticky start-0 bg-[#f8fafd]">
                    Origin \ Dest
                  </th>
                  {matrixZones.map((dz) => (
                    <th key={dz} className="px-3 py-2.5 text-[10.5px] font-semibold text-[#001036] text-center whitespace-nowrap">
                      {dz}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {matrixZones.map((oz) => (
                  <tr key={oz}>
                    <th className="px-3 py-2.5 text-start font-semibold text-[#001036] bg-[#f8fafd] sticky start-0 whitespace-nowrap">
                      {oz}
                    </th>
                    {matrixZones.map((dz) => {
                      const match = filtered.find((r) => r.originZone === oz && r.destinationZone === dz);
                      return (
                        <td key={dz} className="px-2 py-2 text-center border-s border-[#eef2f9]">
                          {match ? (
                            <button
                              type="button"
                              onClick={() => openEdit(match)}
                              className="w-full rounded-md bg-[#001036] text-[#7bfa00] px-2 py-1 text-[11px] font-mono font-bold tabular-nums hover:bg-[#0b1f4d] cursor-pointer"
                            >
                              {match.fixedFare.toFixed(3)}
                            </button>
                          ) : oz === dz ? (
                            <span className="text-[11px] text-[#cbd5e1]">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEdit(null, oz, dz)}
                              className="w-full rounded-md border border-dashed border-[#cbd5e1] text-[#8997b3] hover:border-[#001036] hover:text-[#001036] px-2 py-1 text-[10.5px] cursor-pointer"
                            >
                              + Set
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Route Fare Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Zone Base Fare' : 'New Zone Base Fare'}
        description="Define a fixed base fare between two operational zones."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="zbf-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Route Fare
            </button>
          </>
        }
      >
        <form id="zbf-form" onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Order type</span>
              <select value={orderType} onChange={(e) => setOrderType(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs">
                {ORDER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Fixed fare (BHD) *</span>
              <input type="number" step="0.001" min="0.1" required value={fixedFare} onChange={(e) => setFixedFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Origins zone</span>
              <select value={originZone} onChange={(e) => setOriginZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs">
                {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Destinations zone</span>
              <select value={destinationZone} onChange={(e) => setDestinationZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs">
                {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service</span>
              <select value={service} onChange={(e) => setService(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs">
                {serviceNames.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle type</span>
              <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs">
                {vehicleNames.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Active route fare rule
          </label>
        </form>
      </AppModal>

      {/* Interactive Live Quote Calculator */}
      <AppModal
        open={calcOpen}
        onClose={() => setCalcOpen(false)}
        title="Live Fare Quote Calculator"
        description="Simulates final BHD pricing using your configured Services, Vehicles, Coefficients, Pricing Zones, and Base Fare Matrix."
        size="lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Origin</span>
                <select value={qOrigin} onChange={(e) => setQOrigin(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Destination</span>
                <select value={qDest} onChange={(e) => setQDest(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service</span>
                <select value={qService} onChange={(e) => setQService(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {serviceNames.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle</span>
                <select value={qVehicle} onChange={(e) => setQVehicle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {vehicleNames.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Distance (km)</span>
                <input type="number" min="0" step="0.5" value={qDist} onChange={(e) => setQDist(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Drop-off stops</span>
                <input type="number" min="1" max="20" value={qStops} onChange={(e) => setQStops(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Pricing zone surcharge (optional)</span>
              <select value={qPricingZoneId} onChange={(e) => setQPricingZoneId(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="">None</option>
                {store.pricingZones.filter((p) => p.active).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.multiplier.toFixed(2)}× + {formatBHD(p.flatSurcharge)})
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Active coefficients</span>
              <div className="space-y-1.5">
                {store.coefficients.filter((c) => c.active).map((c) => {
                  const checked = qCoeffIds.includes(c.id);
                  return (
                    <label key={c.id} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-[#dce3ef] text-xs cursor-pointer hover:bg-[#f8fafd]">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setQCoeffIds((prev) =>
                              checked ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                            )
                          }
                          className="w-3.5 h-3.5 accent-[#001036]"
                        />
                        <span className="font-medium text-[#001036]">{c.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#52658a]">
                        {c.mode === 'multiplier' ? `${c.value.toFixed(2)}×` : `+${formatBHD(c.value)}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="md:col-span-5 rounded-xl bg-[#001036] text-white p-5 flex flex-col justify-between">
            <div className="space-y-2.5 text-xs">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7bfa00]">
                Estimated Breakdown
              </p>
              {quote.appliedZoneMatrixRule && (
                <div className="rounded-md bg-white/10 px-2.5 py-1.5 text-[11px] text-[#7bfa00]">
                  Fixed matrix rule applied ({qOrigin} → {qDest})
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/75">Base fare</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.baseFare)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Distance fee</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.distanceFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Vehicle surcharge</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.vehicleSurcharge)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Extra stops</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.extraStopFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Surge / Zone adj.</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.coefficientSurge)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/15">
                <span className="text-white/75">VAT ({quote.vatPercent}%)</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.vat)}</span>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-white/20">
              {quote.minFareApplied && (
                <p className="text-[10.5px] text-amber-300 mb-1">Minimum service fare enforced</p>
              )}
              <p className="text-[11px] text-white/75">Total Customer Price</p>
              <p className="app-display text-2xl font-bold text-[#7bfa00] tabular-nums">
                {formatBHD(quote.total)}
              </p>
            </div>
          </div>
        </div>
      </AppModal>
    </div>
  );
}
