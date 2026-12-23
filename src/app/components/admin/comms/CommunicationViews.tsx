import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Edit2,
  History,
  MoreVertical,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import {
  WEBHOOK_EVENTS,
  loadCommsStore,
  saveCommsStore,
  type NotificationTemplate,
  type QuickChatMessage,
  type WebhookEndpoint,
} from '../../../data/commsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

const CHANNEL_DISPLAY: Record<'sms' | 'email' | 'push', string> = {
  sms: 'SMS',
  email: 'Email',
  push: 'Push notification',
};

/* =========================================================================
 * 1. SHARED AUTOMATION RULE TABLE VIEW (MESSAGING / EMAIL / PUSH)
 * ========================================================================= */
export function AutomationTemplatesView({
  channel,
  title,
  titleAr,
  language,
  onBackHome,
}: ViewProps & { channel: 'sms' | 'email' | 'push'; title: string; titleAr: string }) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [logsOpen, setLogsOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [label, setLabel] = useState('');
  const [recipient, setRecipient] = useState('Individual customer');
  const [section, setSection] = useState<'Orders' | 'Drivers' | 'Customers' | 'Invoices'>('Orders');
  const [trigger, setTrigger] = useState('Created');
  const [orderType, setOrderType] = useState('Ondemand');
  const [service, setService] = useState('All');
  const [vehicleType, setVehicleType] = useState('All');
  const [customerTags, setCustomerTags] = useState('All');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!openMenuId) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [openMenuId]);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.templates
      .filter((t) => t.channel === channel)
      .filter((t) => {
        if (!q) return true;
        return (
          t.label.toLowerCase().includes(q) ||
          t.recipient.toLowerCase().includes(q) ||
          (t.trigger ?? '').toLowerCase().includes(q) ||
          (t.section ?? '').toLowerCase().includes(q)
        );
      });
  }, [store.templates, channel, search]);

  const paged = list.slice((page - 1) * pageSize, page * pageSize);
  const channelLogs = store.logs.filter((l) => l.channel === channel);

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const openEdit = (tpl: NotificationTemplate | null) => {
    setEditing(tpl);
    setLabel(tpl?.label ?? '');
    setRecipient(tpl?.recipient ?? (channel === 'push' ? 'Driver' : 'Individual customer'));
    setSection(tpl?.section ?? 'Orders');
    setTrigger(tpl?.trigger ?? 'Created');
    setOrderType(tpl?.orderType ?? 'Ondemand');
    setService(tpl?.service ?? 'All');
    setVehicleType(tpl?.vehicleType ?? 'All');
    setCustomerTags(tpl?.customerTags ?? 'All');
    setSubject(tpl?.subject ?? '');
    setBody(tpl?.body ?? '');
    setSoundEnabled(Boolean(tpl?.soundEnabled ?? true));
    setEnabled(tpl?.enabled ?? true);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !body.trim()) return;
    const rec: NotificationTemplate = {
      id: editing?.id ?? `tpl-${channel}-${Date.now()}`,
      channel,
      eventKey: editing?.eventKey ?? `order.${trigger.toLowerCase().replace(/\s+/g, '_')}`,
      label: label.trim(),
      recipient,
      section,
      trigger: trigger.trim() || 'Created',
      orderType: orderType.trim() || '-',
      service: service.trim() || '-',
      vehicleType: vehicleType.trim() || '-',
      customerTags: customerTags.trim() || '-',
      subject: channel === 'sms' ? undefined : subject.trim(),
      body: body.trim(),
      soundEnabled: channel === 'push' ? soundEnabled : undefined,
      enabled,
    };
    commit({
      ...store,
      templates: editing
        ? store.templates.map((t) => (t.id === editing.id ? rec : t))
        : [rec, ...store.templates],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? `${rec.label} updated` : `${rec.label} created` });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? titleAr : title}
        breadcrumb={['Home', 'Settings', 'Communication', isAr ? titleAr : title]}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={[
          `How to configure ${CHANNEL_DISPLAY[channel]} automation rules`,
          'Available template variables',
        ]}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setLogsOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'السجلات' : 'Logs'}
          </button>
        }
        primaryAction={{
          label: isAr ? 'جديد' : 'New',
          onClick: () => openEdit(null),
        }}
      />

      {/* Search toolbar */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={isAr ? 'بحث بالاسم أو الحدث...' : 'Search name, recipient, or trigger...'}
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
          />
        </div>
      </div>

      {/* Onro Standardized Rule Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#52658a] whitespace-nowrap">
                <th className="px-4 py-3 text-start">NAME</th>
                <th className="px-3 py-3 text-start">RECIPIENT</th>
                <th className="px-3 py-3 text-start">CHANNEL</th>
                <th className="px-3 py-3 text-start">SECTION</th>
                <th className="px-3 py-3 text-start">TRIGGER</th>
                <th className="px-3 py-3 text-start">ORDER TYPE</th>
                <th className="px-3 py-3 text-start">SERVICE</th>
                <th className="px-3 py-3 text-start">VEHICLE TYPE</th>
                <th className="px-3 py-3 text-start">CUSTOMER TAGS</th>
                <th className="px-4 py-3 text-end">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-[#647494]">
                    {isAr ? 'لا توجد قواعد مطابقة.' : 'No automation rules match your search.'}
                  </td>
                </tr>
              ) : (
                paged.map((tpl) => {
                  const isOpen = openMenuId === tpl.id;
                  return (
                    <tr
                      key={tpl.id}
                      className={`hover:bg-[#f8fafd] ${!tpl.enabled ? 'opacity-60' : ''}`}
                    >
                      <td className="px-4 py-3 font-semibold text-[#001036] whitespace-nowrap">
                        {tpl.label}
                        {!tpl.enabled && (
                          <span className="ms-2 text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            Off
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-[#334155] whitespace-nowrap">{tpl.recipient}</td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">
                          {CHANNEL_DISPLAY[channel]}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[#475569] whitespace-nowrap">
                        {tpl.section ?? 'Orders'}
                      </td>
                      <td className="px-3 py-3 text-[#001036] font-medium whitespace-nowrap">
                        {tpl.trigger ?? tpl.eventKey}
                      </td>
                      <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">
                        {tpl.orderType ?? 'Ondemand'}
                      </td>
                      <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">
                        {tpl.service ?? 'All'}
                      </td>
                      <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">
                        {tpl.vehicleType ?? 'All'}
                      </td>
                      <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">
                        {tpl.customerTags ?? 'All'}
                      </td>
                      <td className="px-4 py-3 text-end whitespace-nowrap relative">
                        <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((cur) => (cur === tpl.id ? null : tpl.id))}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-medium text-[#001036] cursor-pointer"
                          >
                            Actions
                            <MoreVertical className="w-3 h-3 text-[#52658a]" />
                          </button>
                          {isOpen && (
                            <div className="absolute end-4 mt-1 w-40 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                              <button
                                type="button"
                                onClick={() => openEdit(tpl)}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#52658a]" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  commit({
                                    ...store,
                                    templates: store.templates.map((t) =>
                                      t.id === tpl.id ? { ...t, enabled: !t.enabled } : t,
                                    ),
                                  });
                                  setOpenMenuId(null);
                                  pushToast({
                                    type: 'info',
                                    title: `${tpl.label} ${tpl.enabled ? 'disabled' : 'enabled'}`,
                                  });
                                }}
                                className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                              >
                                {tpl.enabled ? 'Disable rule' : 'Enable rule'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  commit({
                                    ...store,
                                    templates: store.templates.filter((t) => t.id !== tpl.id),
                                  });
                                  setOpenMenuId(null);
                                  pushToast({ type: 'info', title: `${tpl.label} deleted` });
                                }}
                                className="w-full px-3 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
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
          total={list.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Create / Edit Rule Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit — ${editing.label}` : `New ${CHANNEL_DISPLAY[channel]} Rule`}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Rule name *</span>
              <input type="text" required value={label} onChange={(e) => setLabel(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Recipient</span>
              <select value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Individual customer">Individual customer</option>
                <option value="Business customer">Business customer</option>
                <option value="Driver">Driver</option>
                <option value="Custom">Custom</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Section</span>
              <select value={section} onChange={(e) => setSection(e.target.value as typeof section)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Orders">Orders</option>
                <option value="Drivers">Drivers</option>
                <option value="Customers">Customers</option>
                <option value="Invoices">Invoices</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Trigger</span>
              <input type="text" value={trigger} onChange={(e) => setTrigger(e.target.value)} placeholder="Created / Assigned / Done" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Order type</span>
              <input type="text" value={orderType} onChange={(e) => setOrderType(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service</span>
              <input type="text" value={service} onChange={(e) => setService(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle type</span>
              <input type="text" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Customer tags</span>
              <input type="text" value={customerTags} onChange={(e) => setCustomerTags(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>

          {channel !== 'sms' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                {channel === 'push' ? 'Notification title' : 'Email subject'}
              </span>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          )}
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Message body *</span>
            <textarea rows={3} required value={body} onChange={(e) => setBody(e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['{order_code}', '{driver_name}', '{eta_min}', '{tracking_url}', '{total_due}'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setBody((prev) => `${prev} ${chip}`)}
                className="px-2 py-1 rounded bg-[#f4f7fc] border border-[#dce3ef] font-mono text-[10.5px] text-[#001036] hover:bg-[#e8effa] cursor-pointer"
              >
                + {chip}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] cursor-pointer">
              <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Rule active
            </label>
            {channel === 'push' && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] cursor-pointer">
                <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
                Play alert sound on device
              </label>
            )}
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Rule</button>
          </div>
        </form>
      </AppModal>

      {/* Channel Delivery Logs Modal */}
      <AppModal
        open={logsOpen}
        onClose={() => setLogsOpen(false)}
        title={`${CHANNEL_DISPLAY[channel]} Logs`}
        description="Recent outbound rule executions."
        size="lg"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase text-[#52658a]">
                <th className="px-3 py-2.5 text-start">Time</th>
                <th className="px-3 py-2.5 text-start">Rule</th>
                <th className="px-3 py-2.5 text-start">Recipient</th>
                <th className="px-3 py-2.5 text-start">Status</th>
                <th className="px-3 py-2.5 text-start">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {channelLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-8 text-center text-[#647494]">No delivery logs yet.</td>
                </tr>
              ) : (
                channelLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#647494] whitespace-nowrap">{log.timestamp}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#001036]">{log.ruleName}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#475569]">{log.recipient}</td>
                    <td className="px-3 py-2.5 font-semibold text-emerald-700">{log.status}</td>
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

/* =========================================================================
 * 2. WEBHOOKS VIEW (Onro standardized rule table)
 * ========================================================================= */
function makeSecret() {
  return `whsec_mnd_${Math.random().toString(36).slice(2, 14)}`;
}

export function WebhooksView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [logsOpen, setLogsOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WebhookEndpoint | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [recipient, setRecipient] = useState('Custom');
  const [section, setSection] = useState<'Orders' | 'Drivers' | 'Customers'>('Orders');
  const [trigger, setTrigger] = useState('Created');
  const [orderType, setOrderType] = useState('Ondemand');
  const [service, setService] = useState('All');
  const [vehicleType, setVehicleType] = useState('All');
  const [customerTags, setCustomerTags] = useState('All');
  const [events, setEvents] = useState<string[]>(['order.created', 'order.delivered']);

  useEffect(() => {
    if (!openMenuId) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [openMenuId]);

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return store.webhooks;
    return store.webhooks.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.url.toLowerCase().includes(q) ||
        (w.trigger ?? '').toLowerCase().includes(q),
    );
  }, [store.webhooks, search]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const webhookLogs = store.logs.filter((l) => l.channel === 'webhook');

  const openEdit = (w: WebhookEndpoint | null) => {
    setEditing(w);
    setName(w?.name ?? '');
    setUrl(w?.url ?? 'https://');
    setRecipient(w?.recipient ?? 'Custom');
    setSection(w?.section ?? 'Orders');
    setTrigger(w?.trigger ?? 'Created');
    setOrderType(w?.orderType ?? 'Ondemand');
    setService(w?.service ?? 'All');
    setVehicleType(w?.vehicleType ?? 'All');
    setCustomerTags(w?.customerTags ?? 'All');
    setEvents(w?.events ?? ['order.created', 'order.delivered']);
    setModalOpen(true);
    setOpenMenuId(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim() || events.length === 0) {
      pushToast({ type: 'warning', title: 'Provide a name, URL, and at least one event' });
      return;
    }
    const rec: WebhookEndpoint = {
      id: editing?.id ?? `whk-${Date.now()}`,
      name: name.trim(),
      url: url.trim(),
      secret: editing?.secret ?? makeSecret(),
      recipient,
      section,
      trigger: trigger.trim() || '-',
      orderType: orderType.trim() || '-',
      service: service.trim() || '-',
      vehicleType: vehicleType.trim() || '-',
      customerTags: customerTags.trim() || '-',
      events,
      active: editing?.active ?? true,
      lastStatus: editing?.lastStatus ?? 'Pending',
      lastTriggeredAt: editing?.lastTriggeredAt ?? 'Never',
    };
    commit({
      ...store,
      webhooks: editing
        ? store.webhooks.map((w) => (w.id === editing.id ? rec : w))
        : [rec, ...store.webhooks],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Webhook updated' : 'Webhook created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'روابط الويب' : 'Webhooks'}
        breadcrumb={['Home', 'Settings', 'Communication', 'Webhooks']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Webhook signature verification', 'Retrying failed webhook deliveries']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        extraActions={
          <button
            type="button"
            onClick={() => setLogsOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'السجلات' : 'Logs'}
          </button>
        }
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      <div className="relative w-full sm:w-80">
        <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={isAr ? 'بحث في روابط الويب...' : 'Search webhooks...'}
          className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
        />
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#52658a] whitespace-nowrap">
                <th className="px-4 py-3 text-start">NAME</th>
                <th className="px-3 py-3 text-start">RECIPIENT</th>
                <th className="px-3 py-3 text-start">CHANNEL</th>
                <th className="px-3 py-3 text-start">SECTION</th>
                <th className="px-3 py-3 text-start">TRIGGER</th>
                <th className="px-3 py-3 text-start">ORDER TYPE</th>
                <th className="px-3 py-3 text-start">SERVICE</th>
                <th className="px-3 py-3 text-start">VEHICLE TYPE</th>
                <th className="px-3 py-3 text-start">CUSTOMER TAGS</th>
                <th className="px-4 py-3 text-end">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.map((w) => {
                const isOpen = openMenuId === w.id;
                return (
                  <tr key={w.id} className={`hover:bg-[#f8fafd] ${!w.active ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-3 font-semibold text-[#001036] whitespace-nowrap">
                      {w.name}
                      <span className="block font-mono text-[10.5px] font-normal text-[#647494] max-w-[200px] truncate">
                        {w.url}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[#334155] whitespace-nowrap">{w.recipient ?? 'Custom'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[10.5px] font-semibold">
                        Webhook
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[#475569] whitespace-nowrap">{w.section ?? 'Orders'}</td>
                    <td className="px-3 py-3 text-[#001036] font-medium whitespace-nowrap">{w.trigger ?? w.events[0]}</td>
                    <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">{w.orderType ?? '-'}</td>
                    <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">{w.service ?? '-'}</td>
                    <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">{w.vehicleType ?? '-'}</td>
                    <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">{w.customerTags ?? '-'}</td>
                    <td className="px-4 py-3 text-end whitespace-nowrap relative">
                      <div className="inline-block" ref={isOpen ? menuRef : undefined}>
                        <button
                          type="button"
                          onClick={() => setOpenMenuId((cur) => (cur === w.id ? null : w.id))}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-medium text-[#001036] cursor-pointer"
                        >
                          Actions
                          <MoreVertical className="w-3 h-3 text-[#52658a]" />
                        </button>
                        {isOpen && (
                          <div className="absolute end-4 mt-1 w-44 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_32px_-12px_rgba(0,16,54,0.22)] py-1 z-30 text-start">
                            <button type="button" onClick={() => openEdit(w)} className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer">
                              <Edit2 className="w-3.5 h-3.5 text-[#52658a]" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const stamp = new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' });
                                commit({
                                  ...store,
                                  webhooks: store.webhooks.map((item) =>
                                    item.id === w.id ? { ...item, lastStatus: 'Healthy', lastTriggeredAt: stamp } : item,
                                  ),
                                  logs: [
                                    {
                                      id: `clog-${Date.now()}`,
                                      channel: 'webhook',
                                      ruleName: w.name,
                                      recipient: w.url,
                                      status: 'Delivered',
                                      timestamp: stamp,
                                      detail: 'HTTP 200 OK · test payload',
                                    },
                                    ...store.logs,
                                  ],
                                });
                                setOpenMenuId(null);
                                pushToast({ type: 'success', title: 'Test payload queued', description: `Sent to ${w.name}.` });
                              }}
                              className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5 text-[#52658a]" /> Test payload
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(w.secret).catch(() => {});
                                setOpenMenuId(null);
                                pushToast({ type: 'info', title: 'Signing secret copied' });
                              }}
                              className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 text-[#52658a]" /> Copy secret
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                commit({
                                  ...store,
                                  webhooks: store.webhooks.map((item) =>
                                    item.id === w.id ? { ...item, secret: makeSecret() } : item,
                                  ),
                                });
                                setOpenMenuId(null);
                                pushToast({ type: 'success', title: 'Signing secret rotated' });
                              }}
                              className="w-full px-3 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] flex items-center gap-2 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-[#52658a]" /> Rotate secret
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                commit({ ...store, webhooks: store.webhooks.filter((item) => item.id !== w.id) });
                                setOpenMenuId(null);
                                pushToast({ type: 'info', title: 'Webhook deleted' });
                              }}
                              className="w-full px-3 py-2 text-xs text-red-700 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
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

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Webhook' : 'New Webhook'} size="lg">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Endpoint name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Target URL *</span>
              <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Section</span>
              <select value={section} onChange={(e) => setSection(e.target.value as typeof section)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Orders">Orders</option>
                <option value="Drivers">Drivers</option>
                <option value="Customers">Customers</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Trigger</span>
              <input type="text" value={trigger} onChange={(e) => setTrigger(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Order type</span>
              <input type="text" value={orderType} onChange={(e) => setOrderType(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Customer tags</span>
              <input type="text" value={customerTags} onChange={(e) => setCustomerTags(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Subscribed events</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {WEBHOOK_EVENTS.map((ev) => {
                const checked = events.includes(ev);
                return (
                  <label key={ev} className="flex items-center gap-2 rounded-md border border-[#dce3ef] px-2.5 py-1.5 text-[11px] font-mono cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setEvents((prev) =>
                          checked ? prev.filter((x) => x !== ev) : [...prev, ev],
                        )
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {ev}
                  </label>
                );
              })}
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Webhook</button>
          </div>
        </form>
      </AppModal>

      <AppModal open={logsOpen} onClose={() => setLogsOpen(false)} title="Webhook Delivery Logs" size="lg">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase text-[#52658a]">
                <th className="px-3 py-2.5 text-start">Time</th>
                <th className="px-3 py-2.5 text-start">Webhook</th>
                <th className="px-3 py-2.5 text-start">Target</th>
                <th className="px-3 py-2.5 text-start">Status</th>
                <th className="px-3 py-2.5 text-start">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {webhookLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#647494] whitespace-nowrap">{log.timestamp}</td>
                  <td className="px-3 py-2.5 font-semibold text-[#001036]">{log.ruleName}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#475569]">{log.recipient}</td>
                  <td className="px-3 py-2.5 font-semibold text-emerald-700">{log.status}</td>
                  <td className="px-3 py-2.5 text-[#52658a]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. CHAT QUICK MESSAGES VIEW (Onro faithful table)
 * ========================================================================= */
export function QuickMessagesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Driver' | 'Customer'>('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuickChatMessage | null>(null);
  const [role, setRole] = useState<'Driver' | 'Customer'>('Driver');
  const [priority, setPriority] = useState(1);
  const [msgLang, setMsgLang] = useState<'en' | 'ar'>('en');
  const [textEn, setTextEn] = useState('');
  const [textAr, setTextAr] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.quickMessages
      .filter((item) => roleFilter === 'All' || item.role === roleFilter)
      .filter((item) => {
        if (!q) return true;
        return (
          item.textEn.toLowerCase().includes(q) ||
          item.textAr.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }, [store.quickMessages, roleFilter, search]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openEdit = (q: QuickChatMessage | null) => {
    setEditing(q);
    setRole(q?.role ?? 'Driver');
    setPriority(q?.priority ?? 1);
    setMsgLang(q?.language ?? 'en');
    setTextEn(q?.textEn ?? '');
    setTextAr(q?.textAr ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textEn.trim()) return;
    const rec: QuickChatMessage = {
      id: editing?.id ?? `qm-${Date.now()}`,
      role,
      priority: Math.max(1, Number(priority) || 1),
      language: msgLang,
      textEn: textEn.trim(),
      textAr: textAr.trim() || textEn.trim(),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      quickMessages: editing
        ? store.quickMessages.map((q) => (q.id === editing.id ? rec : q))
        : [...store.quickMessages, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Quick reply updated' : 'Quick reply added' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'الردود السريعة' : 'Chat quick messages'}
        breadcrumb={['Home', 'Settings', 'Communication', 'Chat quick messages']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['How to manage chat quick messages']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={isAr ? 'بحث في الرسائل...' : 'Search quick messages...'}
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
          />
        </div>

        <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', 'Customer', 'Driver'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRoleFilter(r);
                setPage(1);
              }}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
                roleFilter === r ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">TEXT</th>
                <th className="px-4 py-3 text-start">SIDE</th>
                <th className="px-4 py-3 text-start">PRIORITY</th>
                <th className="px-4 py-3 text-start">LANGUAGE</th>
                <th className="px-4 py-3 text-end">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.map((q) => (
                <tr key={q.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-medium text-[#001036]">
                    {isAr ? q.textAr : q.textEn}
                    <span className="block text-[11px] text-[#647494] mt-0.5" dir={isAr ? 'ltr' : 'rtl'}>
                      {isAr ? q.textEn : q.textAr}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                        q.role === 'Driver'
                          ? 'bg-[#001036] text-[#7bfa00]'
                          : 'bg-[#eef3fb] text-[#001036]'
                      }`}
                    >
                      {q.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#001036]">
                    {q.priority ?? 1}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-[#f4f7fc] border border-[#dce3ef] font-mono text-[10.5px] uppercase text-[#475569]">
                      {q.language ?? 'en'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(q)} aria-label="Edit phrase" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          commit({ ...store, quickMessages: store.quickMessages.filter((item) => item.id !== q.id) });
                          pushToast({ type: 'info', title: 'Quick reply deleted' });
                        }}
                        aria-label="Delete phrase"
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
        <PaginationBar
          total={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Quick Message' : 'New Quick Message'} size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Side</span>
              <select value={role} onChange={(e) => setRole(e.target.value as 'Driver' | 'Customer')} className="w-full h-9 px-2 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Driver">Driver</option>
                <option value="Customer">Customer</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Priority</span>
              <input type="number" min={1} max={99} value={priority} onChange={(e) => setPriority(Number(e.target.value))} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Language</span>
              <select value={msgLang} onChange={(e) => setMsgLang(e.target.value as 'en' | 'ar')} className="w-full h-9 px-2 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="en">EN</option>
                <option value="ar">AR</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">English text *</span>
            <input type="text" required value={textEn} onChange={(e) => setTextEn(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Arabic text</span>
            <input type="text" dir="rtl" value={textAr} onChange={(e) => setTextAr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Reply</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
