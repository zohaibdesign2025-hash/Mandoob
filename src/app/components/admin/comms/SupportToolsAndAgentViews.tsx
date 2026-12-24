import { useState } from 'react';
import { Bot, Edit2, Info, Trash2 } from 'lucide-react';
import {
  loadCommsStore,
  saveCommsStore,
  type SupportSubject,
} from '../../../data/commsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. SOCIAL, CONTACT INFO VIEW
 * ========================================================================= */
export function SocialContactView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const info = store.socialContact;

  const update = <K extends keyof typeof info>(key: K, val: string) => {
    setStore((prev) => ({ ...prev, socialContact: { ...prev.socialContact, [key]: val } }));
  };

  const handleSaveSocial = (e: React.FormEvent) => {
    e.preventDefault();
    saveCommsStore(store);
    pushToast({
      type: 'success',
      title: isAr ? 'تم حفظ روابط التواصل الاجتماعي' : 'Social media links saved',
    });
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    saveCommsStore(store);
    pushToast({
      type: 'success',
      title: isAr ? 'تم حفظ معلومات التواصل' : 'Contact information saved',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'التواصل والروابط' : 'Social, Contact Info'}
        breadcrumb={['Home', 'Settings', 'Support Tools', 'Social, Contact Info']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Displaying social links in customer apps', 'Configuring WhatsApp & FAQ support URLs']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
      />

      {/* Card 1: Social media */}
      <form onSubmit={handleSaveSocial} className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <h2 className="app-display text-base font-bold text-[#001036]">
              {isAr ? 'وسائل التواصل الاجتماعي' : 'Social media'}
            </h2>
            <span title="Shown in customer and driver mobile apps" className="text-[#94a3b8]">
              <Info className="w-3.5 h-3.5" />
            </span>
          </div>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] hover:border-[#001036] text-xs font-semibold text-[#001036] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'حفظ التغييرات' : 'Save Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              {isAr ? 'رابط فيسبوك' : 'Facebook url'}
            </span>
            <div className="flex items-stretch rounded-lg border border-[#cfd8e8] overflow-hidden focus-within:border-[#001036] transition-colors">
              <span className="w-10 bg-[#edf1f7] border-e border-[#cfd8e8] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#334155]" aria-hidden="true">
                  <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
                </svg>
              </span>
              <input
                type="url"
                value={info.facebookUrl}
                onChange={(e) => update('facebookUrl', e.target.value)}
                placeholder="i.e. https://facebook.com"
                className="flex-1 min-w-0 h-10 px-3 text-xs text-[#001036] placeholder:text-[#94a3b8] focus:outline-none bg-white"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              {isAr ? 'رابط إنستغرام' : 'Instagram url'}
            </span>
            <div className="flex items-stretch rounded-lg border border-[#cfd8e8] overflow-hidden focus-within:border-[#001036] transition-colors">
              <span className="w-10 bg-[#fdf0f3] border-e border-[#cfd8e8] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-[#d62976] fill-none" strokeWidth="1.9" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-[#d62976] stroke-none" />
                </svg>
              </span>
              <input
                type="url"
                value={info.instagramUrl}
                onChange={(e) => update('instagramUrl', e.target.value)}
                placeholder="i.e. https://instagram.com"
                className="flex-1 min-w-0 h-10 px-3 text-xs text-[#001036] placeholder:text-[#94a3b8] focus:outline-none bg-white"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              {isAr ? 'رابط تويتر / X' : 'Twitter url'}
            </span>
            <div className="flex items-stretch rounded-lg border border-[#cfd8e8] overflow-hidden focus-within:border-[#001036] transition-colors">
              <span className="w-10 bg-[#edf7fe] border-e border-[#cfd8e8] flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#0ea5e9]" aria-hidden="true">
                  <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.3 4.3 0 0 0 1.88-2.38 8.6 8.6 0 0 1-2.72 1.04 4.28 4.28 0 0 0-7.29 3.9 12.14 12.14 0 0 1-8.82-4.47 4.28 4.28 0 0 0 1.33 5.71 4.25 4.25 0 0 1-1.94-.54v.05a4.28 4.28 0 0 0 3.43 4.2 4.3 4.3 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.97A8.59 8.59 0 0 1 2 19.54a12.11 12.11 0 0 0 6.56 1.92c7.88 0 12.19-6.53 12.19-12.19 0-.19 0-.37-.01-.56A8.7 8.7 0 0 0 22.46 6Z" />
                </svg>
              </span>
              <input
                type="url"
                value={info.xUrl}
                onChange={(e) => update('xUrl', e.target.value)}
                placeholder="i.e. https://twitter.com"
                className="flex-1 min-w-0 h-10 px-3 text-xs text-[#001036] placeholder:text-[#94a3b8] focus:outline-none bg-white"
              />
            </div>
          </label>
        </div>
      </form>

      {/* Card 2: Contact information */}
      <form onSubmit={handleSaveContact} className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="app-display text-base font-bold text-[#001036]">
            {isAr ? 'معلومات التواصل' : 'Contact information'}
          </h2>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] hover:border-[#001036] text-xs font-semibold text-[#001036] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'حفظ التغييرات' : 'Save Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <label className="block">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'هاتف دعم السائقين' : "Driver's support phone"}
              <Info className="w-3.5 h-3.5 text-[#94a3b8]" />
            </span>
            <input
              type="text"
              value={info.driverSupportPhone ?? info.supportPhone}
              onChange={(e) => update('driverSupportPhone', e.target.value)}
              placeholder="+973 1700 8822"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            />
          </label>

          <label className="block">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'هاتف دعم العملاء' : "Customer's support phone"}
              <Info className="w-3.5 h-3.5 text-[#94a3b8]" />
            </span>
            <input
              type="text"
              value={info.supportPhone}
              onChange={(e) => update('supportPhone', e.target.value)}
              placeholder="+973 1700 8821"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            />
          </label>

          <label className="block">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'رابط الأسئلة الشائعة' : 'URL for the FAQ'}
              <Info className="w-3.5 h-3.5 text-[#94a3b8]" />
            </span>
            <input
              type="url"
              value={info.faqUrl}
              onChange={(e) => update('faqUrl', e.target.value)}
              placeholder="https://mandoob.bh/help"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              {isAr ? 'رابط شروحات السائقين' : 'Drivers tutorial URL'}
            </span>
            <input
              type="url"
              value={info.driverTutorialsUrl ?? ''}
              onChange={(e) => update('driverTutorialsUrl', e.target.value)}
              placeholder="i.e. https://company.org/driver/tutorials"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#001036]"
            />
          </label>

          <label className="block">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'رابط محادثة دعم السائقين' : 'Driver support Chat URL'}
              <Info className="w-3.5 h-3.5 text-[#94a3b8]" />
            </span>
            <input
              type="url"
              value={info.driverSupportChatUrl ?? info.whatsappLink}
              onChange={(e) => update('driverSupportChatUrl', e.target.value)}
              placeholder="https://wa.me/97317008822"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            />
          </label>

          <label className="block">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] mb-1.5">
              {isAr ? 'رابط محادثة دعم العملاء' : 'Customer support chat url'}
              <Info className="w-3.5 h-3.5 text-[#94a3b8]" />
            </span>
            <input
              type="url"
              value={info.customerSupportChatUrl ?? info.whatsappLink}
              onChange={(e) => update('customerSupportChatUrl', e.target.value)}
              placeholder="https://wa.me/97317008821"
              className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] focus:outline-none focus:border-[#001036]"
            />
          </label>
        </div>
      </form>
    </div>
  );
}

