import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  Copy,
  Edit2,
  ExternalLink,
  Globe,
  History,
  Mail,
  MapPin,
  MessageSquare,
  Monitor,
  MoreVertical,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  TabletSmartphone,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  INTEGRATION_CATEGORY_META,
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type GatewayAccount,
  type IntegrationCategoryId,
  type IntegrationConnector,
  type MapPlatformId,
} from '../../../data/platformSettingsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface IntegrationCategoryViewProps {
  category: IntegrationCategoryId;
  language: AppLanguage;
  onBackHome: () => void;
}

interface GatewayProviderOption {
  id: string;
  name: string;
  brandColor: string;
  badgeText: string;
}

const LEARN_LINKS_BY_CATEGORY: Partial<Record<IntegrationCategoryId, string[]>> = {
  pos: ['Integrating Shopify with Mandoob', 'How to integrate Mandoob with Foodhub'],
  maps: ['Choosing map providers per platform', 'Optimizing Bahrain geocoding & ETA'],
  email: ['Gmail Integration', 'Setting up custom SMTP relays'],
  messaging: ['Twilio SMS & OTP configuration', 'WhatsApp Business notifications'],
  payment: ['Enabling BenefitPay for Bahrain', 'Configuring Stripe & Tap webhooks'],
  voip: ['Browser VoIP setup for dispatchers'],
  masking: ['Configuring Twilio call masking pools'],
  crm: ['Syncing B2B merchants with your CRM'],
  support: ['Embedding Intercom or Zendesk support'],
};

const MAP_PLATFORMS: {
  id: MapPlatformId;
  label: string;
  labelAr: string;
  icon: typeof MapPin;
}[] = [
  { id: 'geocode', label: 'Geocode', labelAr: 'الترميز الجغرافي', icon: MapPin },
  { id: 'android', label: 'Android', labelAr: 'أندرويد', icon: Smartphone },
  { id: 'ios', label: 'iOS', labelAr: 'iOS', icon: TabletSmartphone },
  { id: 'dispatcher', label: 'Dispatcher', labelAr: 'الموزع', icon: Monitor },
  { id: 'web', label: 'Web App', labelAr: 'تطبيق الويب', icon: Globe },
];

const EMAIL_PROVIDER_OPTIONS: GatewayProviderOption[] = [
  { id: 'gmail', name: 'Gmail', brandColor: '#dc2626', badgeText: 'M' },
  { id: 'smtp', name: 'Custom SMTP', brandColor: '#475569', badgeText: 'SM' },
  { id: 'sendgrid', name: 'SendGrid', brandColor: '#0284c7', badgeText: 'SG' },
  { id: 'mailgun', name: 'Mailgun', brandColor: '#e11d48', badgeText: 'MG' },
  { id: 'ses', name: 'Amazon SES', brandColor: '#d97706', badgeText: 'SE' },
];

