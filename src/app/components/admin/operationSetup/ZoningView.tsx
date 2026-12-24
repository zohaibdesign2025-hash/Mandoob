import { useMemo, useState } from 'react';
import { ChevronLeft, Crosshair, Edit2, MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import { BAHRAIN_ZONE_LATLNG, latLngToSchematic, schematicToLatLng } from '../../../data/bahrainGeo';
import { INITIAL_ORDERS } from '../../../data/mockOperations';
import {
  findCoveringZones,
  loadOperationSetupStore,
  saveOperationSetupStore,
  type ZoneConfig,
} from '../../../data/operationSetupStore';
import { downloadCsv } from '../../../data/orderLifecycle';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { BahrainMapPicker, type MapMarkerItem } from './BahrainMapPicker';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

const COLOR_SWATCHES = ['#001036', '#0066ff', '#10b981', '#6366f1', '#f59e0b', '#14b8a6', '#ec4899', '#ef4444'];

export function ZoningView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(store.zones[0]?.id ?? null);

  // View switch ('list' zones page vs 'lookup' dedicated Zone Lookup sub-screen)
  const [viewMode, setViewMode] = useState<'list' | 'lookup'>('list');
  const [lookupTab, setLookupTab] = useState<'address' | 'coordinates' | 'order'>('address');
  const [addressQuery, setAddressQuery] = useState('');
  const [latInput, setLatInput] = useState('26.2285');
  const [lngInput, setLngInput] = useState('50.5860');
  const [orderQuery, setOrderQuery] = useState('');
  const [lookupLocations, setLookupLocations] = useState<
    { id: string; role: 'Pickup' | 'Dropoff' | 'Location'; label: string; detail: string; x: number; y: number }[]
  >([]);

  // Interactive Zone Lookup pin (inline list view)
  const [lookupPin, setLookupPin] = useState<{ x: number; y: number } | null>({ x: 430, y: 185 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ZoneConfig | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [centerX, setCenterX] = useState(430);
  const [centerY, setCenterY] = useState(260);
  const [radius, setRadius] = useState(48);
  const [color, setColor] = useState('#0066ff');
  const [isHub, setIsHub] = useState(false);
  const [notes, setNotes] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.zones.filter((z) => {
      if (statusFilter === 'Active' && !z.active) return false;
      if (statusFilter === 'Inactive' && z.active) return false;
      if (q && !`${z.name} ${z.code} ${z.notes ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.zones, search, statusFilter]);

  const coveringZones = useMemo(
    () => (lookupPin ? findCoveringZones(store.zones, lookupPin.x, lookupPin.y) : []),
    [store.zones, lookupPin],
  );

  const openEdit = (zone: ZoneConfig | null) => {
    setEditing(zone);
    setName(zone?.name ?? '');
    setCode(zone?.code ?? '');
    setCenterX(zone?.centerX ?? 450);
    setCenterY(zone?.centerY ?? 280);
    setRadius(zone?.radius ?? 46);
    setColor(zone?.color ?? '#0066ff');
    setIsHub(zone?.isHub ?? false);
    setNotes(zone?.notes ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      pushToast({ type: 'warning', title: 'Zone name is required' });
      return;
    }
    const radiusKm = Number((radius * 0.12).toFixed(1));
    const rec: ZoneConfig = {
      id: editing?.id ?? `zone-${Date.now()}`,
      name: name.trim(),
      code: (code.trim() || name.trim().slice(0, 3)).toUpperCase(),
      centerX,
      centerY,
      radius,
      radiusKm,
      color,
      active: editing?.active ?? true,
      isHub,
      notes: notes.trim(),
    };
    const nextZones = editing
      ? store.zones.map((z) => (z.id === editing.id ? rec : z))
      : [...store.zones, rec];
    commit({ ...store, zones: nextZones });
    setSelectedZoneId(rec.id);
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? `Zone "${rec.name}" updated` : `Zone "${rec.name}" created`,
      description: `Coverage radius: ${radiusKm} km`,
    });
  };

  const handleDelete = (zone: ZoneConfig) => {
    const usedBySP = store.servicePoints.filter((s) => s.zone === zone.name).length;
    const usedByWH = store.warehouses.filter((w) => w.zone === zone.name).length;
    if (usedBySP + usedByWH > 0) {
      pushToast({
        type: 'warning',
        title: 'Cannot delete active zone',
        description: `Linked to ${usedBySP} service point(s) and ${usedByWH} warehouse(s). Deactivate it instead.`,
      });
      return;
    }
    commit({ ...store, zones: store.zones.filter((z) => z.id !== zone.id) });
    if (selectedZoneId === zone.id) setSelectedZoneId(null);
    pushToast({ type: 'info', title: `Zone "${zone.name}" removed` });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-zones.csv',
      ['Code', 'Zone Name', 'Radius (km)', 'Center X', 'Center Y', 'Hub', 'Active', 'Notes'],
      filtered.map((z) => [z.code, z.name, z.radiusKm, z.centerX, z.centerY, z.isHub ? 'Yes' : 'No', z.active ? 'Active' : 'Inactive', z.notes ?? '']),
    );
    pushToast({ type: 'success', title: 'Zones CSV exported' });
  };

  const addressSuggestions = useMemo(() => {
    const q = addressQuery.trim().toLowerCase();
    const zoneItems = store.zones.map((z) => ({
      id: `addr-z-${z.id}`,
      label: z.name,
      detail: `${z.code} · Bahrain Coverage Zone`,
      x: z.centerX,
      y: z.centerY,
    }));
    const orderItems = INITIAL_ORDERS.flatMap((o) => [
      { id: `addr-p-${o.id}`, label: o.pickup.address, detail: `${o.pickup.zone} · Order #${o.code}`, x: o.pickup.coords.x, y: o.pickup.coords.y },
      ...o.dropoffs.map((d) => ({
        id: `addr-d-${d.id}`,
        label: d.address,
        detail: `${d.zone} · Order #${o.code}`,
        x: d.coords.x,
        y: d.coords.y,
      })),
    ]);
    const pool = [...zoneItems, ...orderItems];
    if (!q) return pool.slice(0, 6);
    return pool.filter((p) => `${p.label} ${p.detail}`.toLowerCase().includes(q)).slice(0, 6);
  }, [addressQuery, store.zones]);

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

  if (viewMode === 'lookup') {
    return (
      <div className="max-w-[1440px] mx-auto space-y-5">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="Back to Zones"
            className="mt-0.5 w-9 h-9 rounded-lg bg-[#e8edf5] hover:bg-[#dce3ef] text-[#001036] inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <div>
            <h1 className="app-display text-2xl font-bold text-[#001036] tracking-tight">
              {isAr ? 'البحث في المناطق' : 'Zone Lookup'}
            </h1>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#647494] mt-0.5">
              <button type="button" onClick={onBackHome} className="hover:text-[#001036] cursor-pointer">
                Dashboard
              </button>
              <span>-</span>
              <span>Settings</span>
              <span>-</span>
              <span>Operation Setup</span>
              <span>-</span>
              <button type="button" onClick={() => setViewMode('list')} className="hover:text-[#001036] cursor-pointer">
                Zones
              </button>
              <span>-</span>
              <span className="text-[#001036] font-medium">Zone Lookup</span>
            </nav>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left panel: Address / Coordinates / Order tabs + Locations legend */}
          <div className="lg:col-span-4 flex flex-col space-y-5">
            <div className="flex items-center gap-5 border-b border-[#e8edf5]">
              {(
                [
                  { id: 'address', label: isAr ? 'العنوان' : 'Address' },
                  { id: 'coordinates', label: isAr ? 'الإحداثيات' : 'Coordinates' },
                  { id: 'order', label: isAr ? 'الطلب' : 'Order' },
                ] as const
              ).map((tab) => {
                const active = lookupTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLookupTab(tab.id)}
                    className={`pb-2.5 text-xs font-semibold transition-colors cursor-pointer border-b-2 -mb-px ${
                      active
                        ? 'border-[#001036] text-[#001036]'
                        : 'border-transparent text-[#647494] hover:text-[#001036]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {lookupTab === 'address' && (
              <div className="space-y-2.5">
                <label className="block">
                  <span className="text-xs font-semibold text-[#001036] block mb-1.5">
                    {isAr ? 'العنوان' : 'Address'}
                  </span>
                  <input
                    type="search"
                    value={addressQuery}
                    onChange={(e) => setAddressQuery(e.target.value)}
                    placeholder={isAr ? 'ابحث عن عنوان...' : 'Search for an address...'}
                    className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
                  />
                </label>
                <div className="max-h-48 overflow-y-auto divide-y divide-[#eef2f9] rounded-lg border border-[#e8edf5]">
                  {addressSuggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setLookupLocations([
                          {
                            id: `loc-${Date.now()}`,
                            role: 'Location',
                            label: item.label,
                            detail: item.detail,
                            x: item.x,
                            y: item.y,
                          },
                        ])
                      }
                      className="w-full px-3 py-2 text-start hover:bg-[#f4f7fc] cursor-pointer"
                    >
                      <p className="text-xs font-medium text-[#001036] truncate">{item.label}</p>
                      <p className="text-[11px] text-[#647494] truncate">{item.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {lookupTab === 'coordinates' && (
              <form onSubmit={handleCoordinateLookup} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#001036] block mb-1">Latitude</span>
                    <input
                      type="number"
                      step="any"
                      value={latInput}
                      onChange={(e) => setLatInput(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono text-[#001036]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#001036] block mb-1">Longitude</span>
                    <input
                      type="number"
                      step="any"
                      value={lngInput}
                      onChange={(e) => setLngInput(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono text-[#001036]"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['manama', 'seef', 'riffa', 'muharraq'] as const).map((k) => {
                    const pt = BAHRAIN_ZONE_LATLNG[k];
                    if (!pt) return null;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setLatInput(String(pt.lat));
                          setLngInput(String(pt.lng));
                        }}
                        className="px-2 py-1 rounded-md bg-[#f1f5fc] hover:bg-[#e3eaf7] text-[10.5px] font-medium text-[#001036] capitalize cursor-pointer"
                      >
                        {k}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="submit"
                  className="w-full h-9 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer"
                >
                  Find Covering Zones
                </button>
              </form>
            )}

            {lookupTab === 'order' && (
              <div className="space-y-2.5">
                <label className="block">
                  <span className="text-xs font-semibold text-[#001036] block mb-1.5">
                    {isAr ? 'بحث برقم الطلب' : 'Order'}
                  </span>
                  <input
                    type="search"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Order code or customer..."
                    className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
                  />
                </label>
                <div className="max-h-48 overflow-y-auto divide-y divide-[#eef2f9] rounded-lg border border-[#e8edf5]">
                  {matchingOrders.map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() =>
                        setLookupLocations([
                          {
                            id: `ord-p-${ord.id}`,
                            role: 'Pickup',
                            label: `Order #${ord.code} Pickup`,
                            detail: ord.pickup.address,
                            x: ord.pickup.coords.x,
                            y: ord.pickup.coords.y,
                          },
                          ...ord.dropoffs.map((d, idx) => ({
                            id: `ord-d-${d.id}`,
                            role: 'Dropoff' as const,
                            label: `Dropoff ${idx + 1}`,
                            detail: d.address,
                            x: d.coords.x,
                            y: d.coords.y,
                          })),
                        ])
                      }
                      className="w-full px-3 py-2 text-start hover:bg-[#f4f7fc] cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#001036] flex items-center justify-between">
                        <span>#{ord.code} · {ord.customerName}</span>
                        <span className="text-[10.5px] font-normal text-[#647494]">{ord.pickup.zone}</span>
                      </p>
                      <p className="text-[11px] text-[#647494] truncate">{ord.pickup.address}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Locations Legend & Results */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#001036]">Locations</h2>
                {lookupLocations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setLookupLocations([])}
                    className="text-[11px] font-semibold text-[#647494] hover:text-[#001036] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#52658a]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#001036]" />
                  Pickup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#e11d48]" />
                  Dropoff
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0284c7]" />
                  Location
                </span>
              </div>

              {lookupLocations.length === 0 ? (
                <p className="text-xs text-[#8997b3] leading-relaxed">
                  No locations on the map yet. Search for an address, enter coordinates or find an order.
                </p>
              ) : (
                <div className="space-y-2">
                  {lookupLocations.map((loc) => {
                    const zones = findCoveringZones(store.zones, loc.x, loc.y);
                    const [lat, lng] = schematicToLatLng(loc.x, loc.y);
                    return (
                      <div key={loc.id} className="rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#001036] truncate">{loc.label}</p>
                            <p className="text-[11px] text-[#647494] truncate">{loc.detail}</p>
                            <p className="text-[10px] font-mono text-[#8997b3] mt-0.5 tabular-nums">
                              {lat.toFixed(4)}, {lng.toFixed(4)}
                            </p>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                              loc.role === 'Pickup'
                                ? 'bg-[#001036] text-[#7bfa00]'
                                : loc.role === 'Dropoff'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            {loc.role}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {zones.length > 0 ? (
                            zones.map((z) => (
                              <span
                                key={z.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#dce3ef] text-[10.5px] font-semibold text-[#001036]"
                              >
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: z.color }} />
                                {z.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10.5px] text-amber-700 font-medium">
                              Outside all active zones
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Interactive Coverage Map */}
          <div className="lg:col-span-8">
            <BahrainMapPicker
              zones={store.zones}
              markers={lookupMapMarkers}
              onMapClick={(coords) => {
                const [lat, lng] = schematicToLatLng(coords.x, coords.y);
                setLatInput(lat.toFixed(4));
                setLngInput(lng.toFixed(4));
                setLookupLocations([
                  {
                    id: `click-${Date.now()}`,
                    role: 'Location',
                    label: 'Dropped Pin',
                    detail: 'Map click lookup',
                    x: coords.x,
                    y: coords.y,
                  },
                ]);
              }}
              heightClass="h-[520px]"
              ariaLabel="Zone lookup interactive map"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'المناطق الجغرافية' : 'Zoning'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Zoning']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['How zone lookup works', 'Hub vs standard delivery zones']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setViewMode('lookup')}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f1f5fc] text-xs font-medium text-[#001036] cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'البحث في المناطق' : 'Zone Lookup'}
          </button>
        }
        onExport={handleExport}
        primaryAction={{ label: isAr ? 'منطقة جديدة' : 'New Zone', onClick: () => openEdit(null) }}
      />

      {/* Interactive Zone Coverage & Lookup Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
        <div className="lg:col-span-8 rounded-xl bg-white border border-[#dce3ef] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="app-display text-sm font-bold text-[#001036]">
                {isAr ? 'خريطة التغطية وأداة الفحص' : 'Coverage Map & Zone Lookup Tool'}
              </h2>
              <p className="text-xs text-[#647494]">
                Click anywhere on Bahrain to test which operational zone(s) cover that coordinate.
              </p>
            </div>
            <div className="text-[11px] font-mono text-[#52658a] bg-[#f4f7fc] border border-[#dce3ef] px-2.5 py-1 rounded-lg tabular-nums">
              {store.zones.filter((z) => z.active).length} active / {store.zones.length} total
            </div>
          </div>
          <BahrainMapPicker
            zones={store.zones}
            selectedZoneId={selectedZoneId}
            pin={lookupPin ? { x: lookupPin.x, y: lookupPin.y, label: 'Lookup pin', color: '#001036' } : null}
            onMapClick={(coords) => setLookupPin(coords)}
            onSelectZone={(id) => {
              setSelectedZoneId(id);
              const z = store.zones.find((x) => x.id === id);
              if (z) setLookupPin({ x: z.centerX, y: z.centerY });
            }}
            heightClass="h-[360px]"
            ariaLabel="Bahrain zone coverage and lookup map"
          />
        </div>

        <div className="lg:col-span-4 rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
              <Crosshair className="w-4 h-4" />
            </span>
            <div>
              <h3 className="app-display text-sm font-bold text-[#001036]">Zone Lookup Result</h3>
              <p className="text-[11px] text-[#647494] font-mono tabular-nums">
                {lookupPin ? `X: ${lookupPin.x} · Y: ${lookupPin.y}` : 'No coordinate selected'}
              </p>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            {coveringZones.length > 0 ? (
              coveringZones.map((z) => (
                <div
                  key={z.id}
                  className="rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: z.color }}
                      />
                      <p className="text-xs font-bold text-[#001036] truncate">{z.name}</p>
                      {z.isHub && (
                        <span className="px-1.5 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[9.5px] font-bold">
                          HUB
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#52658a] mt-0.5 tabular-nums">
                      Code {z.code} · Radius {z.radiusKm} km
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(z)}
                    className="h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#eef3fb] cursor-pointer shrink-0"
                  >
                    Edit
                  </button>
                </div>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-[#c8d4e6] bg-[#f8fafd] p-4 text-center text-xs text-[#647494]">
                <MapPin className="w-4 h-4 mx-auto mb-1.5 text-[#8997b3]" />
                Outside all active zones. Click <strong>New Zone</strong> to add coverage here.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setName('');
              setCode('');
              setCenterX(lookupPin?.x ?? 450);
              setCenterY(lookupPin?.y ?? 280);
              setRadius(46);
              setColor('#0066ff');
              setIsHub(false);
              setNotes('');
              setModalOpen(true);
            }}
            className="mt-4 w-full h-9 rounded-lg border border-[#dce3ef] bg-[#f4f7fc] hover:bg-[#e9effa] text-xs font-semibold text-[#001036] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create zone at lookup pin
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 mb-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search zone name or code…"
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
          />
        </div>
        <select
          aria-label="Filter zone status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
          className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Zones Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Zone</th>
                <th className="px-4 py-3 text-start">Code</th>
                <th className="px-4 py-3 text-end">Radius</th>
                <th className="px-4 py-3 text-start">Coordinates</th>
                <th className="px-4 py-3 text-start">Type</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {filtered.map((z) => (
                <tr
                  key={z.id}
                  onClick={() => {
                    setSelectedZoneId(z.id);
                    setLookupPin({ x: z.centerX, y: z.centerY });
                  }}
                  className={`cursor-pointer transition-colors ${
                    selectedZoneId === z.id ? 'bg-[#f1f6ff]' : 'hover:bg-[#f8fafd]'
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: z.color }}
                      />
                      <div>
                        <p className="font-semibold text-[#001036]">{z.name}</p>
                        {z.notes && <p className="text-[11px] text-[#647494]">{z.notes}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#475569]">{z.code}</td>
                  <td className="px-4 py-3 text-end font-semibold tabular-nums text-[#001036]">
                    {z.radiusKm} km
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#52658a] tabular-nums">
                    {z.centerX}, {z.centerY}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                        z.isHub ? 'bg-[#001036] text-[#7bfa00]' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {z.isHub ? 'Sorting Hub' : 'Coverage'}
                    </span>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={z.active}
                        onChange={() =>
                          commit({
                            ...store,
                            zones: store.zones.map((item) =>
                              item.id === z.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {z.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(z)}
                        aria-label={`Edit ${z.name}`}
                        className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(z)}
                        aria-label={`Delete ${z.name}`}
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
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#647494]">
                    No zones match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Zone Map Editor Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Zone — ${editing.name}` : 'Create Coverage Zone'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Diplomatic Area"
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs text-[#001036]"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Short code</span>
              <input
                type="text"
                maxLength={5}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="DIP"
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] font-mono text-xs text-[#001036]"
              />
            </label>
          </div>

          <BahrainMapPicker
            zones={store.zones.filter((z) => z.id !== editing?.id)}
            pin={{ x: centerX, y: centerY, label: name || 'New Zone', radius, color }}
            onMapClick={(coords) => {
              setCenterX(coords.x);
              setCenterY(coords.y);
            }}
            heightClass="h-[260px]"
            ariaLabel="Zone editor map"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] flex justify-between mb-1">
                <span>Coverage radius</span>
                <span className="font-mono text-[#001036] tabular-nums">
                  {(radius * 0.12).toFixed(1)} km
                </span>
              </span>
              <input
                type="range"
                min={20}
                max={120}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-[#001036]"
              />
            </label>

            <div>
              <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Overlay color</span>
              <div className="flex flex-wrap gap-2">
                {COLOR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setColor(swatch)}
                    aria-label={`Select color ${swatch}`}
                    className={`w-6 h-6 rounded-full cursor-pointer border-2 transition-transform ${
                      color === swatch ? 'border-[#7bfa00] scale-110 ring-2 ring-[#001036]' : 'border-white shadow-xs'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Notes</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional operational note"
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs text-[#001036]"
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={isHub}
                onChange={(e) => setIsHub(e.target.checked)}
                className="w-4 h-4 accent-[#001036]"
              />
              Mark as sorting hub zone
            </label>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
            >
              {editing ? 'Save Zone' : 'Create Zone'}
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