/* =========================================================================
 * 2. SUPPORT SUBJECTS VIEW
 * ========================================================================= */
export function SupportSubjectsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SupportSubject | null>(null);
  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState<SupportSubject['audience']>('Customer');
  const [slaHours, setSlaHours] = useState('4');

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const openEdit = (s: SupportSubject | null) => {
    setEditing(s);
    setTitle(s?.title ?? '');
    setAudience(s?.audience ?? 'Customer');
    setSlaHours(String(s?.slaHours ?? 4));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const rec: SupportSubject = {
      id: editing?.id ?? `sub-${Date.now()}`,
      title: title.trim(),
      audience,
      slaHours: Math.max(1, Number(slaHours) || 4),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      subjects: editing
        ? store.subjects.map((s) => (s.id === editing.id ? rec : s))
        : [...store.subjects, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Subject updated' : 'Subject created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'مواضيع الدعم' : 'Support Subjects'}
        breadcrumb={['Home', 'Settings', 'Support Tools', 'Support Subjects']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'موضوع جديد' : 'Add Subject', onClick: () => openEdit(null) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
              <th className="px-4 py-3 text-start">Subject Category</th>
              <th className="px-4 py-3 text-start">Audience</th>
              <th className="px-4 py-3 text-end">Target SLA</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f9]">
            {store.subjects.map((s) => (
              <tr key={s.id} className="hover:bg-[#f8fafd]">
                <td className="px-4 py-3 font-semibold text-[#001036]">{s.title}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-md bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">
                    {s.audience}
                  </span>
                </td>
                <td className="px-4 py-3 text-end tabular-nums font-medium">{s.slaHours} hr(s)</td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={s.active}
                      onChange={() =>
                        commit({
                          ...store,
                          subjects: store.subjects.map((item) =>
                            item.id === s.id ? { ...item, active: !item.active } : item,
                          ),
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {s.active ? 'Active' : 'Off'}
                  </label>
                </td>
                <td className="px-4 py-3 text-end whitespace-nowrap">
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => openEdit(s)} aria-label="Edit subject" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        commit({ ...store, subjects: store.subjects.filter((item) => item.id !== s.id) });
                        pushToast({ type: 'info', title: 'Subject deleted' });
                      }}
                      aria-label="Delete subject"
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

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Support Subject' : 'Add Support Subject'} size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Category title *</span>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Audience</span>
              <select value={audience} onChange={(e) => setAudience(e.target.value as SupportSubject['audience'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Customer">Customer</option>
                <option value="Driver">Driver</option>
                <option value="Both">Both</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Target SLA (hrs)</span>
              <input type="number" min={1} value={slaHours} onChange={(e) => setSlaHours(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Subject</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. RECIPIENT AGENT CONFIGURATION VIEW
 * ========================================================================= */
export function RecipientAgentView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const cfg = store.recipientAgent;

  const update = <K extends keyof typeof cfg>(key: K, val: (typeof cfg)[K]) => {
    setStore((prev) => ({
      ...prev,
      recipientAgent: { ...prev.recipientAgent, [key]: val },
    }));
  };

  const handleSave = () => {
    saveCommsStore(store);
    pushToast({ type: 'success', title: 'Recipient Agent policy saved' });
  };

  return (
    <div className="max-w-[1100px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'وكيل المستلمين' : 'Recipient Agent'}
        breadcrumb={['Home', 'Settings', 'AI Agents', 'Recipient Agent']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: 'Save Policy', onClick: handleSave }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </span>
          <div>
            <h2 className="app-display text-sm font-bold text-[#001036]">{cfg.assistantName}</h2>
            <p className="text-xs text-[#647494]">
              Automated recipient updates, delivery confirmation, and escalation rules.
            </p>
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-bold text-[#001036] cursor-pointer">
          <input
            type="checkbox"
            checked={cfg.enabled}
            onChange={(e) => update('enabled', e.target.checked)}
            className="w-4 h-4 accent-[#001036]"
          />
          {cfg.enabled ? 'Enabled' : 'Paused'}
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3.5">
          <h3 className="app-display text-sm font-bold text-[#001036]">Identity & Channels</h3>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Display name</span>
            <input type="text" value={cfg.assistantName} onChange={(e) => update('assistantName', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tone</span>
              <select value={cfg.tone} onChange={(e) => update('tone', e.target.value as typeof cfg.tone)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Friendly">Friendly</option>
                <option value="Formal">Formal</option>
                <option value="Concise">Concise</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Operating hours</span>
              <input type="text" value={cfg.activeHours} onChange={(e) => update('activeHours', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Active channels</span>
            <div className="flex flex-wrap gap-2">
              {([
                ['whatsapp', 'WhatsApp'],
                ['trackingLink', 'Tracking Link Chat'],
                ['sms', 'SMS Fallback'],
              ] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-2 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.channels[key]}
                    onChange={(e) => update('channels', { ...cfg.channels, [key]: e.target.checked })}
                    className="w-3.5 h-3.5 accent-[#001036]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Languages</span>
            <div className="flex gap-2">
              {([['en', 'English (LTR)'], ['ar', 'العربية (RTL)']] as const).map(([lang, label]) => {
                const on = cfg.languages.includes(lang);
                return (
                  <label key={lang} className="inline-flex items-center gap-2 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => {
                        const next = on
                          ? cfg.languages.filter((l) => l !== lang)
                          : [...cfg.languages, lang];
                        if (next.length > 0) update('languages', next);
                      }}
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3.5">
          <h3 className="app-display text-sm font-bold text-[#001036]">Allowed Actions & Escalation</h3>
          <div className="space-y-2">
            {([
              ['shareLiveEta', 'Share live courier ETA'],
              ['confirmAddressPin', 'Confirm / update building pin'],
              ['rescheduleWindow', 'Reschedule delivery time slot'],
              ['answerCodTotal', 'Confirm exact COD amount due'],
              ['reportIssue', 'Open support ticket on parcel issue'],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs cursor-pointer hover:bg-[#f8fafd]">
                <input
                  type="checkbox"
                  checked={cfg.allowedActions[key]}
                  onChange={(e) => update('allowedActions', { ...cfg.allowedActions, [key]: e.target.checked })}
                  className="w-4 h-4 accent-[#001036]"
                />
                <span className="font-medium text-[#001036]">{label}</span>
              </label>
            ))}
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Human handoff after turns</span>
            <input type="number" min={1} max={12} value={cfg.autoHandoffAfterTurns} onChange={(e) => update('autoHandoffAfterTurns', Math.max(1, Number(e.target.value) || 4))} className="w-28 h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Escalation keywords (comma-separated)</span>
            <input type="text" value={cfg.escalationKeywords} onChange={(e) => update('escalationKeywords', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-[11px] font-semibold text-[#475569] block mb-1">Opening greeting (English)</span>
          <textarea rows={3} value={cfg.greetingEn} onChange={(e) => update('greetingEn', e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold text-[#475569] block mb-1">Opening greeting (Arabic)</span>
          <textarea rows={3} dir="rtl" value={cfg.greetingAr} onChange={(e) => update('greetingAr', e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
        </label>
      </div>
    </div>
  );
}