// Full 34-provider SMS & WhatsApp catalog matching Onro Messaging Gateway -> Add SMS Provider
const SMS_PROVIDER_OPTIONS: GatewayProviderOption[] = [
  { id: 'whatsapp', name: 'Whatsapp', brandColor: '#22c55e', badgeText: 'WA' },
  { id: 'twilio', name: 'Twilio', brandColor: '#ef4444', badgeText: 'TW' },
  { id: 'smshubs', name: 'SMSHubs', brandColor: '#84cc16', badgeText: 'SH' },
  { id: 'e-bulksms', name: 'e-bulksms', brandColor: '#65a30d', badgeText: 'EB' },
  { id: 'advantasms', name: 'AdvantaSMS', brandColor: '#0284c7', badgeText: 'AS' },
  { id: 'smso', name: 'SMSO', brandColor: '#4f46e5', badgeText: 'SO' },
  { id: 'sparrow-sms', name: 'Sparrow SMS', brandColor: '#f97316', badgeText: 'SS' },
  { id: 'infobip', name: 'infobip', brandColor: '#ea580c', badgeText: 'ib' },
  { id: 'jormall', name: 'JorMall', brandColor: '#2563eb', badgeText: 'JM' },
  { id: 'mandoob-sms', name: 'Mandoob SMS', brandColor: '#001036', badgeText: 'MS' },
  { id: 'jpesa', name: 'JPesa', brandColor: '#1d4ed8', badgeText: 'JP' },
  { id: 'msg91', name: 'MSG91', brandColor: '#1e40af', badgeText: '91' },
  { id: 'veevo-tech', name: 'Veevo Tech', brandColor: '#0ea5e9', badgeText: 'VT' },
  { id: 'l-sim', name: 'L sim', brandColor: '#eab308', badgeText: 'LS' },
  { id: 'send-pulse', name: 'Send Pulse', brandColor: '#0d9488', badgeText: 'SP' },
  { id: 'smsala', name: 'SMSALA', brandColor: '#ec4899', badgeText: 'SA' },
  { id: 'sms-gateway', name: 'SMS Gateway', brandColor: '#f59e0b', badgeText: 'SG' },
  { id: 'our-sms', name: 'Our sms', brandColor: '#0f766e', badgeText: 'OS' },
  { id: 'dexatel', name: 'Dexatel', brandColor: '#2563eb', badgeText: 'DX' },
  { id: '8x8', name: '8×8', brandColor: '#dc2626', badgeText: '8×8' },
  { id: 'm360', name: 'm360', brandColor: '#0284c7', badgeText: 'm3' },
  { id: 'text-marketer', name: 'Text marketer', brandColor: '#eab308', badgeText: 'TM' },
  { id: 'best-sms-bulk', name: 'Best SMS Bulk', brandColor: '#f97316', badgeText: 'BS' },
  { id: 'bulk-it', name: 'Bulk It', brandColor: '#111827', badgeText: 'B' },
  { id: 'waapi', name: 'WaAPI', brandColor: '#16a34a', badgeText: 'WP' },
  { id: 'telnyx', name: 'Telnyx', brandColor: '#059669', badgeText: 'TX' },
  { id: 'etisalcom', name: 'Etisalcom', brandColor: '#dc2626', badgeText: 'ET' },
  { id: 'signalwire', name: 'SignalWire', brandColor: '#4f46e5', badgeText: 'SW' },
  { id: 'mandoob-whatsapp', name: 'Mandoob WhatsApp', brandColor: '#0284c7', badgeText: 'MW' },
  { id: 'datasoft', name: 'DataSoft', brandColor: '#ea580c', badgeText: 'DS' },
  { id: 'smsglobal', name: 'SMSGlobal', brandColor: '#14b8a6', badgeText: 'SG' },
  { id: 'maxab', name: 'MaxAB', brandColor: '#2563eb', badgeText: 'MX' },
  { id: 'ringcentral', name: 'RingCentral', brandColor: '#f97316', badgeText: 'RC' },
  { id: 'ileti-merkezi', name: 'İleti Merkezi', brandColor: '#a21caf', badgeText: 'IM' },
];

const PROVIDER_BADGE_STYLE: Record<string, string> = {
  gmail: 'bg-red-50 text-red-700 border-red-200',
  smtp: 'bg-slate-100 text-slate-700 border-slate-200',
  sendgrid: 'bg-sky-50 text-sky-700 border-sky-200',
  mailgun: 'bg-rose-50 text-rose-700 border-rose-200',
  ses: 'bg-amber-50 text-amber-800 border-amber-200',
  twilio: 'bg-red-50 text-red-700 border-red-200',
  whatsapp: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'mandoob-whatsapp': 'bg-sky-50 text-sky-700 border-sky-200',
  'mandoob-sms': 'bg-[#001036]/10 text-[#001036] border-[#001036]/20',
  etisalcom: 'bg-red-50 text-red-700 border-red-200',
  infobip: 'bg-orange-50 text-orange-700 border-orange-200',
  telnyx: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  '8x8': 'bg-red-50 text-red-700 border-red-200',
  ringcentral: 'bg-orange-50 text-orange-700 border-orange-200',
};

function formatNowTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hrs24 = now.getHours();
  const ampm = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = String(hrs24 % 12 || 12).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} ${hrs12}:${mins} ${ampm}`;
}

export function IntegrationCategoryView({
  category,
  language,
  onBackHome,
}: IntegrationCategoryViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const meta = INTEGRATION_CATEGORY_META[category];

  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [search, setSearch] = useState('');
  const [activeMapPlatform, setActiveMapPlatform] = useState<MapPlatformId>('geocode');
  const [logsOpen, setLogsOpen] = useState(false);

  // Gateway sub-view ('list' table vs 'add' full provider picker grid)
  const [gatewayViewMode, setGatewayViewMode] = useState<'list' | 'add'>('list');

  // Tile connector config modal
  const [editing, setEditing] = useState<IntegrationConnector | null>(null);
  const [draftEnv, setDraftEnv] = useState<'Sandbox' | 'Production'>('Sandbox');
  const [draftEndpoint, setDraftEndpoint] = useState('');
  const [draftConnected, setDraftConnected] = useState(false);

  // Email / Messaging gateway modal
  const [gwModalOpen, setGwModalOpen] = useState(false);
  const [editingGw, setEditingGw] = useState<GatewayAccount | null>(null);
  const [gwName, setGwName] = useState('');
  const [gwProvider, setGwProvider] = useState('gmail');
  const [gwSender, setGwSender] = useState('');
  const [gwEnv, setGwEnv] = useState<'Sandbox' | 'Production'>('Production');
  const [gwDefault, setGwDefault] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setGatewayViewMode('list');
    setSearch('');
    setOpenMenuId(null);
  }, [category]);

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

  const categoryItems = useMemo(
    () => store.integrations.filter((item) => item.category === category),
    [store.integrations, category],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categoryItems;
    return categoryItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [categoryItems, search]);

  const providerCatalog = useMemo(() => {
    if (category === 'email') return EMAIL_PROVIDER_OPTIONS;
    if (category === 'messaging') return SMS_PROVIDER_OPTIONS;
    return [];
  }, [category]);

  const categoryLogs = useMemo(
    () => store.integrationLogs.filter((log) => log.category === category),
    [store.integrationLogs, category],
  );

  const gatewayRows = useMemo(() => {
    if (category !== 'email' && category !== 'messaging') return [];
    return store.gatewayAccounts.filter((g) => g.category === category);
  }, [store.gatewayAccounts, category]);

  const commitStore = (updater: (prev: typeof store) => typeof store) => {
    setStore((prev) => {
      const next = updater(prev);
      savePlatformSettingsStore(next);
      return next;
    });
  };

  const openConfigure = (item: IntegrationConnector) => {
    setEditing(item);
    setDraftEnv(item.environment);
    setDraftEndpoint(item.endpointOrAccount);
    setDraftConnected(item.connected);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ts = formatNowTimestamp();
    commitStore((prev) => ({
      ...prev,
      integrations: prev.integrations.map((item) =>
        item.id === editing.id
          ? {
              ...item,
              environment: draftEnv,
              endpointOrAccount: draftEndpoint.trim(),
              connected: draftConnected,
              lastSyncedAt: draftConnected ? ts : 'Never',
            }
          : item,
      ),
      integrationLogs: [
        {
          id: `ilog-${Date.now()}`,
          category: editing.category,
          connector: editing.name,
          event: draftConnected ? 'connector.connected' : 'connector.updated',
          status: 'Success',
          timestamp: ts,
          detail: draftConnected
            ? `Saved in ${draftEnv} mode${draftEndpoint.trim() ? ` (${draftEndpoint.trim()})` : ''}.`
            : 'Saved as disconnected.',
        },
        ...prev.integrationLogs,
      ],
    }));
    pushToast({
      type: 'success',
      title: `${editing.name} updated`,
      description: draftConnected
        ? `Connected in ${draftEnv} mode.`
        : 'Connector saved as disconnected.',
    });
    setEditing(null);
  };

  const handleAssignMapProvider = (providerId: string, providerName: string) => {
    commitStore((prev) => ({
      ...prev,
      mapPlatformAssignments: {
        ...prev.mapPlatformAssignments,
        [activeMapPlatform]: providerId,
      },
      integrations: prev.integrations.map((item) =>
        item.id === providerId
          ? { ...item, connected: true, lastSyncedAt: 'Active' }
          : item,
      ),
    }));
    const plat = MAP_PLATFORMS.find((p) => p.id === activeMapPlatform);
    pushToast({
      type: 'success',
      title: `${providerName} set as active`,
      description: `Assigned to ${plat?.label ?? activeMapPlatform} map service.`,
    });
  };

  const openGatewayModal = (gw: GatewayAccount | null, presetProvider?: GatewayProviderOption) => {
    const defaultProvider = presetProvider?.id ?? (category === 'email' ? 'gmail' : 'twilio');
    setEditingGw(gw);
    setGwName(gw?.name ?? (presetProvider ? `${presetProvider.name} Gateway` : ''));
    setGwProvider(gw?.provider ?? defaultProvider);
    setGwSender(gw?.senderOrFrom ?? '');
    setGwEnv(gw?.environment ?? 'Production');
    setGwDefault(gw?.isDefault ?? gatewayRows.length === 0);
    setGwModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSaveGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (category !== 'email' && category !== 'messaging') return;
    if (!gwName.trim() || !gwSender.trim()) return;
    const ts = formatNowTimestamp();

    commitStore((prev) => {
      const nextId = editingGw?.id ?? `gw-${Date.now()}`;
      const rec: GatewayAccount = {
        id: nextId,
        category,
        name: gwName.trim(),
        maskedLabel: '*****************',
        provider: gwProvider,
        isDefault: gwDefault,
        senderOrFrom: gwSender.trim(),
        environment: gwEnv,
        lastUsedAt: ts,
        active: true,
      };
      const updatedList = editingGw
        ? prev.gatewayAccounts.map((g) => (g.id === editingGw.id ? rec : g))
        : [rec, ...prev.gatewayAccounts];

      const normalized = gwDefault
        ? updatedList.map((g) =>
            g.category === category ? { ...g, isDefault: g.id === nextId } : g,
          )
        : updatedList;

      return {
        ...prev,
        gatewayAccounts: normalized,
        integrationLogs: [
          {
            id: `ilog-${Date.now()}`,
            category,
            connector: gwProvider,
            event: editingGw ? 'gateway.updated' : 'gateway.added',
            status: 'Success',
            timestamp: ts,
            detail: `${gwName.trim()} (${gwEnv}) saved for ${gwSender.trim()}.`,
          },
          ...prev.integrationLogs,
        ],
      };
    });

    pushToast({
      type: 'success',
      title: editingGw ? 'Gateway updated' : 'Gateway added',
    });
    setGwModalOpen(false);
    setGatewayViewMode('list');
  };

  const handleSetDefaultGateway = (gw: GatewayAccount) => {
    commitStore((prev) => ({
      ...prev,
      gatewayAccounts: prev.gatewayAccounts.map((g) =>
        g.category === gw.category ? { ...g, isDefault: g.id === gw.id } : g,
      ),
    }));
    setOpenMenuId(null);
    pushToast({ type: 'success', title: `${gw.provider} set as default` });
  };

  const handleTestGateway = (gw: GatewayAccount) => {
    const ts = formatNowTimestamp();
    commitStore((prev) => ({
      ...prev,
      gatewayAccounts: prev.gatewayAccounts.map((g) =>
        g.id === gw.id ? { ...g, lastUsedAt: ts } : g,
      ),
      integrationLogs: [
        {
          id: `ilog-${Date.now()}`,
          category: gw.category,
          connector: gw.provider,
          event: gw.category === 'email' ? 'email.test' : 'sms.test',
          status: 'Success',
          timestamp: ts,
          detail: `Test dispatch queued via ${gw.name} (${gw.senderOrFrom}).`,
        },
        ...prev.integrationLogs,
      ],
    }));
    setOpenMenuId(null);
    pushToast({
      type: 'success',
      title: `Test message sent via ${gw.provider}`,
      description: `${gw.environment} check completed.`,
    });
  };

  const handleDeleteGateway = (gw: GatewayAccount) => {
    commitStore((prev) => ({
      ...prev,
      gatewayAccounts: prev.gatewayAccounts.filter((g) => g.id !== gw.id),
    }));
    setOpenMenuId(null);
    pushToast({ type: 'info', title: `${gw.name} removed` });
  };

  const isGatewayTable = category === 'email' || category === 'messaging';
  const showLogsButton = category === 'pos' || category === 'email' || category === 'messaging';
  const selectedProviderMeta = providerCatalog.find((p) => p.id === gwProvider);

  return (
    <div className="max-w-[1320px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? meta.titleAr : meta.title}
        breadcrumb={['Home', 'Settings', 'Integration', isAr ? meta.titleAr : meta.title]}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={LEARN_LINKS_BY_CATEGORY[category]}
        onLearnClick={(topic) =>
          pushToast({
            type: 'info',
            title: topic,
            description: 'Guide summary opened in workspace documentation.',
          })
        }
        extraActions={
          showLogsButton ? (
            <button
              type="button"
              onClick={() => setLogsOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer whitespace-nowrap"
            >
              <History className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
              {isAr ? 'السجلات' : 'Logs'}
            </button>
          ) : undefined
        }
        primaryAction={
          isGatewayTable
            ? {
                label: isAr ? 'إضافة' : 'Add',
                onClick: () => setGatewayViewMode('add'),
              }
            : undefined
        }
      />

      {/* 1. ACCOUNTING EMPTY STATE (Onro faithful) */}
      {category === 'accounting' && (
        <div className="rounded-xl bg-white border border-[#dce3ef] py-24 px-6 text-center">
          <p className="text-sm font-medium text-[#52658a]">
            {isAr
              ? 'سيتم إضافة تكاملات المحاسبة قريباً.'
              : 'Accounting integrations will be added soon.'}
          </p>
        </div>
      )}

      {/* 2. MAP SERVICES (5 platform selector cards + 3 provider tiles) */}
      {category === 'maps' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {MAP_PLATFORMS.map((plat) => {
              const Icon = plat.icon;
              const isSelected = activeMapPlatform === plat.id;
              const assignedId = store.mapPlatformAssignments[plat.id];
              const assignedName =
                categoryItems.find((i) => i.id === assignedId)?.name ?? 'Google';
              return (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => setActiveMapPlatform(plat.id)}
                  className={`rounded-xl border px-4 py-4 flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#001036] border-[#001036] text-white shadow-sm'
                      : 'bg-white border-[#dce3ef] text-[#001036] hover:border-[#001036]/40'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${isSelected ? 'text-[#7bfa00]' : 'text-[#52658a]'}`}
                  />
                  <span className="text-xs font-semibold">
                    {isAr ? plat.labelAr : plat.label}
                  </span>
                  <span
                    className={`text-[10.5px] truncate max-w-full ${
                      isSelected ? 'text-white/75' : 'text-[#647494]'
                    }`}
                  >
                    {assignedName}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryItems.map((item) => {
              const isActive = store.mapPlatformAssignments[activeMapPlatform] === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl bg-white border p-4 flex items-center justify-between gap-3 transition-colors ${
                    isActive
                      ? 'border-[#001036] shadow-[0_6px_20px_-14px_rgba(0,16,54,0.22)]'
                      : 'border-[#dce3ef] hover:border-[#b7c4dc]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleAssignMapProvider(item.id, item.name)}
                    className="flex items-center gap-3 min-w-0 text-start flex-1 cursor-pointer"
                  >
                    <span
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: item.brandColor ?? '#001036' }}
                    >
                      {item.badgeText ?? item.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#001036] truncate">
                        {item.name}
                      </p>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 mt-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          {isAr ? 'نشط' : 'Active'}
                        </span>
                      ) : (
                        <span className="text-[10.5px] text-[#647494] mt-0.5 block">
                          {isAr ? 'انقر للتفعيل' : 'Click to activate'}
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => openConfigure(item)}
                    aria-label={`Configure ${item.name}`}
                    className="w-8 h-8 rounded-lg border border-[#dce3ef] inline-flex items-center justify-center text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer shrink-0"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3A. EMAIL & MESSAGING GATEWAY — ADD PROVIDER FULL GRID (Onro < Add SMS Provider screen) */}
      {isGatewayTable && gatewayViewMode === 'add' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setGatewayViewMode('list')}
              aria-label="Back to gateways list"
              className="w-8 h-8 rounded-lg bg-[#e8edf5] hover:bg-[#dce3ef] text-[#001036] inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <h2 className="app-display text-sm font-bold text-[#001036]">
              {category === 'messaging'
                ? isAr
                  ? 'إضافة مزود رسائل SMS'
                  : 'Add SMS Provider'
                : isAr
                ? 'إضافة مزود بريد إلكتروني'
                : 'Add Email Provider'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {providerCatalog.map((provider) => {
              const isConfigured = gatewayRows.some(
                (g) => g.provider.toLowerCase() === provider.id.toLowerCase(),
              );
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => openGatewayModal(null, provider)}
                  className={`rounded-xl bg-white border px-4 py-3.5 flex items-center gap-3 text-start transition-colors cursor-pointer group ${
                    isConfigured
                      ? 'border-[#001036]/35 shadow-[0_4px_14px_-10px_rgba(0,16,54,0.2)]'
                      : 'border-[#dce3ef] hover:border-[#001036]/40 hover:bg-[#fbfdff]'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{ backgroundColor: provider.brandColor }}
                  >
                    {provider.badgeText}
                  </span>
                  <span className="text-xs font-semibold text-[#001036] truncate flex items-center gap-1.5 min-w-0">
                    <span className="truncate">{provider.name}</span>
                    <ExternalLink className="w-3 h-3 text-[#647494] opacity-70 group-hover:text-[#001036] shrink-0" />
                  </span>
                  {isConfigured && (
                    <span
                      title="Configured"
                      className="ms-auto w-2 h-2 rounded-full bg-emerald-500 shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3B. EMAIL & MESSAGING GATEWAY — ACTIVE ACCOUNTS TABLE (Onro faithful) */}
      {isGatewayTable && gatewayViewMode === 'list' && (
        <div className="space-y-3">
          <div className="rounded-xl bg-white border border-[#dce3ef] overflow-visible">
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                    <th className="px-5 py-3.5 text-start">{isAr ? 'الاسم' : 'NAME'}</th>
                    <th className="px-5 py-3.5 text-start">{isAr ? 'المزود' : 'PROVIDER'}</th>
                    <th className="px-5 py-3.5 text-start">{isAr ? 'الافتراضي' : 'IS DEFAULT'}</th>
                    <th className="px-5 py-3.5 text-end">{isAr ? 'الإجراءات' : 'ACTIONS'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef2f9]">
                  {gatewayRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-xs text-[#647494]">
                        {isAr
                          ? 'لا توجد بوابات مضافة بعد. اضغط إضافة لاستعراض جميع المزودين.'
                          : `No gateways added yet. Click + Add to browse all ${providerCatalog.length} providers.`}
                      </td>
                    </tr>
                  ) : (
                    gatewayRows.map((gw) => {
                      const pillClass =
                        PROVIDER_BADGE_STYLE[gw.provider.toLowerCase()] ??
                        'bg-[#eef3fb] text-[#001036] border-[#dce3ef]';
                      const isMenuOpen = openMenuId === gw.id;
                      return (
                        <tr key={gw.id} className="hover:bg-[#f8fafd]">
                          <td className="px-5 py-3.5">
                            <span className="font-mono text-xs text-[#001036] tracking-wider">
                              {gw.maskedLabel}
                            </span>
                            <span className="block text-[11px] text-[#647494] mt-0.5">
                              {gw.name} · {gw.senderOrFrom}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${pillClass}`}
                            >
                              {category === 'email' ? (
                                <Mail className="w-3 h-3" />
                              ) : (
                                <MessageSquare className="w-3 h-3" />
                              )}
                              {gw.provider}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            {gw.isDefault ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                                {isAr ? 'افتراضي' : 'Default'}
                              </span>
                            ) : (
                              <span className="text-[#8997b3]">—</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-end relative">
                            <div
                              className="inline-block"
                              ref={isMenuOpen ? menuRef : undefined}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((cur) => (cur === gw.id ? null : gw.id))
                                }
                                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-medium text-[#001036] cursor-pointer"
                              >
                                {isAr ? 'إجراءات' : 'Actions'}
                                <MoreVertical className="w-3.5 h-3.5 text-[#52658a]" />
                              </button>
                              {isMenuOpen && (
                                <div className="absolute end-5 mt-1 w-44 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                                  <button
                                    type="button"
                                    onClick={() => openGatewayModal(gw)}
                                    className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                    {isAr ? 'تعديل' : 'Edit'}
                                  </button>
                                  {!gw.isDefault && (
                                    <button
                                      type="button"
                                      onClick={() => handleSetDefaultGateway(gw)}
                                      className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                    >
                                      <Star className="w-3.5 h-3.5 text-[#52658a]" />
                                      {isAr ? 'تعيين كافتراضي' : 'Set Default'}
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleTestGateway(gw)}
                                    className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Play className="w-3.5 h-3.5 text-[#52658a]" />
                                    {isAr ? 'اختبار الإرسال' : 'Test'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteGateway(gw)}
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
          </div>

          <button
            type="button"
            onClick={() => setGatewayViewMode('add')}
            className="text-xs font-semibold text-[#001036] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {category === 'messaging'
              ? isAr
                ? 'استعراض جميع مزودي الرسائل (34)'
                : 'Add SMS Provider — browse all 34 providers'
              : isAr
              ? 'استعراض مزودي البريد الإلكتروني'
              : 'Add Email Provider — browse all providers'}
          </button>
        </div>
      )}

      {/* 4. COMPACT HORIZONTAL PROVIDER TILE GRIDS (POS, Payment, VoIP, Masking, CRM, Support) */}
      {category !== 'accounting' && category !== 'maps' && !isGatewayTable && (
        <div className="space-y-4">
          {categoryItems.length > 8 && (
            <div className="flex items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isAr ? 'بحث في المزودين...' : 'Search providers...'}
                  className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
                />
              </div>
              <span className="text-xs text-[#647494] tabular-nums whitespace-nowrap">
                {categoryItems.filter((i) => i.connected).length} / {categoryItems.length}{' '}
                {isAr ? 'نشط' : 'active'}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredItems.map((item) => {
              const isPos = category === 'pos';
              return isPos ? (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openConfigure(item)}
                  className={`rounded-xl bg-white border px-4 py-3.5 flex items-center gap-3 text-start transition-colors cursor-pointer ${
                    item.connected
                      ? 'border-[#001036]/35 shadow-[0_4px_14px_-10px_rgba(0,16,54,0.2)]'
                      : 'border-[#dce3ef] hover:border-[#001036]/40'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{ backgroundColor: item.brandColor ?? '#001036' }}
                  >
                    {item.badgeText ?? item.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-[#001036] truncate flex-1">
                    {item.name}
                  </span>
                  {item.connected && (
                    <span
                      title="Connected"
                      className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
                    />
                  )}
                </button>
              ) : (
                <div
                  key={item.id}
                  className={`rounded-xl bg-white border px-4 py-3.5 flex items-center justify-between gap-2.5 transition-colors ${
                    item.connected
                      ? 'border-[#001036]/35 shadow-[0_4px_14px_-10px_rgba(0,16,54,0.2)]'
                      : 'border-[#dce3ef] hover:border-[#b7c4dc]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openConfigure(item)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                  >
                    <span
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                      style={{ backgroundColor: item.brandColor ?? '#001036' }}
                    >
                      {item.badgeText ?? item.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#001036] truncate">
                        {item.name}
                      </p>
                      {item.connected && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          {isAr ? 'نشط' : 'Active'}
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => openConfigure(item)}
                    aria-label={`Edit ${item.name}`}
                    className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer shrink-0"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Server-side credential notice */}
      {category !== 'accounting' && (
        <div className="rounded-xl border border-[#dce3ef] bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#52658a]">
          <ShieldCheck className="w-4 h-4 text-[#001036] shrink-0 mt-0.5" />
          <p>
            {isAr
              ? 'يتم حفظ المفاتيح السرية وبيانات الاعتماد على الخادم بشكل آمن. تدير هذه الواجهة نقاط الربط وحالة التفعيل المحلية فقط.'
              : 'Provider credentials and signing keys are stored server-side in production. This console manages connector endpoints, defaults, and active states only.'}
          </p>
        </div>
      )}

      {/* Configure Tile Connector Modal */}
      <AppModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Configure ${editing.name}` : 'Configure connector'}
        description={editing?.description}
      >
        {editing && (
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3.5 py-2.5">
              <div>
                <p className="text-xs font-semibold text-[#001036]">
                  Connection status
                </p>
                <p className="text-[11px] text-[#647494]">
                  Enable routing events through {editing.name}.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftConnected}
                onClick={() => setDraftConnected((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                  draftConnected ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full transition-transform transform mt-0.5 ${
                    draftConnected
                      ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                      : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                  }`}
                />
              </button>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                Environment
              </span>
              <select
                value={draftEnv}
                onChange={(e) =>
                  setDraftEnv(e.target.value as 'Sandbox' | 'Production')
                }
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
              >
                <option value="Sandbox">Sandbox</option>
                <option value="Production">Production</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                Account / Store / Endpoint
              </span>
              <input
                type="text"
                value={draftEndpoint}
                onChange={(e) => setDraftEndpoint(e.target.value)}
                placeholder="e.g. store.mandoob.bh or Merchant ID"
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono"
              />
            </label>

            {editing.webhookPath && (
              <div>
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                  Webhook endpoint path
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`https://api.mandoob.bh${editing.webhookPath}`}
                    className="flex-1 h-9 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafc] text-xs font-mono text-[#475569]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(`https://api.mandoob.bh${editing.webhookPath}`)
                        .catch(() => {});
                      pushToast({ type: 'info', title: 'Webhook URL copied' });
                    }}
                    className="h-9 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[#001036] cursor-pointer"
                    aria-label="Copy webhook URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                Save Connector
              </button>
            </div>
          </form>
        )}
      </AppModal>

      {/* Add / Edit Email or Messaging Gateway Modal */}
      <AppModal
        open={gwModalOpen}
        onClose={() => setGwModalOpen(false)}
        title={
          editingGw
            ? `Edit ${editingGw.name}`
            : `Configure ${selectedProviderMeta?.name ?? gwProvider}`
        }
        description="Secrets are configured server-side; manage provider routing and defaults here."
      >
        <form onSubmit={handleSaveGateway} className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3.5 py-2.5">
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
              style={{ backgroundColor: selectedProviderMeta?.brandColor ?? '#001036' }}
            >
              {selectedProviderMeta?.badgeText ?? gwProvider.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#001036]">
                {selectedProviderMeta?.name ?? gwProvider}
              </p>
              <p className="text-[11px] text-[#647494] font-mono">{gwProvider}</p>
            </div>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">
              Account label *
            </span>
            <input
              type="text"
              required
              value={gwName}
              onChange={(e) => setGwName(e.target.value)}
              placeholder={
                category === 'email' ? 'e.g. Primary Gmail Relay' : 'e.g. Twilio GCC SMS'
              }
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">
              {category === 'email' ? 'Sender email *' : 'Sender ID / Number *'}
            </span>
            <input
              type="text"
              required
              value={gwSender}
              onChange={(e) => setGwSender(e.target.value)}
              placeholder={category === 'email' ? 'ops@mandoob.bh' : 'MANDOOB'}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">
              Environment
            </span>
            <select
              value={gwEnv}
              onChange={(e) =>
                setGwEnv(e.target.value as 'Sandbox' | 'Production')
              }
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
            >
              <option value="Production">Production</option>
              <option value="Sandbox">Sandbox</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] cursor-pointer">
            <input
              type="checkbox"
              checked={gwDefault}
              onChange={(e) => setGwDefault(e.target.checked)}
              className="w-4 h-4 accent-[#001036]"
            />
            Set as default {category === 'email' ? 'email' : 'messaging'} gateway
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGwModalOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {editingGw ? 'Save Changes' : 'Add Gateway'}
            </button>
          </div>
        </form>
      </AppModal>

      {/* Integration Logs Modal */}
      <AppModal
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        title={`${meta.title} — Integration Logs`}
        description="Recent webhook deliveries, dispatches, and sync checks."
        size="lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-wide text-[#52658a]">
                <th className="px-3 py-2.5 text-start">Time</th>
                <th className="px-3 py-2.5 text-start">Connector</th>
                <th className="px-3 py-2.5 text-start">Event</th>
                <th className="px-3 py-2.5 text-start">Status</th>
                <th className="px-3 py-2.5 text-start">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {categoryLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[#647494]">
                    No logs recorded for {meta.title} yet.
                  </td>
                </tr>
              ) : (
                categoryLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#647494] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[#001036]">
                      {log.connector}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#475569]">
                      {log.event}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          log.status === 'Success'
                            ? 'text-emerald-700'
                            : log.status === 'Warning'
                            ? 'text-amber-700'
                            : 'text-red-700'
                        }`}
                      >
                        {log.status === 'Error' ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {log.status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[#52658a]">{log.detail}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AppModal>
    </div>
  );
}
