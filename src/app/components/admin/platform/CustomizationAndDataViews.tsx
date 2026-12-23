import { useMemo, useState } from 'react';
import { Edit2, Lock, Save, Search, Trash2 } from 'lucide-react';
import {
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type CustomFieldConfig,
  type LanguageStringItem,
  type PlatformTag,
} from '../../../data/platformSettingsStore';
import { MANDOOB_LOGO } from '../../../navConfig';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader, PaginationBar } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. APPS CUSTOMIZATION VIEW (Onro tabs + switches + Apple IDs)
 * ========================================================================= */
export function AppsCustomizationView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [activeTab, setActiveTab] = useState<'mutual' | 'native' | 'portal'>('mutual');
  const cfg = store.appsConfig;

  const update = <K extends keyof typeof cfg>(key: K, val: (typeof cfg)[K]) => {
    setStore((prev) => ({ ...prev, appsConfig: { ...prev.appsConfig, [key]: val } }));
  };

  return (
    <div className="max-w-[1050px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'تخصيص التطبيقات' : 'Apps'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Apps']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{
          label: isAr ? 'حفظ التغييرات' : 'Save Changes',
          onClick: () => {
            savePlatformSettingsStore(store);
            pushToast({ type: 'success', title: 'App settings saved' });
          },
        }}
      />

      {/* Onro platform tabs */}
      <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-1">
        {(
          [
            { id: 'mutual', label: isAr ? 'مشترك' : 'Mutual' },
            { id: 'native', label: isAr ? 'تطبيقات الجوال' : 'Native apps' },
            { id: 'portal', label: isAr ? 'البوابة' : 'Portal' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === tab.id ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a] hover:text-[#001036]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
        {activeTab === 'mutual' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(
                [
                  ['businessTypeActive', 'Is business type active', cfg.businessTypeActive ?? true],
                  ['businessSignupActive', 'Is business signup active', cfg.businessSignupActive ?? true],
                  ['individualTypeActive', 'Is individual type active', cfg.individualTypeActive ?? true],
                  ['individualSignupActive', 'Is individual signup active', cfg.individualSignupActive ?? true],
                  ['requireEmailOnSignup', 'Is individual sign up email required', cfg.requireEmailOnSignup],
                  ['allowGuestTracking', 'Allow guest tracking links', cfg.allowGuestTracking],
                ] as const
              ).map(([fieldKey, label, checked]) => (
                <div
                  key={fieldKey}
                  className="flex items-center justify-between rounded-lg border border-[#e3e9f4] bg-[#f8fafd] px-4 py-3"
                >
                  <span className="text-xs font-medium text-[#001036]">{label}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    onClick={() => update(fieldKey, !checked)}
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                      checked ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full mt-0.5 transition-transform transform ${
                        checked
                          ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                          : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#eef2f9]">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Max dropoff count</span>
                <input type="number" min={1} max={50} value={cfg.maxDropoffsPerOrder} onChange={(e) => update('maxDropoffsPerOrder', Math.max(1, Number(e.target.value) || 5))} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Customer signup mode</span>
                <select value={cfg.customerSignupMode} onChange={(e) => update('customerSignupMode', e.target.value as typeof cfg.customerSignupMode)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                  <option value="Open">Open</option>
                  <option value="OTP Verified">OTP Verified</option>
                  <option value="Admin Approval">Admin Approval</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Driver signup mode</span>
                <select value={cfg.driverSignupMode} onChange={(e) => update('driverSignupMode', e.target.value as typeof cfg.driverSignupMode)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white">
                  <option value="Self-Registration (Review)">Self-Registration (Review)</option>
                  <option value="Invite Only">Invite Only</option>
                </select>
              </label>
            </div>
          </>
        )}

        {activeTab === 'native' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min Customer App Version</span>
                <input type="text" value={cfg.minCustomerAppVersion} onChange={(e) => update('minCustomerAppVersion', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min Driver App Version</span>
                <input type="text" value={cfg.minDriverAppVersion} onChange={(e) => update('minDriverAppVersion', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
              </label>
            </div>

            <div className="pt-3 border-t border-[#eef2f9] space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">Social Logins</p>
              <div className="flex flex-wrap gap-3">
                {(
                  [
                    ['google', 'Google Sign-In'],
                    ['apple', 'Sign in with Apple'],
                    ['facebook', 'Facebook Login'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cfg.socialLogins[key]}
                      onChange={(e) => update('socialLogins', { ...cfg.socialLogins, [key]: e.target.checked })}
                      className="w-4 h-4 accent-[#001036]"
                    />
                    {label}
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#475569] block mb-1">Apple Client ID</span>
                  <input type="text" value={cfg.appleClientId ?? ''} onChange={(e) => update('appleClientId', e.target.value)} placeholder="bh.mandoob.customer" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
                </label>
                <label className="block">
                  <span className="text-[11px] font-semibold text-[#475569] block mb-1">Apple Team ID</span>
                  <input type="text" value={cfg.appleTeamId ?? ''} onChange={(e) => update('appleTeamId', e.target.value)} placeholder="MND23354BH" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
                </label>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'portal' && (
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/60 p-4 text-xs font-semibold text-amber-900 cursor-pointer">
              <span>Maintenance mode (temporarily pause customer portal &amp; bookings)</span>
              <input type="checkbox" checked={cfg.maintenanceMode} onChange={(e) => update('maintenanceMode', e.target.checked)} className="w-4 h-4 accent-amber-700" />
            </label>
            <p className="text-xs text-[#647494]">
              Portal branding colors and titles are configured under Customization &gt; Branding.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
 * 2. LANGUAGES & RTL STRINGS VIEW (Onro scope tabs + Language & Messages cards)
 * ========================================================================= */
export function LanguagesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [scopeTab, setScopeTab] = useState<'mutual' | 'dispatcher'>('mutual');
  const [msgLang, setMsgLang] = useState<'en' | 'ar'>('en');
  const [editing, setEditing] = useState<LanguageStringItem | null>(null);
  const [en, setEn] = useState('');
  const [ar, setAr] = useState('');

  const lc = store.languageConfig;

  const updateLangCfg = <K extends keyof typeof lc>(key: K, val: (typeof lc)[K]) => {
    setStore((prev) => ({ ...prev, languageConfig: { ...prev.languageConfig, [key]: val } }));
  };

  const toggleActiveLang = (lang: 'English' | 'Arabic') => {
    const exists = lc.activeLanguages.includes(lang);
    const next = exists
      ? lc.activeLanguages.filter((l) => l !== lang)
      : [...lc.activeLanguages, lang];
    if (next.length === 0) return;
    updateLangCfg('activeLanguages', next);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const next = {
      ...store,
      languageStrings: store.languageStrings.map((s) =>
        s.id === editing.id ? { ...s, en: en.trim(), ar: ar.trim() } : s,
      ),
    };
    setStore(next);
    savePlatformSettingsStore(next);
    setEditing(null);
    pushToast({ type: 'success', title: 'Translation updated' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? 'اللغات والترجمة' : 'Languages'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Languages']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{
          label: isAr ? 'حفظ الإعدادات' : 'Save Settings',
          onClick: () => {
            savePlatformSettingsStore(store);
            pushToast({ type: 'success', title: 'Language settings saved' });
          },
        }}
      />

      {/* Scope tabs */}
      <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-1">
        {(
          [
            { id: 'mutual', label: isAr ? 'مشترك' : 'Mutual' },
            { id: 'dispatcher', label: isAr ? 'الموزع' : 'Dispatcher' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScopeTab(tab.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              scopeTab === tab.id ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Language + Messages cards (matching Onro Screenshot_211) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
          <h2 className="app-display text-sm font-bold text-[#001036]">Language</h2>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Default language</span>
            <select
              value={lc.defaultLanguage}
              onChange={(e) => updateLangCfg('defaultLanguage', e.target.value as 'English' | 'Arabic')}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
            >
              <option value="English">English</option>
              <option value="Arabic">Arabic</option>
            </select>
          </label>
          <div>
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Active languages</span>
            <div className="flex gap-2">
              {(['English', 'Arabic'] as const).map((lang) => {
                const active = lc.activeLanguages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleActiveLang(lang)}
                    className={`h-8 px-3.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                        : 'bg-white border-[#dce3ef] text-[#52658a]'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="app-display text-sm font-bold text-[#001036]">Messages</h2>
            <div className="inline-flex rounded-md border border-[#dce3ef] p-0.5 bg-[#f4f7fc]">
              {(['en', 'ar'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setMsgLang(l)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold uppercase cursor-pointer ${
                    msgLang === l ? 'bg-white text-[#001036] shadow-xs' : 'text-[#647494]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Driver welcome message</span>
            <input
              type="text"
              dir={msgLang === 'ar' ? 'rtl' : 'ltr'}
              value={msgLang === 'en' ? lc.driverWelcomeEn : lc.driverWelcomeAr}
              onChange={(e) =>
                updateLangCfg(msgLang === 'en' ? 'driverWelcomeEn' : 'driverWelcomeAr', e.target.value)
              }
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Track order link message</span>
            <input
              type="text"
              dir={msgLang === 'ar' ? 'rtl' : 'ltr'}
              value={msgLang === 'en' ? lc.trackOrderLinkEn : lc.trackOrderLinkAr}
              onChange={(e) =>
                updateLangCfg(msgLang === 'en' ? 'trackOrderLinkEn' : 'trackOrderLinkAr', e.target.value)
              }
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Customer Home Page Title</span>
            <input
              type="text"
              dir={msgLang === 'ar' ? 'rtl' : 'ltr'}
              value={msgLang === 'en' ? lc.customerHomeTitleEn : lc.customerHomeTitleAr}
              onChange={(e) =>
                updateLangCfg(msgLang === 'en' ? 'customerHomeTitleEn' : 'customerHomeTitleAr', e.target.value)
              }
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
        </div>
      </div>

      {/* String Dictionary Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Key</th>
                <th className="px-4 py-3 text-start">Section</th>
                <th className="px-4 py-3 text-start">English (LTR)</th>
                <th className="px-4 py-3 text-start">Arabic (RTL)</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.languageStrings
                .filter((s) => (scopeTab === 'dispatcher' ? s.section === 'Dispatcher' : true))
                .map((item) => (
                  <tr key={item.id} className="hover:bg-[#f8fafd]">
                    <td className="px-4 py-3 font-mono text-[11px] font-semibold text-[#001036]">{item.key}</td>
                    <td className="px-4 py-3 text-[#52658a]">{item.section}</td>
                    <td className="px-4 py-3 text-[#001036]">{item.en}</td>
                    <td className="px-4 py-3 text-[#001036]" dir="rtl">{item.ar}</td>
                    <td className="px-4 py-3 text-end">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setEn(item.en);
                          setAr(item.ar);
                        }}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-semibold cursor-pointer"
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

      <AppModal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit String — ${editing?.key ?? ''}`} size="md">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">English (LTR)</span>
            <input type="text" required value={en} onChange={(e) => setEn(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Arabic (RTL)</span>
            <input type="text" required dir="rtl" value={ar} onChange={(e) => setAr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. BRANDING VIEW (Onro tabs + live state preview swatches)
 * ========================================================================= */
export function BrandingView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [scopeTab, setScopeTab] = useState<'general' | 'web' | 'native'>('general');
  const b = store.branding;

  const update = <K extends keyof typeof b>(key: K, val: (typeof b)[K]) => {
    setStore((prev) => ({ ...prev, branding: { ...prev.branding, [key]: val } }));
  };

  return (
    <div className="max-w-[1100px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'الهوية البصرية' : 'Branding'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Branding']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        primaryAction={{
          label: isAr ? 'حفظ الهوية' : 'Save Branding',
          onClick: () => {
            savePlatformSettingsStore(store);
            pushToast({ type: 'success', title: 'Brand tokens saved' });
          },
        }}
      />

      <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-1">
        {(
          [
            { id: 'general', label: isAr ? 'عام' : 'General' },
            { id: 'web', label: isAr ? 'تطبيق الويب' : 'Web App' },
            { id: 'native', label: isAr ? 'تطبيقات الجوال' : 'Native apps' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScopeTab(tab.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              scopeTab === tab.id ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ['primaryColor', 'Primary Color'],
                ['accentColor', 'Accent Color'],
                ['canvasColor', 'Canvas Color'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">{label}</span>
                <div className="flex items-center gap-2 rounded-lg border border-[#dce3ef] px-2 h-9">
                  <input type="color" value={b[key]} onChange={(e) => update(key, e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                  <span className="font-mono text-[11px] uppercase">{b[key]}</span>
                </div>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center text-white" style={{ backgroundColor: b.primaryColor }}>
              Preview default
            </span>
            <span className="h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center opacity-85 text-white" style={{ backgroundColor: b.primaryColor }}>
              Preview hover
            </span>
            <span className="h-8 px-3 rounded-lg text-[11px] font-semibold inline-flex items-center border" style={{ backgroundColor: b.accentColor, color: b.primaryColor, borderColor: b.primaryColor }}>
              Preview light
            </span>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">App display title</span>
            <input type="text" value={b.appTitle} onChange={(e) => update('appTitle', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tagline (English)</span>
            <input type="text" value={b.taglineEn} onChange={(e) => update('taglineEn', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tagline (Arabic)</span>
            <input type="text" dir="rtl" value={b.taglineAr} onChange={(e) => update('taglineAr', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Email footer</span>
            <input type="text" value={b.emailFooter} onChange={(e) => update('emailFooter', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#dce3ef] p-6 flex flex-col justify-between" style={{ backgroundColor: b.canvasColor }}>
          <div className="rounded-xl p-5 shadow-md space-y-4" style={{ backgroundColor: b.primaryColor }}>
            <div className="bg-white rounded-lg p-2.5 inline-flex">
              <img src={MANDOOB_LOGO} alt="Mandoob" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <p className="text-base font-bold text-white">{b.appTitle}</p>
              <p className="text-xs text-white/75 mt-1">{scopeTab === 'native' ? 'Mobile app theme preview' : b.taglineEn}</p>
            </div>
            <span
              className="inline-flex h-9 px-4 rounded-lg text-xs font-bold items-center"
              style={{ backgroundColor: b.accentColor, color: b.primaryColor }}
            >
              Sample Primary Action
            </span>
          </div>
          <p className="text-[10.5px] text-[#52658a] text-center mt-4">{b.emailFooter}</p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 4. TAGS VIEW (Onro table: NAME | SLUG | CREATED AT | ACTION)
 * ========================================================================= */
const TAG_SWATCHES = ['#001036', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export function TagsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState<'All' | PlatformTag['entity']>('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformTag | null>(null);
  const [name, setName] = useState('');
  const [entity, setEntity] = useState<PlatformTag['entity']>('Order');
  const [color, setColor] = useState('#001036');
  const [description, setDescription] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    savePlatformSettingsStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.tags.filter((t) => {
      if (entityFilter !== 'All' && t.entity !== entityFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.slug ?? '').toLowerCase().includes(q)
      );
    });
  }, [store.tags, entityFilter, search]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openEdit = (t: PlatformTag | null) => {
    setEditing(t);
    setName(t?.name ?? '');
    setEntity(t?.entity ?? 'Order');
    setColor(t?.color ?? '#001036');
    setDescription(t?.description ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const now = new Date();
    const stamp = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    const rec: PlatformTag = {
      id: editing?.id ?? `tag-${Date.now()}`,
      name: name.trim(),
      slug: editing?.slug || slug,
      entity,
      color,
      description: description.trim(),
      createdAt: editing?.createdAt || stamp,
    };
    commit({
      ...store,
      tags: editing ? store.tags.map((t) => (t.id === editing.id ? rec : t)) : [rec, ...store.tags],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Tag updated' : 'Tag created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'الوسوم' : 'Tags'}
        breadcrumb={['Home', 'Settings', 'Data Management', 'Tags']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Using customer & order tags in automation rules']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        primaryAction={{ label: isAr ? 'وسم جديد' : 'New', onClick: () => openEdit(null) }}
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
            placeholder={isAr ? 'بحث بالاسم أو المعرّف...' : 'Filter by name or slug...'}
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
          />
        </div>

        <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', 'Customer', 'Driver', 'Order'] as const).map((ent) => (
            <button
              key={ent}
              type="button"
              onClick={() => {
                setEntityFilter(ent);
                setPage(1);
              }}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
                entityFilter === ent ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
              }`}
            >
              {ent}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">NAME</th>
                <th className="px-4 py-3 text-start">SLUG</th>
                <th className="px-4 py-3 text-start">CREATED AT</th>
                <th className="px-4 py-3 text-end">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-[#647494]">
                    {isAr ? 'لا توجد وسوم مطابقة' : 'No tags found.'}
                  </td>
                </tr>
              ) : (
                paged.map((t) => (
                  <tr key={t.id} className="hover:bg-[#f8fafd]">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#001036]">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                        {t.name}
                      </span>
                      <span className="ms-2 px-2 py-0.5 rounded bg-[#f4f7fc] text-[10px] font-semibold text-[#52658a]">
                        {t.entity}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#52658a]">
                      {t.slug ?? t.name.toLowerCase().replace(/\s+/g, '-')}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#647494] tabular-nums whitespace-nowrap">
                      {t.createdAt ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => openEdit(t)} aria-label="Edit tag" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => { commit({ ...store, tags: store.tags.filter((x) => x.id !== t.id) }); pushToast({ type: 'info', title: 'Tag removed' }); }} aria-label="Delete tag" className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))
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

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Tag' : 'Create Tag'} size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tag name *</span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Applies to</span>
            <select value={entity} onChange={(e) => setEntity(e.target.value as PlatformTag['entity'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
              <option value="Order">Order</option>
              <option value="Customer">Customer</option>
              <option value="Driver">Driver</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description</span>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="flex gap-2">
            {TAG_SWATCHES.map((s) => (
              <button key={s} type="button" onClick={() => setColor(s)} className={`w-6 h-6 rounded-full cursor-pointer border-2 ${color === s ? 'border-[#7bfa00] ring-2 ring-[#001036]' : 'border-white shadow-xs'}`} style={{ backgroundColor: s }} />
            ))}
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer inline-flex items-center gap-1"><Save className="w-3.5 h-3.5" />Save Tag</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 5. CUSTOM FIELDS VIEW (Full Onro columns + locked meta_data row)
 * ========================================================================= */
export function CustomFieldsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [keyFilter, setKeyFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomFieldConfig | null>(null);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [entity, setEntity] = useState<CustomFieldConfig['entity']>('Order');
  const [fieldType, setFieldType] = useState<CustomFieldConfig['fieldType']>('Text');
  const [stage, setStage] = useState('Order creation');
  const [tooltip, setTooltip] = useState('');
  const [showInTracking, setShowInTracking] = useState(false);
  const [showInCustomerPortal, setShowInCustomerPortal] = useState(false);
  const [options, setOptions] = useState('');
  const [required, setRequired] = useState(false);

  const commit = (next: typeof store) => {
    setStore(next);
    savePlatformSettingsStore(next);
  };

  const filtered = useMemo(() => {
    const q = keyFilter.trim().toLowerCase();
    if (!q) return store.customFields;
    return store.customFields.filter(
      (cf) => cf.key.toLowerCase().includes(q) || cf.name.toLowerCase().includes(q),
    );
  }, [store.customFields, keyFilter]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openEdit = (cf: CustomFieldConfig | null) => {
    setEditing(cf);
    setName(cf?.name ?? '');
    setKey(cf?.key ?? '');
    setEntity(cf?.entity ?? 'Order');
    setFieldType(cf?.fieldType ?? 'Text');
    setStage(cf?.stage ?? 'Order creation');
    setTooltip(cf?.tooltip ?? '');
    setShowInTracking(Boolean(cf?.showInTracking));
    setShowInCustomerPortal(Boolean(cf?.showInCustomerPortal));
    setOptions(cf?.options ?? '');
    setRequired(cf?.required ?? false);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const safeKey =
      (key.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')).replace(/^_|_$/g, '') ||
      `field_${Date.now().toString(36)}`;
    const rec: CustomFieldConfig = {
      id: editing?.id ?? `cf-${Date.now()}`,
      name: name.trim(),
      key: safeKey,
      entity,
      fieldType,
      stage: stage.trim() || 'Order creation',
      tooltip: tooltip.trim(),
      showInTracking,
      showInCustomerPortal,
      locked: editing?.locked,
      required,
      options: fieldType === 'Select' ? options.trim() : '',
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      customFields: editing
        ? store.customFields.map((c) => (c.id === editing.id ? rec : c))
        : [...store.customFields, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Custom field updated' : 'Custom field added' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'الحقول المخصصة' : 'Custom Fields'}
        breadcrumb={['Home', 'Settings', 'Data Management', 'Custom Fields']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Extending orders with custom JSON metadata']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        primaryAction={{ label: isAr ? 'حقل جديد' : 'New', onClick: () => openEdit(null) }}
      />

      <div className="relative w-full sm:w-72">
        <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={keyFilter}
          onChange={(e) => {
            setKeyFilter(e.target.value);
            setPage(1);
          }}
          placeholder={isAr ? 'تصفية بالمفتاح...' : 'Filter by key or label...'}
          className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs focus:outline-none focus:border-[#001036]"
        />
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#52658a] whitespace-nowrap">
                <th className="px-4 py-3 text-start">LABEL</th>
                <th className="px-3 py-3 text-start">KEY</th>
                <th className="px-3 py-3 text-start">IS REQUIRED</th>
                <th className="px-3 py-3 text-start">TYPE</th>
                <th className="px-3 py-3 text-start">USER TYPE</th>
                <th className="px-3 py-3 text-start">STAGE</th>
                <th className="px-3 py-3 text-start">TOOLTIP</th>
                <th className="px-3 py-3 text-center">SHOWING IN TRACKING PAGE</th>
                <th className="px-3 py-3 text-center">SHOWING IN CUSTOMER PORTAL</th>
                <th className="px-4 py-3 text-end">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-10 text-center text-xs text-[#647494]">
                    {isAr ? 'لا توجد حقول مطابقة.' : 'No custom fields found.'}
                  </td>
                </tr>
              ) : (
                paged.map((cf) => (
                  <tr key={cf.id} className="hover:bg-[#f8fafd]">
                    <td className="px-4 py-3 font-semibold text-[#001036] whitespace-nowrap">
                      {cf.name}
                      {cf.options && <span className="block text-[10.5px] font-normal text-[#647494]">{cf.options}</span>}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#52658a] whitespace-nowrap">{cf.key}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${cf.required ? 'bg-amber-50 text-amber-800' : 'bg-slate-100 text-slate-600'}`}>
                        {cf.required ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">
                        {cf.fieldType}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[#334155] whitespace-nowrap">{cf.entity}</td>
                    <td className="px-3 py-3 text-[#52658a] whitespace-nowrap">{cf.stage ?? 'Order creation'}</td>
                    <td className="px-3 py-3 text-[#647494] max-w-[160px] truncate">{cf.tooltip || '—'}</td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span className={`text-[11px] font-semibold ${cf.showInTracking ? 'text-emerald-700' : 'text-[#8997b3]'}`}>
                        {cf.showInTracking ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <span className={`text-[11px] font-semibold ${cf.showInCustomerPortal ? 'text-emerald-700' : 'text-[#8997b3]'}`}>
                        {cf.showInCustomerPortal ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      {cf.locked ? (
                        <span title="System field (locked)" className="inline-flex items-center gap-1 text-[11px] text-[#647494]">
                          <Lock className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <div className="inline-flex gap-1">
                          <button type="button" onClick={() => openEdit(cf)} aria-label="Edit field" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => { commit({ ...store, customFields: store.customFields.filter((x) => x.id !== cf.id) }); pushToast({ type: 'info', title: 'Custom field deleted' }); }} aria-label="Delete field" className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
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

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Custom Field' : 'Add Custom Field'} size="md">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Field label *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">JSON key</span>
              <input type="text" value={key} onChange={(e) => setKey(e.target.value)} placeholder="auto_generated" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">User type / Entity</span>
              <select value={entity} onChange={(e) => setEntity(e.target.value as CustomFieldConfig['entity'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Order">Order</option>
                <option value="Customer">Customer</option>
                <option value="Driver">Driver</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Data type</span>
              <select value={fieldType} onChange={(e) => setFieldType(e.target.value as CustomFieldConfig['fieldType'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs bg-white">
                <option value="Text">Text</option>
                <option value="Number">Number</option>
                <option value="Select">Select (choices)</option>
                <option value="Boolean">Boolean (toggle)</option>
                <option value="JSON">JSON object</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Stage</span>
              <input type="text" value={stage} onChange={(e) => setStage(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tooltip</span>
              <input type="text" value={tooltip} onChange={(e) => setTooltip(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          {fieldType === 'Select' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Choices (comma-separated)</span>
              <input type="text" value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Small, Medium, Large" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          )}
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
              <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Required
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
              <input type="checkbox" checked={showInTracking} onChange={(e) => setShowInTracking(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Show in tracking page
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
              <input type="checkbox" checked={showInCustomerPortal} onChange={(e) => setShowInCustomerPortal(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Show in customer portal
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Field</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
