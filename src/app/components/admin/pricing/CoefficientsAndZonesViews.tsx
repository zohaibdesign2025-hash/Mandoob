import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  Edit2,
  MapPin,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { latLngToSchematic } from '../../../data/bahrainGeo';
import { INITIAL_ORDERS, formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import { downloadCsv } from '../../../data/orderLifecycle';
import {
  loadPricingStore,
  savePricingStore,
  type CoefficientCategory,
  type PricingCoefficient,
  type PricingZonePolygon,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { BahrainMapPicker, type MapMarkerItem } from '../operationSetup/BahrainMapPicker';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. COEFFICIENTS (SURGE & ADJUSTMENTS) VIEW
 * ========================================================================= */
const CATEGORIES: CoefficientCategory[] = ['Peak Hours', 'Weekday', 'Holiday', 'Distance'];
const CATEGORY_STYLES: Record<CoefficientCategory, string> = {
  'Peak Hours': 'bg-amber-50 text-amber-800',
  Weekday: 'bg-blue-50 text-blue-700',
  Holiday: 'bg-purple-50 text-purple-700',
  Distance: 'bg-emerald-50 text-emerald-700',
};

export function CoefficientsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const [catFilter, setCatFilter] = useState<'All' | CoefficientCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingCoefficient | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CoefficientCategory>('Peak Hours');
  const [mode, setMode] = useState<'multiplier' | 'flat'>('multiplier');
  const [value, setValue] = useState('1.25');
  const [windowLabel, setWindowLabel] = useState('');
  const [priority, setPriority] = useState('1');
  const [applyToServices, setApplyToServices] = useState('All');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const filtered = useMemo(
    () =>
      store.coefficients
        .filter((c) => catFilter === 'All' || c.category === catFilter)
        .sort((a, b) => a.priority - b.priority),
    [store.coefficients, catFilter],
  );

  const openEdit = (c: PricingCoefficient | null) => {
    setEditing(c);
    setName(c?.name ?? '');
    setCategory(c?.category ?? 'Peak Hours');
    setMode(c?.mode ?? 'multiplier');
    setValue(String(c?.value ?? 1.25));
    setWindowLabel(c?.windowLabel ?? '');
    setPriority(String(c?.priority ?? store.coefficients.length + 1));
    setApplyToServices(c?.applyToServices ?? 'All');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: PricingCoefficient = {
      id: editing?.id ?? `cf-${Date.now()}`,
      name: name.trim(),
      category,
      mode,
      value: Math.max(0, Number(value) || 0),
      windowLabel: windowLabel.trim() || 'Always active',
      priority: Math.max(1, Number(priority) || 1),
      applyToServices: applyToServices.trim() || 'All',
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      coefficients: editing
        ? store.coefficients.map((item) => (item.id === editing.id ? rec : item))
        : [...store.coefficients, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Coefficient updated' : 'Coefficient created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'معاملات التسعير' : 'Coefficients'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Coefficients']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'معامل جديد' : 'New Coefficient', onClick: () => openEdit(null) }}
      />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="inline-flex flex-wrap rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                catFilter === cat ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a] hover:text-[#001036]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Priority</th>
                <th className="px-4 py-3 text-start">Rule Name</th>
                <th className="px-4 py-3 text-start">Category</th>
                <th className="px-4 py-3 text-end">Adjustment</th>
                <th className="px-4 py-3 text-start">Condition Window</th>
                <th className="px-4 py-3 text-start">Services</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-mono font-bold text-[#52658a] tabular-nums">#{c.priority}</td>
                  <td className="px-4 py-3 font-semibold text-[#001036]">
                    <span className="inline-flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
                      {c.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${CATEGORY_STYLES[c.category]}`}>
                      {c.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end font-mono font-bold tabular-nums text-[#001036]">
                    {c.mode === 'multiplier' ? `${c.value.toFixed(2)}×` : `+${formatBHD(c.value)}`}
                  </td>
                  <td className="px-4 py-3 text-[#475569]">{c.windowLabel}</td>
                  <td className="px-4 py-3 text-[#52658a]">{c.applyToServices}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={c.active}
                        onChange={() =>
                          commit({
                            ...store,
                            coefficients: store.coefficients.map((item) =>
                              item.id === c.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {c.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          commit({ ...store, coefficients: store.coefficients.filter((item) => item.id !== c.id) });
                          pushToast({ type: 'info', title: `"${c.name}" deleted` });
                        }}
                        aria-label={`Delete ${c.name}`}
                        className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-xs text-[#647494]">
                    No coefficients in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Coefficient — ${editing.name}` : 'Create Coefficient Rule'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Rule name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Rain Surge" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as CoefficientCategory)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Mode</span>
              <select value={mode} onChange={(e) => setMode(e.target.value as 'multiplier' | 'flat')} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="multiplier">Multiplier (×)</option>
                <option value="flat">Flat (+BHD)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Value</span>
              <input type="number" step="0.01" min="0" value={value} onChange={(e) => setValue(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Priority</span>
              <input type="number" min="1" value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Condition / Window</span>
              <input type="text" value={windowLabel} onChange={(e) => setWindowLabel(e.target.value)} placeholder="e.g., 17:00 – 20:00" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Applies to services</span>
              <input type="text" value={applyToServices} onChange={(e) => setApplyToServices(e.target.value)} placeholder="All" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Coefficient</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PRICING ZONES VIEW (Separate from Operational Zones)
 * ========================================================================= */
const PZ_COLORS = ['#001036', '#6366f1', '#f59e0b', '#10b981', '#ec4899', '#0066ff'];

function formatZoneTimestamp(date: Date): string {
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

export function PricingZonesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsZones = useMemo(() => loadOperationSetupStore().zones, []);

  // List vs Zone Lookup sub-page
  const [viewMode, setViewMode] = useState<'list' | 'lookup'>('list');
  const [lookupTab, setLookupTab] = useState<'address' | 'coordinates' | 'order'>('address');
  const [addressQuery, setAddressQuery] = useState('');
  const [latInput, setLatInput] = useState('26.2285');
  const [lngInput, setLngInput] = useState('50.5860');
  const [orderQuery, setOrderQuery] = useState('');
  const [lookupLocations, setLookupLocations] = useState<
    { id: string; role: 'Pickup' | 'Dropoff' | 'Location'; label: string; detail: string; x: number; y: number }[]
  >([]);

  // Chip filters, sort & pagination
  const [nameFilterOpen, setNameFilterOpen] = useState(false);
  const [nameFilter, setNameFilter] = useState('');
  const [activeFilterOpen, setActiveFilterOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'' | 'yes' | 'no'>('');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Create / Edit popup state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingZonePolygon | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [multiplier, setMultiplier] = useState('1.10');
  const [flatSurcharge, setFlatSurcharge] = useState('0.300');
  const [radius, setRadius] = useState(58);
  const [color, setColor] = useState('#6366f1');
  const [center, setCenter] = useState({ x: 460, y: 260 });
  const [notes, setNotes] = useState('');
  const [active, setActive] = useState(true);
  const [showOpsOverlay, setShowOpsOverlay] = useState(false);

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
    const q = nameFilter.trim().toLowerCase();
    const list = store.pricingZones.filter((pz) => {
      if (q && !`${pz.name} ${pz.code} ${pz.notes ?? ''}`.toLowerCase().includes(q)) return false;
      if (activeFilter === 'yes' && !pz.active) return false;
      if (activeFilter === 'no' && pz.active) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const ca = a.createdAt ?? '2026/01/01 09:00:00 AM';
      const cb = b.createdAt ?? '2026/01/01 09:00:00 AM';
      return sortDir === 'desc' ? cb.localeCompare(ca) : ca.localeCompare(cb);
    });
  }, [store.pricingZones, nameFilter, activeFilter, sortDir]);

  const paged = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize],
  );

  const openEdit = (pz: PricingZonePolygon | null) => {
    setEditing(pz);
    setName(pz?.name ?? '');
    setCode(pz?.code ?? '');
    setMultiplier((pz?.multiplier ?? 1.1).toFixed(2));
    setFlatSurcharge((pz?.flatSurcharge ?? 0.3).toFixed(3));
    setRadius(pz?.radius ?? 58);
    setColor(pz?.color ?? '#6366f1');
    setCenter(pz ? { x: pz.centerX, y: pz.centerY } : { x: 460, y: 260 });
    setNotes(pz?.notes ?? '');
    setActive(pz?.active ?? true);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: PricingZonePolygon = {
      id: editing?.id ?? `pz-${Date.now()}`,
      name: name.trim(),
      code: (code.trim() || name.trim().slice(0, 3)).toUpperCase(),
      centerX: center.x,
      centerY: center.y,
      radius,
      color,
      multiplier: Math.max(0.5, Number(multiplier) || 1),
      flatSurcharge: Math.max(0, Number(flatSurcharge) || 0),
      active,
      notes: notes.trim(),
      createdAt: editing?.createdAt ?? formatZoneTimestamp(new Date()),
    };
    commit({
      ...store,
      pricingZones: editing
        ? store.pricingZones.map((p) => (p.id === editing.id ? rec : p))
        : [rec, ...store.pricingZones],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Pricing zone updated' : 'Pricing zone created' });
  };

  const handleToggleActive = (pz: PricingZonePolygon) => {
    commit({
      ...store,
      pricingZones: store.pricingZones.map((x) => (x.id === pz.id ? { ...x, active: !x.active } : x)),
    });
    setOpenMenuId(null);
  };

  const handleDelete = (pz: PricingZonePolygon) => {
    setOpenMenuId(null);
    commit({ ...store, pricingZones: store.pricingZones.filter((x) => x.id !== pz.id) });
    pushToast({ type: 'info', title: `${pz.name} removed` });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-pricing-zones.csv',
      ['Name', 'Code', 'Multiplier', 'Flat Surcharge (BHD)', 'Active', 'Created At', 'Notes'],
      filtered.map((p) => [
        p.name,
        p.code,
        p.multiplier.toFixed(2),
        p.flatSurcharge.toFixed(3),
        p.active ? 'Yes' : 'No',
        p.createdAt ?? '',
        p.notes ?? '',
      ]),
    );
    pushToast({ type: 'success', title: 'Pricing zones exported' });
  };

  const mapZones = useMemo(
    () => [
      ...(showOpsOverlay ? opsZones.map((z) => ({ ...z, color: '#94a3b8' })) : []),
      ...store.pricingZones.map((p) => ({
        id: p.id,
        name: p.name,
        code: p.code,
        centerX: p.centerX,
        centerY: p.centerY,
        radius: p.radius,
        radiusKm: Number((p.radius * 0.12).toFixed(1)),
        color: p.color,
        active: p.active,
      })),
    ],
    [showOpsOverlay, opsZones, store.pricingZones],
  );

  const addressSuggestions = useMemo(() => {
    const q = addressQuery.trim().toLowerCase();
    const zoneItems = store.pricingZones.map((z) => ({
      id: `addr-pz-${z.id}`,
      label: z.name,
      detail: `${z.code} · ${z.multiplier.toFixed(2)}× + ${formatBHD(z.flatSurcharge)}`,
      x: z.centerX,
      y: z.centerY,
    }));
    const orderItems = INITIAL_ORDERS.flatMap((o) => [
      { id: `addr-p-${o.id}`, label: o.pickup.address, detail: `${o.pickup.zone} · #${o.code}`, x: o.pickup.coords.x, y: o.pickup.coords.y },
      ...o.dropoffs.map((d) => ({ id: `addr-d-${d.id}`, label: d.address, detail: `${d.zone} · #${o.code}`, x: d.coords.x, y: d.coords.y })),
    ]);
    const pool = [...zoneItems, ...orderItems];
    if (!q) return pool.slice(0, 6);
    return pool.filter((p) => `${p.label} ${p.detail}`.toLowerCase().includes(q)).slice(0, 6);
  }, [addressQuery, store.pricingZones]);

  const matchingOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    if (!q) return INITIAL_ORDERS.slice(0, 5);
    return INITIAL_ORDERS.filter((o) =>
      `${o.code} ${o.referenceId ?? ''} ${o.customerName} ${o.pickup.zone}`.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [orderQuery]);

  const lookupMapMarkers: MapMarkerItem[] = useMemo(
    () =>
      lookupLocations.map((loc) => ({
        id: loc.id,
        label: loc.role,
        x: loc.x,
        y: loc.y,
        color: loc.role === 'Pickup' ? '#001036' : loc.role === 'Dropoff' ? '#e11d48' : '#0284c7',
        highlight: loc.role === 'Pickup',
      })),
    [lookupLocations],
  );

  const handleCoordinateLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number.parseFloat(latInput);
    const lng = Number.parseFloat(lngInput);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      pushToast({ type: 'warning', title: 'Enter valid latitude and longitude' });
      return;
    }
    const coords = latLngToSchematic(lat, lng);
    setLookupLocations([
      {
        id: `coord-${Date.now()}`,
        role: 'Location',
        label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        detail: 'Coordinate lookup pin',
        x: coords.x,
        y: coords.y,
      },
    ]);
  };

  const findPricingZonesAt = (x: number, y: number) =>
    store.pricingZones.filter((pz) => pz.active && Math.hypot(x - pz.centerX, y - pz.centerY) <= pz.radius);

  if (viewMode === 'lookup') {
    return (
      <div className="max-w-[1440px] mx-auto space-y-5">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="Back to Pricing Zones"
            className="mt-0.5 w-9 h-9 rounded-lg bg-[#e8edf5] hover:bg-[#dce3ef] text-[#001036] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <div>
            <h1 className="app-display text-2xl font-bold text-[#001036] tracking-tight">
              {isAr ? 'البحث في مناطق التسعير' : 'Zone Lookup'}
            </h1>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#647494] mt-0.5">
              <button type="button" onClick={onBackHome} className="hover:text-[#001036] cursor-pointer">Home</button>
              <span>-</span>
              <span>Settings</span>
              <span>-</span>
              <span>Pricing & Rates</span>
              <span>-</span>
              <button type="button" onClick={() => setViewMode('list')} className="hover:text-[#001036] cursor-pointer">Zones</button>
              <span>-</span>
              <span className="text-[#001036] font-medium">Zone Lookup</span>
            </nav>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 flex flex-col space-y-5">
            <div className="flex items-center gap-5 border-b border-[#e8edf5]">
              {([
                { id: 'address', label: isAr ? 'العنوان' : 'Address' },
                { id: 'coordinates', label: isAr ? 'الإحداثيات' : 'Coordinates' },
                { id: 'order', label: isAr ? 'الطلب' : 'Order' },
              ] as const).map((tab) => {
                const isTab = lookupTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLookupTab(tab.id)}
                    className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                      isTab ? 'border-[#0066ff] text-[#0066ff]' : 'border-transparent text-[#647494] hover:text-[#001036]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {lookupTab === 'address' && (
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-[#001036]">{isAr ? 'العنوان' : 'Address'}</label>
                <input
                  type="text"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  placeholder={isAr ? 'ابحث عن عنوان...' : 'Search for an address...'}
                  className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs focus:outline-none focus:border-[#001036]"
                />
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {addressSuggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setLookupLocations([{ id: s.id, role: 'Location', label: s.label, detail: s.detail, x: s.x, y: s.y }])}
                      className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#f4f7fc] border border-transparent hover:border-[#e8edf5] cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#001036] truncate">{s.label}</p>
                      <p className="text-[11px] text-[#647494] truncate">{s.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lookupTab === 'coordinates' && (
              <form onSubmit={handleCoordinateLookup} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[#475569] block mb-1">Latitude</span>
                    <input value={latInput} onChange={(e) => setLatInput(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs font-mono" />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-semibold text-[#475569] block mb-1">Longitude</span>
                    <input value={lngInput} onChange={(e) => setLngInput(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs font-mono" />
                  </label>
                </div>
                <button type="submit" className="w-full h-9 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
                  {isAr ? 'تحديد الموقع' : 'Locate Coordinates'}
                </button>
              </form>
            )}

            {lookupTab === 'order' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search order # or customer..."
                  className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs focus:outline-none focus:border-[#001036]"
                />
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {matchingOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() =>
                        setLookupLocations([
                          { id: `p-${o.id}`, role: 'Pickup', label: o.pickup.zone, detail: o.pickup.address, x: o.pickup.coords.x, y: o.pickup.coords.y },
                          ...o.dropoffs.map((d) => ({ id: `d-${d.id}`, role: 'Dropoff' as const, label: d.zone, detail: d.address, x: d.coords.x, y: d.coords.y })),
                        ])
                      }
                      className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#f4f7fc] border border-transparent hover:border-[#e8edf5] cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#001036]">#{o.code} · {o.customerName}</p>
                      <p className="text-[11px] text-[#647494]">{o.pickup.zone} → {o.dropoffs[0]?.zone}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#e8edf5] space-y-2.5">
              <p className="text-xs font-semibold text-[#001036]">{isAr ? 'المواقع' : 'Locations'}</p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#475569]">
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#001036]" />Pickup</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#e11d48]" />Dropoff</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0284c7]" />Location</span>
              </div>
              {lookupLocations.length === 0 ? (
                <p className="text-xs text-[#647494]">No locations on the map yet. Search for an address, enter coordinates or find an order.</p>
              ) : (
                <div className="space-y-2">
                  {lookupLocations.map((loc) => {
                    const hits = findPricingZonesAt(loc.x, loc.y);
                    return (
                      <div key={loc.id} className="rounded-lg bg-[#f8fafd] border border-[#e8edf5] p-2.5 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#001036]">{loc.role}: {loc.label}</span>
                        </div>
                        {hits.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {hits.map((h) => (
                              <span key={h.id} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-semibold">
                                {h.name} ({h.multiplier.toFixed(2)}× + {formatBHD(h.flatSurcharge)})
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[11px] text-[#647494]">No pricing zone surcharge applies here.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <BahrainMapPicker
              zones={mapZones}
              markers={lookupMapMarkers}
              heightClass="h-[460px]"
              ariaLabel="Pricing zone lookup map"
              onMapClick={(pt) =>
                setLookupLocations([
                  { id: `click-${Date.now()}`, role: 'Location', label: `Pinned (${pt.x}, ${pt.y})`, detail: 'Map click lookup', x: pt.x, y: pt.y },
                ])
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'التسعير والأسعار' : 'Pricing & Rates'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Zones']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Pricing zone surcharges vs operational zones', 'Testing coverage with Zone Lookup']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setViewMode('lookup')}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f1f5fc] text-xs font-semibold text-[#001036] cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'البحث في المناطق' : 'Zone Lookup'}
          </button>
        }
        onExport={handleExport}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      {/* Main White Table Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        {/* Chip filter toolbar (+ Name, + Is active) */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center gap-2">
          {nameFilterOpen || nameFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">{isAr ? 'الاسم:' : 'Name:'}</span>
              <input
                type="text"
                autoFocus={nameFilterOpen && !nameFilter}
                value={nameFilter}
                onChange={(e) => { setNameFilter(e.target.value); setPage(1); }}
                placeholder="Filter..."
                className="w-32 bg-transparent text-xs text-[#001036] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => { setNameFilter(''); setNameFilterOpen(false); setPage(1); }}
                aria-label="Clear name filter"
                className="text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setNameFilterOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#647494]" />
              {isAr ? 'الاسم' : 'Name'}
            </button>
          )}

          {activeFilterOpen || activeFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">{isAr ? 'نشط:' : 'Is active:'}</span>
              <select
                autoFocus={activeFilterOpen && !activeFilter}
                value={activeFilter}
                onChange={(e) => { setActiveFilter(e.target.value as '' | 'yes' | 'no'); setPage(1); }}
                className="bg-transparent text-xs font-medium text-[#001036] focus:outline-none cursor-pointer"
              >
                <option value="">All</option>
                <option value="yes">{isAr ? 'نعم' : 'Yes'}</option>
                <option value="no">{isAr ? 'لا' : 'No'}</option>
              </select>
              <button
                type="button"
                onClick={() => { setActiveFilter(''); setActiveFilterOpen(false); setPage(1); }}
                aria-label="Clear active filter"
                className="text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveFilterOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#647494]" />
              {isAr ? 'نشط' : 'Is active'}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#647494] whitespace-nowrap">
                <th className="px-5 py-3.5 text-start">{isAr ? 'الاسم' : 'NAME'}</th>
                <th className="px-4 py-3.5 text-start">{isAr ? 'نشط' : 'IS ACTIVE'}</th>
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
                  <td colSpan={4} className="px-5 py-12 text-center text-xs font-medium text-[#52658a]">
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No data available in table'}
                  </td>
                </tr>
              ) : (
                paged.map((pz) => {
                  const ts = pz.createdAt ?? '2026/01/12 10:15:00 AM';
                  const [datePart, ...timeParts] = ts.split(' ');
                  const timePart = timeParts.join(' ');
                  const isOpen = openMenuId === pz.id;
                  return (
                    <tr key={pz.id} className="hover:bg-[#f8fafd]">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pz.color }} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-[#001036]">{pz.name}</span>
                              <span className="font-mono text-[10px] text-[#647494]">{pz.code}</span>
                            </div>
                            <span className="block text-[11px] text-[#647494] tabular-nums">
                              {pz.multiplier.toFixed(2)}× · +{formatBHD(pz.flatSurcharge)}
                              {pz.notes ? ` · ${pz.notes}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            pz.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {pz.active ? (isAr ? 'نعم' : 'Yes') : (isAr ? 'لا' : 'No')}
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
                      <td className="px-5 py-4 text-end relative whitespace-nowrap">
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === pz.id ? null : pz.id))}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                            {isAr ? 'إجراءات' : 'Actions'}
                          </button>
                          {isOpen && (
                            <div className="absolute end-5 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(pz)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(pz)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                {pz.active ? (
                                  <PauseCircle className="w-3.5 h-3.5 text-[#52658a]" />
                                ) : (
                                  <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                                )}
                                {pz.active
                                  ? isAr ? 'تعطيل' : 'Disable'
                                  : isAr ? 'تفعيل' : 'Enable'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(pz)}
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

      {/* Create / Edit Pricing Zone Popup */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? isAr ? `تعديل منطقة التسعير — ${editing.name}` : `Edit Pricing Zone — ${editing.name}`
            : isAr ? 'إضافة منطقة تسعير جديدة' : 'New Pricing Zone'
        }
        description={
          isAr
            ? 'حدد اسم المنطقة ونطاق التغطية على الخريطة ومضاعف السعر والرسوم الثابتة.'
            : 'Define zone boundary on the map along with pricing multiplier and flat surcharge.'
        }
        size="lg"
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
              form="pz-form"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0a1f5c] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              {editing ? (isAr ? 'حفظ التغييرات' : 'Save Changes') : (isAr ? 'إنشاء المنطقة' : 'Save Pricing Zone')}
            </button>
          </>
        }
      >
        <form id="pz-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'اسم المنطقة *' : 'Name *'}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amwaj Islands Premium"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">
                {isAr ? 'الرمز' : 'Code'}
              </span>
              <input
                type="text"
                maxLength={5}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="AMW"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono text-[#001036] focus:outline-none focus:border-[#001036]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">Multiplier (×)</span>
              <input
                type="number"
                step="0.05"
                min="0.5"
                value={multiplier}
                onChange={(e) => setMultiplier(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">Flat surcharge (BHD)</span>
              <input
                type="number"
                step="0.001"
                min="0"
                value={flatSurcharge}
                onChange={(e) => setFlatSurcharge(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums focus:outline-none focus:border-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-[#334155] block mb-1">Notes</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional description"
                className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs focus:outline-none focus:border-[#001036]"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#334155]">
                {isAr ? 'تحديد الموقع على الخريطة' : 'Zone polygon area (click map to center)'}
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#52658a] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOpsOverlay}
                  onChange={(e) => setShowOpsOverlay(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#001036]"
                />
                Compare Ops Zones
              </label>
            </div>
            <BahrainMapPicker
              zones={mapZones.filter((z) => z.id !== editing?.id)}
              pin={{ x: center.x, y: center.y, label: name || 'Tariff Zone', radius, color }}
              onMapClick={setCenter}
              heightClass="h-[240px]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f8fafd] border border-[#e8edf5] p-3.5">
            <label className="block flex-1 min-w-[180px]">
              <span className="text-[11px] font-semibold text-[#475569] flex justify-between mb-1">
                <span>Polygon radius</span>
                <span className="font-mono tabular-nums text-[#001036]">{(radius * 0.12).toFixed(1)} km</span>
              </span>
              <input
                type="range"
                min={25}
                max={130}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#001036]"
              />
            </label>
            <div className="flex items-center gap-2">
              {PZ_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={`Color ${c}`}
                  className={`w-6 h-6 rounded-full cursor-pointer border-2 ${
                    color === c ? 'border-[#7bfa00] ring-2 ring-[#001036]' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 ps-2 border-s border-[#e8edf5]">
              <span className="text-xs font-semibold text-[#001036]">{isAr ? 'نشط' : 'Is active'}</span>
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
          </div>
        </form>
      </AppModal>
    </div>
  );
}
