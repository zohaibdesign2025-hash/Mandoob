import { useMemo, useState } from 'react';
import {
  Bike,
  CalendarClock,
  Car,
  ChevronDown,
  Clock,
  Edit2,
  Package,
  Plus,
  Search,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  computeLiveQuote,
  loadPricingStore,
  savePricingStore,
  type ServicePricingRule,
  type VehiclePricingRule,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. PRICING SERVICES VIEW
 * ========================================================================= */
function serviceIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('express') || lower.includes('urgent')) {
    return (
      <span className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200/70 text-amber-600 inline-flex items-center justify-center shrink-0">
        <Zap className="w-4 h-4" />
      </span>
    );
  }
  if (lower.includes('same')) {
    return (
      <span className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200/70 text-sky-600 inline-flex items-center justify-center shrink-0">
        <Clock className="w-4 h-4" />
      </span>
    );
  }
  if (lower.includes('sched')) {
    return (
      <span className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-200/70 text-indigo-600 inline-flex items-center justify-center shrink-0">
        <CalendarClock className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="w-9 h-9 rounded-lg bg-[#f4f7fc] border border-[#dce3ef] text-[#001036] inline-flex items-center justify-center shrink-0">
      <Package className="w-4 h-4" />
    </span>
  );
}

export function PricingServicesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsServices = useMemo(() => loadOperationSetupStore().services, []);
  const [search, setSearch] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePricingRule | null>(null);
  const [service, setService] = useState('');
  const [baseFare, setBaseFare] = useState('1.500');
  const [perKmRate, setPerKmRate] = useState('0.180');
  const [minFare, setMinFare] = useState('1.800');
  const [extraStopFee, setExtraStopFee] = useState('0.750');
  const [cancellationFee, setCancellationFee] = useState('0.600');
  const [vatPercent, setVatPercent] = useState('10');
  const [active, setActive] = useState(true);

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const rows = useMemo(() => {
    const opsMap = new Map(opsServices.map((s) => [s.name.toLowerCase(), s]));
    const combined: Array<{
      rule: ServicePricingRule;
      description: string;
      priority: number;
      persisted: boolean;
    }> = store.serviceRates.map((rule, idx) => {
      const meta = opsMap.get(rule.service.toLowerCase());
      return {
        rule,
        description: meta?.description ?? 'Standard delivery service tariff',
        priority: meta?.priorityLevel ?? idx + 1,
        persisted: true,
      };
    });

    opsServices.forEach((s, idx) => {
      const exists = store.serviceRates.some(
        (r) => r.service.toLowerCase() === s.name.toLowerCase(),
      );
      if (!exists) {
        combined.push({
          rule: {
            id: `ps-auto-${s.id}`,
            service: s.name,
            baseFare: 0,
            perKmRate: 0.18,
            minFare: 1.5,
            extraStopFee: 0.5,
            cancellationFee: 0.5,
            vatPercent: 10,
            active: s.active,
          },
          description: s.description,
          priority: s.priorityLevel ?? combined.length + idx + 1,
          persisted: false,
        });
      }
    });

    const q = search.trim().toLowerCase();
    return combined
      .filter((item) => {
        if (!q) return true;
        return `${item.rule.service} ${item.description}`.toLowerCase().includes(q);
      })
      .sort((a, b) =>
        sortDir === 'asc'
          ? a.rule.service.localeCompare(b.rule.service)
          : b.rule.service.localeCompare(a.rule.service),
      );
  }, [store.serviceRates, opsServices, search, sortDir]);

  const pagedRows = useMemo(
    () => rows.slice((page - 1) * pageSize, page * pageSize),
    [rows, page, pageSize],
  );

  const openEdit = (rule: ServicePricingRule) => {
    setEditing(rule);
    setService(rule.service);
    setBaseFare(rule.baseFare.toFixed(3));
    setPerKmRate(rule.perKmRate.toFixed(3));
    setMinFare(rule.minFare.toFixed(3));
    setExtraStopFee(rule.extraStopFee.toFixed(3));
    setCancellationFee(rule.cancellationFee.toFixed(3));
    setVatPercent(String(rule.vatPercent));
    setActive(rule.active);
    setModalOpen(true);
  };

  const handleToggleActive = (rule: ServicePricingRule, persisted: boolean) => {
    if (!persisted) {
      commit({
        ...store,
        serviceRates: [...store.serviceRates, { ...rule, id: `ps-${Date.now()}`, active: !rule.active }],
      });
      return;
    }
    commit({
      ...store,
      serviceRates: store.serviceRates.map((item) =>
        item.id === rule.id ? { ...item, active: !item.active } : item,
      ),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service.trim()) return;
    const existingIdx = store.serviceRates.findIndex(
      (r) => r.id === editing?.id || r.service.toLowerCase() === service.trim().toLowerCase(),
    );
    const rec: ServicePricingRule = {
      id: existingIdx >= 0 ? store.serviceRates[existingIdx].id : `ps-${Date.now()}`,
      service: service.trim(),
      baseFare: Math.max(0, Number(baseFare) || 0),
      perKmRate: Math.max(0, Number(perKmRate) || 0),
      minFare: Math.max(0, Number(minFare) || 0),
      extraStopFee: Math.max(0, Number(extraStopFee) || 0),
      cancellationFee: Math.max(0, Number(cancellationFee) || 0),
      vatPercent: Math.max(0, Number(vatPercent) || 0),
      active,
    };
    commit({
      ...store,
      serviceRates:
        existingIdx >= 0
          ? store.serviceRates.map((r, i) => (i === existingIdx ? rec : r))
          : [...store.serviceRates, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: isAr ? `تم حفظ تعريفة ${rec.service}` : `Tariff saved for ${rec.service}`,
      description: `Base ${formatBHD(rec.baseFare)} · ${formatBHD(rec.perKmRate)}/km`,
    });
  };

  const previewQuote = useMemo(
    () =>
      computeLiveQuote({
        service: service || 'On-Demand',
        vehicle: 'Bike',
        distanceKm: 8,
        stopCount: 1,
        store: {
          ...store,
          serviceRates: [
            {
              id: 'preview',
              service: service || 'On-Demand',
              baseFare: Math.max(0, Number(baseFare) || 0),
              perKmRate: Math.max(0, Number(perKmRate) || 0),
              minFare: Math.max(0, Number(minFare) || 0),
              extraStopFee: Math.max(0, Number(extraStopFee) || 0),
              cancellationFee: Math.max(0, Number(cancellationFee) || 0),
              vatPercent: Math.max(0, Number(vatPercent) || 0),
              active: true,
            },
          ],
        },
      }),
    [service, baseFare, perKmRate, minFare, extraStopFee, cancellationFee, vatPercent, store],
  );

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'التسعير والأسعار' : 'Pricing & Rates'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Services']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Base fare and per-km pricing rules', 'Priority order and VAT calculation']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
      />

      {/* Main White Table Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        {/* Search toolbar */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9]">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={isAr ? 'بحث...' : 'Search'}
              className="w-full h-9 ps-9 pe-8 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001036]"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                <th className="px-5 py-3.5 text-start">{isAr ? 'الأيقونة' : 'ICON'}</th>
                <th className="px-4 py-3.5 text-start">
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                    className="inline-flex items-center gap-1 uppercase tracking-[0.06em] font-semibold text-[#647494] hover:text-[#001036] cursor-pointer"
                  >
                    {isAr ? 'العنوان' : 'TITLE'}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        sortDir === 'asc' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'الوصف' : 'DESCRIPTION'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'السعر' : 'PRICE'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'الأولوية' : 'PRIORITY'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'نشط' : 'IS ACTIVE'}</th>
                <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراء' : 'ACTION'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-xs font-medium text-[#52658a]">
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                  </td>
                </tr>
              ) : (
                pagedRows.map(({ rule, description, priority, persisted }) => (
                  <tr key={rule.id} className="hover:bg-[#f8fafd]">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {serviceIcon(rule.service)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="font-semibold text-[#001036]">{rule.service}</span>
                    </td>
                    <td className="px-4 py-3.5 text-[#475569] max-w-[300px] truncate">
                      {description}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="block font-semibold text-[#001036] tabular-nums">
                        {formatBHD(rule.baseFare)}
                      </span>
                      <span className="block text-[11px] text-[#647494] tabular-nums">
                        {formatBHD(rule.perKmRate)}/km · Min {formatBHD(rule.minFare)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#001036] tabular-nums whitespace-nowrap">
                      {priority}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(rule, persisted)}
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                          rule.active
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {rule.active ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-end whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(rule)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                        {isAr ? 'تعديل' : 'Edit'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={rows.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isAr ? `تعديل التعريفة — ${editing?.service ?? ''}` : `Edit Service Pricing — ${editing?.service ?? ''}`}
        description={
          isAr
            ? 'اضبط السعر الأساسي وسعر الكيلومتر والحد الأدنى والرسوم الإضافية والضريبة.'
            : 'Configure base fare, per-km distance rate, minimum fare, fees, and VAT.'
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="ps-form"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0a1f5c] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              {isAr ? 'حفظ التعريفة' : 'Save Tariff'}
            </button>
          </>
        }
      >
        <form id="ps-form" onSubmit={handleSave} className="space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#334155] block mb-1">
              {isAr ? 'الخدمة *' : 'Service *'}
            </span>
            <input
              type="text"
              required
              readOnly={Boolean(editing)}
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] bg-[#f8fafd] text-xs font-semibold text-[#001036]"
            />
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Base fare (BHD)</span>
              <input type="number" step="0.001" min={0} value={baseFare} onChange={(e) => setBaseFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Per km (BHD)</span>
              <input type="number" step="0.001" min={0} value={perKmRate} onChange={(e) => setPerKmRate(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min fare (BHD)</span>
              <input type="number" step="0.001" min={0} value={minFare} onChange={(e) => setMinFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Extra stop (BHD)</span>
              <input type="number" step="0.001" min={0} value={extraStopFee} onChange={(e) => setExtraStopFee(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Cancel fee (BHD)</span>
              <input type="number" step="0.001" min={0} value={cancellationFee} onChange={(e) => setCancellationFee(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">VAT (%)</span>
              <input type="number" step="0.5" min={0} value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]" />
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#001036] px-4 py-3 text-white">
            <div>
              <p className="text-[11px] text-white/75">
                {isAr ? 'تقدير دراجة لمسافة 8 كم (شامل الضريبة)' : 'Sample 8 km Bike Estimate (incl. VAT)'}
              </p>
              <p className="text-base font-bold tabular-nums text-[#7bfa00]">
                {formatBHD(previewQuote.total)}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <span>{active ? (isAr ? 'نشط' : 'Active') : (isAr ? 'متوقف' : 'Off')}</span>
              <button
                type="button"
                role="switch"
                aria-checked={active}
                onClick={() => setActive((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  active ? 'bg-[#7bfa00]' : 'bg-white/25'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                    active
                      ? 'translate-x-6 rtl:-translate-x-6 bg-[#001036]'
                      : 'translate-x-1 rtl:-translate-x-1 bg-white'
                  }`}
                />
              </button>
            </label>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PRICING VEHICLES VIEW
 * ========================================================================= */
function vehicleIcon(name: string) {
  if (name === 'Bike' || name === 'Cargo Bike') return <Bike className="w-4 h-4" />;
  if (name === 'Car') return <Car className="w-4 h-4" />;
  return <Truck className="w-4 h-4" />;
}

export function PricingVehiclesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsVehicles = loadOperationSetupStore().vehicleTypes;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VehiclePricingRule | null>(null);

  const [vehicle, setVehicle] = useState('');
  const [multiplier, setMultiplier] = useState('1.00');
  const [flatSurcharge, setFlatSurcharge] = useState('0.000');
  const [perKmOverride, setPerKmOverride] = useState('');
  const [freeWaitMinutes, setFreeWaitMinutes] = useState('5');
  const [waitFeePerMin, setWaitFeePerMin] = useState('0.050');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const openEdit = (v: VehiclePricingRule | null) => {
    setEditing(v);
    setVehicle(v?.vehicle ?? '');
    setMultiplier((v?.multiplier ?? 1).toFixed(2));
    setFlatSurcharge((v?.flatSurcharge ?? 0).toFixed(3));
    setPerKmOverride(v?.perKmOverride !== null && v?.perKmOverride !== undefined ? v.perKmOverride.toFixed(3) : '');
    setFreeWaitMinutes(String(v?.freeWaitMinutes ?? 5));
    setWaitFeePerMin((v?.waitFeePerMin ?? 0.05).toFixed(3));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle.trim()) return;
    const rec: VehiclePricingRule = {
      id: editing?.id ?? `pv-${Date.now()}`,
      vehicle: vehicle.trim(),
      multiplier: Math.max(0.5, Number(multiplier) || 1),
      flatSurcharge: Math.max(0, Number(flatSurcharge) || 0),
      perKmOverride: perKmOverride.trim() === '' ? null : Math.max(0, Number(perKmOverride) || 0),
      freeWaitMinutes: Math.max(0, Number(freeWaitMinutes) || 0),
      waitFeePerMin: Math.max(0, Number(waitFeePerMin) || 0),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      vehicleRates: editing
        ? store.vehicleRates.map((item) => (item.id === editing.id ? rec : item))
        : [...store.vehicleRates, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: `${rec.vehicle} pricing updated`,
      description: `${rec.multiplier.toFixed(2)}× multiplier · +${formatBHD(rec.flatSurcharge)}`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أسعار المركبات' : 'Vehicle Types Pricing'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Vehicle Types']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'إضافة مركبة' : 'Add Vehicle Rate', onClick: () => openEdit(null) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Vehicle</th>
                <th className="px-4 py-3 text-end">Multiplier</th>
                <th className="px-4 py-3 text-end">Flat Surcharge</th>
                <th className="px-4 py-3 text-end">Per-km Override</th>
                <th className="px-4 py-3 text-end">Free Wait</th>
                <th className="px-4 py-3 text-end">Wait Fee/min</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.vehicleRates.map((v) => (
                <tr key={v.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                        {vehicleIcon(v.vehicle)}
                      </span>
                      <span className="font-semibold text-[#001036]">{v.vehicle}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end font-mono font-bold tabular-nums text-[#001036]">
                    {v.multiplier.toFixed(2)}×
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium">
                    {formatBHD(v.flatSurcharge)}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums text-[#52658a]">
                    {v.perKmOverride !== null ? formatBHD(v.perKmOverride) : 'Use service rate'}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">{v.freeWaitMinutes} min</td>
                  <td className="px-4 py-3 text-end tabular-nums">{formatBHD(v.waitFeePerMin)}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.active}
                        onChange={() =>
                          commit({
                            ...store,
                            vehicleRates: store.vehicleRates.map((item) =>
                              item.id === v.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {v.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-semibold text-[#001036] cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Rate — ${editing.vehicle}` : 'Add Vehicle Rate'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle type *</span>
            <input
              type="text"
              required
              list="ops-vehicles-list"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
            <datalist id="ops-vehicles-list">
              {opsVehicles.map((v) => <option key={v.id} value={v.name} />)}
            </datalist>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Multiplier (×)</span>
              <input type="number" step="0.05" min="0.5" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Flat surcharge (BHD)</span>
              <input type="number" step="0.001" min="0" value={flatSurcharge} onChange={(e) => setFlatSurcharge(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Per-km override</span>
              <input type="number" step="0.001" min="0" placeholder="Optional" value={perKmOverride} onChange={(e) => setPerKmOverride(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Free wait (min)</span>
              <input type="number" min="0" value={freeWaitMinutes} onChange={(e) => setFreeWaitMinutes(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Wait fee/min (BHD)</span>
              <input type="number" step="0.001" min="0" value={waitFeePerMin} onChange={(e) => setWaitFeePerMin(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              Save Rate
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
