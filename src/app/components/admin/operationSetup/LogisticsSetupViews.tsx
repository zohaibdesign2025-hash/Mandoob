import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  CircleX,
  Edit2,
  Info,
  MapPin,
  Plus,
  Printer,
  Search,
  Settings,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  loadOperationSetupStore,
  saveOperationSetupStore,
  type FailureReasonConfig,
  type FailureReasonType,
  type LabelBarcodeKey,
  type LabelSize,
  type ServicePointConfig,
  type WarehouseConfig,
} from '../../../data/operationSetupStore';
import { MANDOOB_LOGO } from '../../../navConfig';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { BahrainMapPicker } from './BahrainMapPicker';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. FAILURE REASON VIEW
 * ========================================================================= */
const FAILURE_TYPES: FailureReasonType[] = ['Cancellation', 'Pickup Failure', 'Delivery Failure'];

const FAILURE_TYPE_STYLES: Record<FailureReasonType, string> = {
  Cancellation: 'bg-slate-100 text-slate-700',
  'Pickup Failure': 'bg-amber-50 text-amber-800',
  'Delivery Failure': 'bg-red-50 text-red-700',
};

export function FailureReasonView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [typeFilter, setTypeFilter] = useState<'All' | FailureReasonType>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FailureReasonConfig | null>(null);
  const [type, setType] = useState<FailureReasonType>('Delivery Failure');
  const [text, setText] = useState('');
  const [requiresNote, setRequiresNote] = useState(false);

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.failureReasons.filter((r) => {
      if (typeFilter !== 'All' && r.type !== typeFilter) return false;
      if (q && !`${r.text} ${r.type}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.failureReasons, typeFilter, search]);

  const openEdit = (item: FailureReasonConfig | null) => {
    setEditing(item);
    setType(item?.type ?? 'Delivery Failure');
    setText(item?.text ?? '');
    setRequiresNote(item?.requiresNote ?? false);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const rec: FailureReasonConfig = {
      id: editing?.id ?? `fr-${Date.now()}`,
      type,
      text: text.trim(),
      requiresNote,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      failureReasons: editing
        ? store.failureReasons.map((r) => (r.id === editing.id ? rec : r))
        : [rec, ...store.failureReasons],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Reason updated' : 'Reason added',
      description: 'Synced live with Dispatcher order failure/cancel menus.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أسباب الفشل والإلغاء' : 'Failure reason'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Failure reason']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'سبب جديد' : 'Add Reason', onClick: () => openEdit(null) }}
      />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reason text…"
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs"
          />
        </div>
        <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', ...FAILURE_TYPES] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                typeFilter === t ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a] hover:text-[#001036]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
              <th className="px-4 py-3 text-start">Type</th>
              <th className="px-4 py-3 text-start">Reason Text</th>
              <th className="px-4 py-3 text-start">Driver Note</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f9]">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-[#f8fafd]">
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${FAILURE_TYPE_STYLES[r.type]}`}>
                    {r.type}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-[#001036]">
                  <span className="inline-flex items-center gap-2">
                    <CircleX className="w-3.5 h-3.5 text-[#8997b3] shrink-0" />
                    {r.text}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#52658a]">
                  {r.requiresNote ? 'Required' : 'Optional'}
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={r.active}
                      onChange={() =>
                        commit({
                          ...store,
                          failureReasons: store.failureReasons.map((item) =>
                            item.id === r.id ? { ...item, active: !item.active } : item,
                          ),
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {r.active ? 'Active' : 'Off'}
                  </label>
                </td>
                <td className="px-4 py-3 text-end whitespace-nowrap">
                  <div className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      aria-label={`Edit ${r.text}`}
                      className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (store.failureReasons.length <= 1) {
                          pushToast({ type: 'warning', title: 'Keep at least one reason' });
                          return;
                        }
                        commit({
                          ...store,
                          failureReasons: store.failureReasons.filter((item) => item.id !== r.id),
                        });
                        pushToast({ type: 'info', title: 'Failure reason removed' });
                      }}
                      aria-label={`Delete ${r.text}`}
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
                <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#647494]">
                  No failure reasons match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Failure Reason' : 'Add Failure Reason'}
        size="sm"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Type *</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as FailureReasonType)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs"
            >
              {FAILURE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Reason text *</span>
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Security gate denied entry"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
            <input
              type="checkbox"
              checked={requiresNote}
              onChange={(e) => setRequiresNote(e.target.checked)}
              className="w-4 h-4 accent-[#001036]"
            />
            Require driver explanation note
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Reason
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. SHIPMENT LABEL VIEW (Live thermal barcode preview)
 * ========================================================================= */
function FakeBarcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 0;
    for (let i = 0; i < seed.length * 4 + 18; i++) {
      const ch = seed.charCodeAt(i % seed.length) || 65;
      const w = ((ch + i * 7) % 3) + 1;
      const gap = ((ch + i * 3) % 2) + 1.2;
      out.push({ x, w });
      x += w + gap;
    }
    return { bars: out, width: x };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${bars.width} 42`}
      className="w-full h-11"
      preserveAspectRatio="none"
      aria-label={`Barcode for ${seed}`}
    >
      {bars.bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={42} fill="#001036" />
      ))}
    </svg>
  );
}

function FakeQr() {
  const cells = [
    1,1,1,1,1,0,1,
    1,0,0,0,1,0,0,
    1,0,1,0,1,0,1,
    1,0,0,0,1,0,1,
    1,1,1,1,1,0,0,
    0,0,0,1,0,1,1,
    1,0,1,0,1,1,0,
  ];
  return (
    <svg viewBox="0 0 7 7" className="w-14 h-14 shrink-0" aria-hidden="true">
      {cells.map((v, i) =>
        v ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width={0.92} height={0.92} fill="#001036" /> : null,
      )}
    </svg>
  );
}

export function ShipmentLabelView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const cfg = store.shipmentLabel;

  const update = <K extends keyof typeof cfg>(key: K, val: (typeof cfg)[K]) => {
    setStore((prev) => ({
      ...prev,
      shipmentLabel: { ...prev.shipmentLabel, [key]: val },
    }));
  };

  const barcodeValue =
    cfg.barcodeKey === 'Order Code'
      ? 'MND-5837657'
      : cfg.barcodeKey === 'Reference ID'
      ? 'REF-AZP-4410'
      : 'AWB-BH-2026-0912';

  const handleSave = () => {
    saveOperationSetupStore(store);
    pushToast({ type: 'success', title: 'Shipment label template saved' });
  };

  const TOGGLE_ITEMS: {
    key:
      | 'showCustomerPhone'
      | 'showSenderName'
      | 'showSenderPhone'
      | 'showCustomerName'
      | 'showDropoffPhone'
      | 'showCodBadge'
      | 'showNotes'
      | 'showPrice'
      | 'showPickupInfo';
    label: string;
    labelAr: string;
  }[] = [
    { key: 'showCustomerPhone', label: 'Showing customer phone active', labelAr: 'إظهار هاتف العميل' },
    { key: 'showSenderName', label: 'Showing sender name active', labelAr: 'إظهار اسم المرسل' },
    { key: 'showSenderPhone', label: 'Showing sender phone number active', labelAr: 'إظهار رقم هاتف المرسل' },
    { key: 'showCustomerName', label: 'Showing receiver name active', labelAr: 'إظهار اسم المستلم' },
    { key: 'showDropoffPhone', label: 'Showing receiver phone number active', labelAr: 'إظهار رقم هاتف المستلم' },
    { key: 'showCodBadge', label: 'Showing COD active', labelAr: 'إظهار الدفع عند الاستلام (COD)' },
    { key: 'showNotes', label: 'Showing note for driver active', labelAr: 'إظهار ملاحظة السائق' },
    { key: 'showPrice', label: 'Showing price', labelAr: 'إظهار السعر' },
    { key: 'showPickupInfo', label: 'Showing pickup section active', labelAr: 'إظهار قسم الاستلام' },
  ];

  return (
    <div className="max-w-[1440px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'ملصق الشحنة' : 'Shipment Label'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Shipment Label']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Thermal label dimensions (4×6")', 'Choosing barcode data keys']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
      />

      {/* Primary Settings Card — matching reference layout */}
      <section className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="app-display text-base font-bold text-[#001036]">
              {isAr ? 'ملصق الشحنة' : 'Shipment Label'}
            </h2>
            <span
              title="Configure which fields appear on printed shipment waybills and thermal barcode labels."
              className="text-[#8997b3] hover:text-[#001036] cursor-help"
            >
              <Info className="w-4 h-4" />
            </span>
          </div>
          <button
            type="button"
            onClick={handleSave}
            className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] hover:border-[#001036] text-xs font-semibold text-[#001036] cursor-pointer transition-colors whitespace-nowrap"
          >
            {isAr ? 'حفظ التغييرات' : 'Save Changes'}
          </button>
        </div>

        {/* 3x3 Toggle Switch Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
          {TOGGLE_ITEMS.map(({ key, label, labelAr }) => {
            const checked = cfg[key];
            return (
              <div key={key} className="space-y-2">
                <p className="text-xs font-semibold text-[#001036]">
                  {isAr ? labelAr : label}
                </p>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={isAr ? labelAr : label}
                  onClick={() => update(key, !checked)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                    checked ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 rounded-full transition-transform transform mt-[3px] ${
                      checked
                        ? 'translate-x-[22px] rtl:-translate-x-[22px] bg-[#7bfa00]'
                        : 'translate-x-[3px] rtl:-translate-x-[3px] bg-white shadow-xs'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Barcode Data Key Select */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 pt-1">
          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'مفتاح بيانات الباركود' : 'Barcode data key'}
              <span
                title="Select the identifier encoded into the scannable barcode."
                className="text-[#8997b3]"
              >
                <Info className="w-3.5 h-3.5" />
              </span>
            </span>
            <select
              value={cfg.barcodeKey}
              onChange={(e) => update('barcodeKey', e.target.value as LabelBarcodeKey)}
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            >
              <option value="Order Code">{isAr ? 'رمز الطلب' : 'Order code'}</option>
              <option value="Reference ID">{isAr ? 'الرقم المرجعي' : 'Reference ID'}</option>
              <option value="Waybill #">{isAr ? 'رقم بوليصة الشحن' : 'Waybill #'}</option>
            </select>
          </label>
        </div>
      </section>

      {/* Secondary Live Thermal Label Preview & Print Options */}
      <section className="rounded-xl bg-white border border-[#dce3ef] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="app-display text-sm font-bold text-[#001036]">
              {isAr ? 'معاينة الملصق الحراري' : 'Live Thermal Label Preview'}
            </h3>
            <p className="text-xs text-[#647494]">
              {isAr
                ? 'تتحدث المعاينة فوراً عند تغيير المفاتيح أعلاه.'
                : 'Updates immediately as you toggle fields above.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Paper size"
              value={cfg.size}
              onChange={(e) => update('size', e.target.value as LabelSize)}
              className="h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
            >
              <option value='4x6"'>4×6" Thermal</option>
              <option value='4x4"'>4×4" Square</option>
              <option value="A5">A5 Waybill</option>
            </select>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#52658a]" />
              {isAr ? 'طباعة نموذج' : 'Print Sample'}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#f1f5fc] border border-[#dce3ef] p-6 flex flex-col items-center justify-center">
          <div
            className={`w-full bg-white border-2 border-[#001036] rounded-md p-4 shadow-md text-[#001036] space-y-3 ${
              cfg.size === '4x4"' ? 'max-w-[330px]' : cfg.size === 'A5' ? 'max-w-[420px]' : 'max-w-[360px]'
            }`}
          >
            <div className="flex items-center justify-between border-b-2 border-[#001036] pb-2.5 gap-2">
              {cfg.showLogo ? (
                <img src={MANDOOB_LOGO} alt="Mandoob" className="h-6 w-auto object-contain" />
              ) : (
                <span className="text-xs font-extrabold uppercase tracking-wider">SHIPMENT LABEL</span>
              )}
              {cfg.showServiceVehicle && (
                <div className="flex gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[10px] font-bold">
                    EXPRESS
                  </span>
                  <span className="px-1.5 py-0.5 rounded border border-[#001036] text-[10px] font-bold">
                    BIKE
                  </span>
                </div>
              )}
            </div>

            {cfg.showPickupInfo && (
              <div className="text-[11px] border-b border-dashed border-[#cbd5e1] pb-2 space-y-0.5">
                <p className="font-bold uppercase text-[9.5px] text-[#647494]">From / Pickup</p>
                {cfg.showSenderName && (
                  <p className="font-semibold">Al-Zain Pharmacy · Manama Hub</p>
                )}
                {cfg.showSenderPhone && (
                  <p className="text-[#52658a] font-mono">+973 1722 4410</p>
                )}
              </div>
            )}

            <div className="border-b border-dashed border-[#cbd5e1] pb-2.5 space-y-0.5">
              <p className="font-bold uppercase text-[9.5px] text-[#647494]">Deliver To</p>
              {cfg.showCustomerName && <p className="text-sm font-extrabold">Reem Al-Doseri</p>}
              {cfg.showAddressDetails && (
                <p className="text-[11px] text-[#334155]">
                  Flat 12, Building 48, Road 22, Block 340, Seef District, Bahrain
                </p>
              )}
              {cfg.showDropoffPhone && (
                <p className="text-xs font-mono font-bold mt-0.5">{cfg.showCustomerPhone ? '+973 3981 2241' : 'Receiver: •••• 2241'}</p>
              )}
              {!cfg.showDropoffPhone && cfg.showCustomerPhone && (
                <p className="text-[11px] font-mono text-[#52658a] mt-0.5">Customer: +973 3981 2241</p>
              )}
            </div>

            {(cfg.showCodBadge || cfg.showPrice) && (
              <div className="flex flex-wrap gap-2">
                {cfg.showCodBadge && (
                  <div className="flex-1 min-w-[140px] rounded bg-[#001036] text-[#7bfa00] px-3 py-1.5 flex items-center justify-between text-xs font-bold">
                    <span>COD</span>
                    <span className="font-mono text-sm">BHD 14.500</span>
                  </div>
                )}
                {cfg.showPrice && (
                  <div className="flex-1 min-w-[120px] rounded bg-[#f4f7fc] border border-[#dce3ef] text-[#001036] px-3 py-1.5 flex items-center justify-between text-xs font-bold">
                    <span className="text-[#52658a]">FEE</span>
                    <span className="font-mono">BHD 2.000</span>
                  </div>
                )}
              </div>
            )}

            {cfg.showNotes && (
              <div className="rounded bg-[#f4f7fc] border border-[#dce3ef] px-2.5 py-1.5 text-[10.5px] text-[#334155]">
                <strong>Note:</strong> Call recipient 5 mins before arrival at security desk.
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <div className="flex-1 min-w-0">
                <FakeBarcode seed={barcodeValue} />
                <p className="text-center font-mono text-xs font-bold tracking-widest mt-0.5">
                  {barcodeValue}
                </p>
              </div>
              {cfg.showQrTracking && <FakeQr />}
            </div>

            {cfg.footerText && (
              <p className="pt-2 border-t border-[#e2e8f0] text-center text-[9.5px] text-[#647494]">
                {cfg.footerText}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* =========================================================================
 * 3. SERVICE POINT VIEW
 * ========================================================================= */
export function ServicePointView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [selectedId, setSelectedId] = useState<string | null>(store.servicePoints[0]?.id ?? null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePointConfig | null>(null);

  const [name, setName] = useState('');
  const [kind, setKind] = useState<ServicePointConfig['kind']>('Locker');
  const [zone, setZone] = useState(store.zones[0]?.name ?? 'Manama');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [hours, setHours] = useState('24/7 Access');
  const [capacity, setCapacity] = useState('60');
  const [coords, setCoords] = useState({ x: 430, y: 200 });

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (sp: ServicePointConfig | null) => {
    setEditing(sp);
    setName(sp?.name ?? '');
    setKind(sp?.kind ?? 'Locker');
    setZone(sp?.zone ?? store.zones[0]?.name ?? 'Manama');
    setAddress(sp?.address ?? '');
    setPhone(sp?.phone ?? '+973 1700 4100');
    setHours(sp?.hours ?? '24/7 Access');
    setCapacity(String(sp?.capacityParcels ?? 60));
    setCoords(sp?.coords ?? { x: 430, y: 220 });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: ServicePointConfig = {
      id: editing?.id ?? `sp-${Date.now()}`,
      name: name.trim(),
      kind,
      zone,
      address: address.trim() || `${zone}, Bahrain`,
      phone: phone.trim(),
      hours: hours.trim(),
      capacityParcels: Math.max(10, Number(capacity) || 50),
      coords,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      servicePoints: editing
        ? store.servicePoints.map((s) => (s.id === editing.id ? rec : s))
        : [...store.servicePoints, rec],
    });
    setSelectedId(rec.id);
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Service point updated' : 'Service point created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'نقاط الخدمة' : 'Service Point'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Service Point']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'نقطة جديدة' : 'New Service Point', onClick: () => openEdit(null) }}
      />

      <BahrainMapPicker
        zones={store.zones}
        markers={store.servicePoints.map((sp) => ({
          id: sp.id,
          label: sp.name,
          x: sp.coords.x,
          y: sp.coords.y,
          color: sp.kind === 'Locker' ? '#0066ff' : sp.kind === 'Branch' ? '#10b981' : '#6366f1',
          active: sp.active,
          highlight: sp.id === selectedId,
        }))}
        onSelectMarker={(id) => setSelectedId(id)}
        heightClass="h-[300px]"
        ariaLabel="Service points map"
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Name</th>
                <th className="px-4 py-3 text-start">Kind</th>
                <th className="px-4 py-3 text-start">Zone</th>
                <th className="px-4 py-3 text-start">Hours</th>
                <th className="px-4 py-3 text-end">Capacity</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.servicePoints.map((sp) => (
                <tr
                  key={sp.id}
                  onClick={() => setSelectedId(sp.id)}
                  className={`cursor-pointer ${selectedId === sp.id ? 'bg-[#f1f6ff]' : 'hover:bg-[#f8fafd]'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
                      <div>
                        <p className="font-semibold text-[#001036]">{sp.name}</p>
                        <p className="text-[11px] text-[#647494]">{sp.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{sp.kind}</td>
                  <td className="px-4 py-3">{sp.zone}</td>
                  <td className="px-4 py-3 text-[#475569]">{sp.hours}</td>
                  <td className="px-4 py-3 text-end font-semibold tabular-nums">{sp.capacityParcels} parcels</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sp.active}
                        onChange={() =>
                          commit({
                            ...store,
                            servicePoints: store.servicePoints.map((x) =>
                              x.id === sp.id ? { ...x, active: !x.active } : x,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {sp.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(sp)} aria-label={`Edit ${sp.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          commit({ ...store, servicePoints: store.servicePoints.filter((x) => x.id !== sp.id) });
                          pushToast({ type: 'info', title: `${sp.name} deleted` });
                        }}
                        aria-label={`Delete ${sp.name}`}
                        className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
        title={editing ? `Edit Service Point — ${editing.name}` : 'Create Service Point'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Type</span>
              <select value={kind} onChange={(e) => setKind(e.target.value as ServicePointConfig['kind'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Locker">Locker</option>
                <option value="Branch">Branch</option>
                <option value="Partner Shop">Partner Shop</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone</span>
              <select value={zone} onChange={(e) => setZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {store.zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hours</span>
              <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Capacity (parcels)</span>
              <input type="number" min={10} value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <BahrainMapPicker
            zones={store.zones}
            pin={{ x: coords.x, y: coords.y, label: name || 'Pin' }}
            onMapClick={setCoords}
            heightClass="h-[220px]"
          />
          <div className="pt-1 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Point</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 4. WAREHOUSES VIEW
 * ========================================================================= */
function formatWarehouseTimestamp(date: Date): string {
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

export function WarehousesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [selectedId, setSelectedId] = useState<string | null>(store.warehouses[0]?.id ?? null);
  const [showMap, setShowMap] = useState(false);

  // Reference chip filters, sort, pagination & row action menu
  const [nameFilterOpen, setNameFilterOpen] = useState(false);
  const [nameFilter, setNameFilter] = useState('');
  const [addressFilterOpen, setAddressFilterOpen] = useState(false);
  const [addressFilter, setAddressFilter] = useState('');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseConfig | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [zone, setZone] = useState(store.zones[0]?.name ?? 'Isa Town Hub');
  const [address, setAddress] = useState('');
  const [manager, setManager] = useState('');
  const [phone, setPhone] = useState('');
  const [hours, setHours] = useState('06:00 – 00:00 (Daily)');
  const [capacity, setCapacity] = useState('2500');
  const [isPrimaryHub, setIsPrimaryHub] = useState(false);
  const [coords, setCoords] = useState({ x: 445, y: 365 });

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
    saveOperationSetupStore(next);
  };

  const filteredWarehouses = useMemo(() => {
    const nq = nameFilter.trim().toLowerCase();
    const aq = addressFilter.trim().toLowerCase();
    const list = store.warehouses.filter((wh) => {
      if (nq && !`${wh.name} ${wh.code}`.toLowerCase().includes(nq)) return false;
      if (aq && !`${wh.address} ${wh.zone}`.toLowerCase().includes(aq)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      const ca = a.createdAt ?? '2025/05/03 11:20:17 PM';
      const cb = b.createdAt ?? '2025/05/03 11:20:17 PM';
      return sortDir === 'desc' ? cb.localeCompare(ca) : ca.localeCompare(cb);
    });
  }, [store.warehouses, nameFilter, addressFilter, sortDir]);

  const pagedWarehouses = useMemo(
    () => filteredWarehouses.slice((page - 1) * pageSize, page * pageSize),
    [filteredWarehouses, page, pageSize],
  );

  const openEdit = (wh: WarehouseConfig | null) => {
    setEditing(wh);
    setName(wh?.name ?? '');
    setCode(wh?.code ?? `HUB-${String(store.warehouses.length + 1).padStart(2, '0')}`);
    setZone(wh?.zone ?? store.zones[0]?.name ?? 'Isa Town Hub');
    setAddress(wh?.address ?? '');
    setManager(wh?.manager ?? '');
    setPhone(wh?.phone ?? '+973 1768 9000');
    setHours(wh?.hours ?? '06:00 – 00:00 (Daily)');
    setCapacity(String(wh?.capacityParcels ?? 2500));
    setIsPrimaryHub(wh?.isPrimaryHub ?? false);
    setCoords(wh?.coords ?? { x: 445, y: 365 });
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: WarehouseConfig = {
      id: editing?.id ?? `wh-${Date.now()}`,
      name: name.trim(),
      code: (code.trim() || 'HUB').toUpperCase(),
      zone,
      address: address.trim() || `${zone}, Bahrain`,
      manager: manager.trim() || 'Shift Supervisor',
      phone: phone.trim(),
      hours: hours.trim(),
      capacityParcels: Math.max(100, Number(capacity) || 1000),
      coords,
      isPrimaryHub,
      active: editing?.active ?? true,
      createdAt: editing?.createdAt ?? formatWarehouseTimestamp(new Date()),
    };
    let nextList = editing
      ? store.warehouses.map((w) => (w.id === editing.id ? rec : w))
      : [rec, ...store.warehouses];
    if (isPrimaryHub) {
      nextList = nextList.map((w) => ({ ...w, isPrimaryHub: w.id === rec.id }));
    }
    commit({ ...store, warehouses: nextList });
    setSelectedId(rec.id);
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Warehouse updated' : 'Warehouse created' });
  };

  const handleSetPrimary = (wh: WarehouseConfig) => {
    commit({
      ...store,
      warehouses: store.warehouses.map((w) => ({ ...w, isPrimaryHub: w.id === wh.id })),
    });
    setOpenMenuId(null);
    pushToast({ type: 'success', title: `${wh.name} set as primary hub` });
  };

  const handleDeleteWarehouse = (wh: WarehouseConfig) => {
    setOpenMenuId(null);
    if (wh.isPrimaryHub) {
      pushToast({ type: 'warning', title: 'Cannot delete primary sorting hub' });
      return;
    }
    commit({ ...store, warehouses: store.warehouses.filter((x) => x.id !== wh.id) });
    pushToast({ type: 'info', title: `${wh.name} removed` });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'المستودعات ومراكز الفرز' : 'Warehouses'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Warehouses']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Managing sorting hubs & cross-docks', 'Setting the default warehouse']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            title={showMap ? 'Hide map preview' : 'Toggle hubs map preview'}
            aria-label={showMap ? 'Hide map preview' : 'Toggle hubs map preview'}
            className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
              showMap
                ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                : 'bg-white border-[#dce3ef] text-[#52658a] hover:text-[#001036] hover:bg-[#f1f5fc]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </button>
        }
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      {showMap && (
        <BahrainMapPicker
          zones={store.zones}
          markers={store.warehouses.map((wh) => ({
            id: wh.id,
            label: wh.name,
            x: wh.coords.x,
            y: wh.coords.y,
            badge: wh.isPrimaryHub ? 'HUB' : 'WH',
            color: '#001036',
            active: wh.active,
            highlight: wh.isPrimaryHub || wh.id === selectedId,
          }))}
          onSelectMarker={(id) => setSelectedId(id)}
          heightClass="h-[300px]"
          ariaLabel="Warehouses and sorting hubs map"
        />
      )}

      {/* Main White Table Card — matching reference layout */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
        {/* Filter Chips Toolbar (+ Name, + Address) */}
        <div className="px-5 py-3.5 border-b border-[#eef2f9] flex flex-wrap items-center gap-2">
          {nameFilterOpen || nameFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">Name:</span>
              <input
                type="text"
                autoFocus={nameFilterOpen && !nameFilter}
                value={nameFilter}
                onChange={(e) => {
                  setNameFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter..."
                className="w-28 bg-transparent text-xs text-[#001036] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setNameFilter('');
                  setNameFilterOpen(false);
                  setPage(1);
                }}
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

          {addressFilterOpen || addressFilter ? (
            <div className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-[#001036]/30 bg-[#f8fafd]">
              <span className="text-[11px] font-semibold text-[#52658a]">Address:</span>
              <input
                type="text"
                autoFocus={addressFilterOpen && !addressFilter}
                value={addressFilter}
                onChange={(e) => {
                  setAddressFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter..."
                className="w-28 bg-transparent text-xs text-[#001036] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setAddressFilter('');
                  setAddressFilterOpen(false);
                  setPage(1);
                }}
                aria-label="Clear address filter"
                className="text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddressFilterOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed border-[#cbd5e1] hover:border-[#001036]/50 bg-white text-xs font-medium text-[#334155] cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#647494]" />
              {isAr ? 'العنوان' : 'Address'}
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647494]">
                <th className="px-5 py-3.5 text-start">{isAr ? 'الاسم' : 'NAME'}</th>
                <th className="px-5 py-3.5 text-start">{isAr ? 'العنوان' : 'ADDRESS'}</th>
                <th className="px-5 py-3.5 text-start">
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
              {pagedWarehouses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-xs text-[#647494]">
                    {isAr ? 'لا توجد بيانات متاحة في الجدول' : 'No warehouses match your filters.'}
                  </td>
                </tr>
              ) : (
                pagedWarehouses.map((wh) => {
                  const ts = wh.createdAt ?? '2025/05/03 11:20:17 PM';
                  const [datePart, ...timeParts] = ts.split(' ');
                  const timePart = timeParts.join(' ');
                  const isOpen = openMenuId === wh.id;
                  return (
                    <tr
                      key={wh.id}
                      onClick={() => setSelectedId(wh.id)}
                      className={`transition-colors ${
                        selectedId === wh.id && showMap ? 'bg-[#f1f6ff]' : 'hover:bg-[#f8fafd]'
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#001036]">{wh.name}</span>
                          {wh.isPrimaryHub && (
                            <span className="px-1.5 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[9.5px] font-bold">
                              PRIMARY
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[#334155]">{wh.address}</td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="block text-xs font-semibold text-[#0066ff] tabular-nums">
                          {datePart}
                        </span>
                        <span className="block text-[11px] text-[#647494] tabular-nums mt-0.5">
                          {timePart}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-end relative" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === wh.id ? null : wh.id))}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                          >
                            <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" />
                            {isAr ? 'إجراءات' : 'Actions'}
                          </button>
                          {isOpen && (
                            <div className="absolute end-5 mt-1 w-44 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(wh)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedId(wh.id);
                                  setShowMap(true);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <MapPin className="w-3.5 h-3.5 text-[#52658a]" />
                                {isAr ? 'عرض على الخريطة' : 'View on Map'}
                              </button>
                              {!wh.isPrimaryHub && (
                                <button
                                  type="button"
                                  onClick={() => handleSetPrimary(wh)}
                                  className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                >
                                  <Star className="w-3.5 h-3.5 text-[#52658a]" />
                                  {isAr ? 'تعيين كأساسي' : 'Set as Primary'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteWarehouse(wh)}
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
          total={filteredWarehouses.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Warehouse — ${editing.name}` : 'Create Warehouse / Hub'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Warehouse name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hub code</span>
              <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone</span>
              <select value={zone} onChange={(e) => setZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {store.zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Manager</span>
              <input type="text" value={manager} onChange={(e) => setManager(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Capacity (parcels)</span>
              <input type="number" min={100} value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hours</span>
              <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#001036] pt-4 cursor-pointer">
              <input type="checkbox" checked={isPrimaryHub} onChange={(e) => setIsPrimaryHub(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Set as Primary Sorting Hub
            </label>
          </div>
          <BahrainMapPicker
            zones={store.zones}
            pin={{ x: coords.x, y: coords.y, label: name || 'Hub' }}
            onMapClick={setCoords}
            heightClass="h-[220px]"
          />
          <div className="pt-1 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Warehouse</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
