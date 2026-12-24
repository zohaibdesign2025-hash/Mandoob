export const PLATFORM_SETTINGS_KEY = 'mandoob_platform_settings_v1';
const SYNC_EVENT = 'mandoob-platform-sync';

export interface CompanyProfileData {
  legalName: string;
  brandName: string;
  crNumber: string;
  vatNumber: string;
  website: string;
  privacyUrl: string;
  termsUrl: string;
  address: string;
  aboutEn: string;
  aboutAr: string;
}

export interface ProjectSettingsData {
  webhookSecret: string;
  country: string;
  callPrefix: string;
  phoneCode: string;
  currency: string;
  defaultWorkingTypeId: string;
  defaultCustomerWithdrawRule: string;
  defaultZone: string;
  trackingLinkExpiryDays: number;
  lengthUnit: 'Kilometer' | 'Mile';
  lengthUnitFormat: 'Short' | 'Full';
  dateFormat: 'yyyy/MM/dd' | 'dd/MM/yyyy' | 'MM/dd/yyyy';
  timeFormat: '12h' | '24h';
  commissionRoundStep: number;
  promotionRoundStep: number;
  orderPriceRoundStep: number;
  customerPaymentValues: number[];
  driverPaymentValues: number[];
}

export interface AppsCustomizationData {
  customerSignupMode: 'Open' | 'OTP Verified' | 'Admin Approval';
  driverSignupMode: 'Self-Registration (Review)' | 'Invite Only';
  maxDropoffsPerOrder: number;
  allowGuestTracking: boolean;
  requireEmailOnSignup: boolean;
  socialLogins: {
    google: boolean;
    apple: boolean;
    facebook: boolean;
  };
  minCustomerAppVersion: string;
  minDriverAppVersion: string;
  maintenanceMode: boolean;
}

export interface LanguageStringItem {
  id: string;
  key: string;
  section: 'Customer App' | 'Driver App' | 'Dispatcher' | 'Notifications';
  en: string;
  ar: string;
}

export interface BrandingData {
  primaryColor: string;
  accentColor: string;
  canvasColor: string;
  appTitle: string;
  taglineEn: string;
  taglineAr: string;
  emailFooter: string;
  useCompactLogo: boolean;
}

export interface PlatformTag {
  id: string;
  name: string;
  slug?: string;
  entity: 'Customer' | 'Driver' | 'Order';
  color: string;
  description: string;
  createdAt?: string;
}

export interface CustomFieldConfig {
  id: string;
  name: string;
  key: string;
  entity: 'Order' | 'Customer' | 'Driver';
  fieldType: 'Text' | 'Number' | 'Select' | 'Boolean' | 'JSON';
  stage?: string;
  tooltip?: string;
  showInTracking?: boolean;
  showInCustomerPortal?: boolean;
  locked?: boolean;
  required: boolean;
  options: string;
  active: boolean;
}

export type IntegrationCategoryId =
  | 'pos'
  | 'maps'
  | 'email'
  | 'messaging'
  | 'payment'
  | 'voip'
  | 'masking'
  | 'crm'
  | 'support'
  | 'accounting';

export type MapPlatformId = 'geocode' | 'android' | 'ios' | 'dispatcher' | 'web';

export interface IntegrationConnector {
  id: string;
  category: IntegrationCategoryId;
  name: string;
  description: string;
  connected: boolean;
  environment: 'Sandbox' | 'Production';
  endpointOrAccount: string;
  lastSyncedAt: string;
  brandColor?: string;
  badgeText?: string;
  webhookPath?: string;
}

export interface GatewayAccount {
  id: string;
  category: 'email' | 'messaging';
  name: string;
  maskedLabel: string;
  provider: string;
  isDefault: boolean;
  senderOrFrom: string;
  environment: 'Sandbox' | 'Production';
  lastUsedAt: string;
  active: boolean;
}

export interface PosAccountConnection {
  id: string;
  connectorId: string;
  posName: string;
  name: string;
  username: string;
  service: string;
  orderType: string;
  pickupAddress: string;
  vehicleType: string;
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Unpaid' | 'Pending';
  active: boolean;
}

export interface IntegrationLogEntry {
  id: string;
  category: IntegrationCategoryId;
  connector: string;
  event: string;
  status: 'Success' | 'Warning' | 'Error';
  timestamp: string;
  detail: string;
}

export interface ConsoleUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  groupId: string;
  voipLine: string;
  zoneScope: string;
  active: boolean;
  lastActive: string;
}

export type PermissionModuleKey =
  | 'dashboard'
  | 'orders'
  | 'drivers'
  | 'customers'
  | 'accounting'
  | 'operationSetup'
  | 'pricing'
  | 'comms'
  | 'settings';

export interface PermissionGroup {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  createdAt?: string;
  permissions: Record<PermissionModuleKey, { view: boolean; edit: boolean; delete: boolean }>;
}

export interface WhitelistEntry {
  id: string;
  role: 'Customer' | 'Driver';
  name: string;
  phone: string;
  username?: string;
  reason: string;
  addedAt: string;
  active: boolean;
}

export interface LanguageMessagesConfig {
  defaultLanguage: 'English' | 'Arabic';
  activeLanguages: ('English' | 'Arabic')[];
  driverWelcomeEn: string;
  trackOrderLinkEn: string;
  customerHomeTitleEn: string;
  driverWelcomeAr: string;
  trackOrderLinkAr: string;
  customerHomeTitleAr: string;
}

export interface PlatformSettingsStoreData {
  companyProfile: CompanyProfileData;
  projectSettings: ProjectSettingsData;
  appsConfig: AppsCustomizationData & {
    businessTypeActive?: boolean;
    businessSignupActive?: boolean;
    individualTypeActive?: boolean;
    individualSignupActive?: boolean;
    appleClientId?: string;
    appleTeamId?: string;
  };
  languageConfig: LanguageMessagesConfig;
  languageStrings: LanguageStringItem[];
  branding: BrandingData;
  tags: PlatformTag[];
  customFields: CustomFieldConfig[];
  integrations: IntegrationConnector[];
  mapPlatformAssignments: Record<MapPlatformId, string>;
  gatewayAccounts: GatewayAccount[];
  posConnections: PosAccountConnection[];
  integrationLogs: IntegrationLogEntry[];
  adminUsers: ConsoleUser[];
  permissionGroups: PermissionGroup[];
  securityWhitelist: WhitelistEntry[];
}

export const PERMISSION_MODULE_LABELS: Record<PermissionModuleKey, string> = {
  dashboard: 'Dashboard',
  orders: 'Orders & Dispatch',
  drivers: 'Drivers & Fleet',
  customers: 'Customers & Merchants',
  accounting: 'Accounting & Payouts',
  operationSetup: 'Operation Setup',
  pricing: 'Pricing & Rates',
  comms: 'Comms & Support',
  settings: 'Platform Settings & Access',
};

const ALL_TRUE = { view: true, edit: true, delete: true };
const VIEW_EDIT = { view: true, edit: true, delete: false };
const VIEW_ONLY = { view: true, edit: false, delete: false };
const NONE = { view: false, edit: false, delete: false };

export const INTEGRATION_CATEGORY_META: Record<
  IntegrationCategoryId,
  { title: string; titleAr: string; description: string }
> = {
  pos: {
    title: 'POS',
    titleAr: 'نقاط البيع',
    description: 'Sync online stores and restaurant point-of-sale orders into Mandoob.',
  },
  maps: {
    title: 'Map Services',
    titleAr: 'خدمات الخرائط',
    description: 'Choose geocoding, tiles, and ETA routing engines per platform.',
  },
  email: {
    title: 'Email Service',
    titleAr: 'خدمة البريد',
    description: 'Connect transactional email gateways for invoices, alerts, and digests.',
  },
  messaging: {
    title: 'Messaging Gateway',
    titleAr: 'بوابة الرسائل',
    description: 'SMS OTP and WhatsApp delivery notification providers.',
  },
  payment: {
    title: 'Payment Gateway',
    titleAr: 'بوابات الدفع',
    description: 'Online card payments, BenefitPay, and wallet top-up processors.',
  },
  voip: {
    title: 'VoIP',
    titleAr: 'الاتصال الصوتي',
    description: 'Browser-based dispatcher calling lines with call logging.',
  },
  masking: {
    title: 'Call Masking',
    titleAr: 'إخفاء الأرقام',
    description: 'Proxy driver and customer phone numbers privately during active trips.',
  },
  crm: {
    title: 'CRM',
    titleAr: 'أنظمة العملاء',
    description: 'Sync merchant accounts, leads, and delivery volume to your CRM.',
  },
  support: {
    title: 'Support',
    titleAr: 'برامج الدعم',
    description: 'Connect live chat widgets and external helpdesk ticketing.',
  },
  accounting: {
    title: 'Accounting',
    titleAr: 'برامج المحاسبة',
    description: 'Export invoices, VAT lines, and driver payouts to accounting software.',
  },
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettingsStoreData = {
  companyProfile: {
    legalName: 'Mandoob Logistics Co. W.L.L.',
    brandName: 'Mandoob Bahrain',
    crNumber: 'CR-148209-1',
    vatNumber: '200019483200002',
    website: 'https://mandoob.bh',
    privacyUrl: 'https://mandoob.bh/privacy',
    termsUrl: 'https://mandoob.bh/terms',
    address: 'Tower 2, Floor 8, Seef District, Manama, Kingdom of Bahrain',
    aboutEn:
      'Mandoob connects Bahrain merchants, hubs, and couriers on a single real-time last-mile operations platform.',
    aboutAr:
      'تربط منصة مندوب التجار ومراكز الفرز والسائقين في مملكة البحرين ضمن منصة تشغيل فورية موحدة.',
  },
  projectSettings: {
    webhookSecret: 'mnd_wh_9Xk2fL8pQ4vR7tB1',
    country: 'BH : Bahrain',
    callPrefix: '+',
    phoneCode: '973',
    currency: 'BHD : Bahraini Dinar',
    defaultWorkingTypeId: 'wt-freelance',
    defaultCustomerWithdrawRule: 'Standard Weekly (Net-3)',
    defaultZone: 'Manama',
    trackingLinkExpiryDays: 7,
    lengthUnit: 'Kilometer',
    lengthUnitFormat: 'Short',
    dateFormat: 'yyyy/MM/dd',
    timeFormat: '12h',
    commissionRoundStep: 0.005,
    promotionRoundStep: 0.005,
    orderPriceRoundStep: 0.005,
    customerPaymentValues: [5, 10, 20, 50, 100],
    driverPaymentValues: [5, 10, 20, 50, 100],
  },
  appsConfig: {
    customerSignupMode: 'OTP Verified',
    driverSignupMode: 'Self-Registration (Review)',
    maxDropoffsPerOrder: 5,
    allowGuestTracking: true,
    requireEmailOnSignup: true,
    socialLogins: { google: true, apple: true, facebook: false },
    minCustomerAppVersion: '3.4.0',
    minDriverAppVersion: '3.4.2',
    maintenanceMode: false,
    businessTypeActive: true,
    businessSignupActive: true,
    individualTypeActive: true,
    individualSignupActive: true,
    appleClientId: 'bh.mandoob.customer',
    appleTeamId: 'MND23354BH',
  },
  languageConfig: {
    defaultLanguage: 'English',
    activeLanguages: ['English', 'Arabic'],
    driverWelcomeEn: 'Welcome aboard Mandoob! Go online to receive nearby delivery requests.',
    trackOrderLinkEn: 'Track your order.',
    customerHomeTitleEn: 'Mandoob Express Delivery',
    driverWelcomeAr: 'مرحباً بك في مندوب! فعّل الاتصال لاستلام طلبات التوصيل القريبة.',
    trackOrderLinkAr: 'تتبع طلبك مباشرة.',
    customerHomeTitleAr: 'مندوب للتوصيل السريع',
  },
  languageStrings: [
    { id: 'ls-1', key: 'app.welcome_title', section: 'Customer App', en: 'Fast delivery across Bahrain', ar: 'توصيل سريع في جميع أنحاء البحرين' },
    { id: 'ls-2', key: 'driver.online_banner', section: 'Driver App', en: 'You are online and ready for offers', ar: 'أنت متصل وجاهز لاستقبال الطلبات' },
    { id: 'ls-3', key: 'dispatcher.empty_queue', section: 'Dispatcher', en: 'All orders are currently assigned', ar: 'جميع الطلبات تم تعيينها حالياً' },
    { id: 'ls-4', key: 'notif.order_delivered', section: 'Notifications', en: 'Your parcel has arrived safely', ar: 'وصل طردك بأمان' },
  ],
  branding: {
    primaryColor: '#001036',
    accentColor: '#7bfa00',
    canvasColor: '#f4f7fc',
    appTitle: 'Mandoob Operations',
    taglineEn: 'Last-mile delivery orchestrated across Bahrain',
    taglineAr: 'إدارة التوصيل السريع في مملكة البحرين',
    emailFooter: '© 2026 Mandoob Logistics Co. W.L.L. · Seef District, Bahrain',
    useCompactLogo: false,
  },
  tags: [
    { id: 'tag-1', name: 'VIP Merchant', slug: 'vip-merchant', entity: 'Customer', color: '#001036', description: 'Priority SLA and dedicated support', createdAt: '2026/12/10 09:15 AM' },
    { id: 'tag-2', name: 'Cold Chain', slug: 'cold-chain', entity: 'Order', color: '#0ea5e9', description: 'Temperature-sensitive handling required', createdAt: '2026/12/12 02:30 PM' },
    { id: 'tag-3', name: 'Fragile', slug: 'fragile', entity: 'Order', color: '#ef4444', description: 'Glass, flowers, or electronics care', createdAt: '2026/12/14 11:05 AM' },
    { id: 'tag-4', name: 'Top Performer', slug: 'top-performer', entity: 'Driver', color: '#10b981', description: '4.9+ rating and >97% acceptance', createdAt: '2026/12/16 04:40 PM' },
    { id: 'tag-5', name: 'COD Approved', slug: 'cod-approved', entity: 'Driver', color: '#f59e0b', description: 'Verified cash collection limit', createdAt: '2026/12/18 01:20 PM' },
  ],
  customFields: [
    { id: 'cf-meta', name: 'Meta Data', key: 'meta_data', entity: 'Order', fieldType: 'JSON', stage: 'Order creation', tooltip: '', showInTracking: false, showInCustomerPortal: false, locked: true, required: false, options: '', active: true },
    { id: 'cf-1', name: 'Package Temperature (°C)', key: 'pkg_temp_c', entity: 'Order', fieldType: 'Number', stage: 'Order creation', tooltip: 'Target transit temperature', showInTracking: true, showInCustomerPortal: true, required: false, options: '', active: true },
    { id: 'cf-2', name: 'Merchant Branch Code', key: 'branch_code', entity: 'Customer', fieldType: 'Text', stage: 'Registration', tooltip: 'Internal branch ID', showInTracking: false, showInCustomerPortal: true, required: true, options: '', active: true },
    { id: 'cf-3', name: 'Insulated Bag Size', key: 'bag_size', entity: 'Driver', fieldType: 'Select', stage: 'Onboarding', tooltip: 'Required for food & pharma', showInTracking: false, showInCustomerPortal: false, required: false, options: 'Small, Medium, XL', active: true },
    { id: 'cf-4', name: 'Requires Gate Pass', key: 'gate_pass', entity: 'Order', fieldType: 'Boolean', stage: 'Order creation', tooltip: 'Notify courier to carry ID', showInTracking: true, showInCustomerPortal: true, required: false, options: '', active: true },
  ],
  mapPlatformAssignments: {
    geocode: 'google',
    android: 'google',
    ios: 'google',
    dispatcher: 'osm',
    web: 'google',
  },
  gatewayAccounts: [
    {
      id: 'gw-em-1',
      category: 'email',
      name: 'Primary Gmail Relay',
      maskedLabel: '*****************',
      provider: 'gmail',
      isDefault: true,
      senderOrFrom: 'ops@mandoob.bh',
      environment: 'Production',
      lastUsedAt: '2026/12/23 11:45 AM',
      active: true,
    },
    {
      id: 'gw-msg-1',
      category: 'messaging',
      name: 'Twilio GCC SMS',
      maskedLabel: '*****************',
      provider: 'twilio',
      isDefault: true,
      senderOrFrom: 'MANDOOB',
      environment: 'Production',
      lastUsedAt: '2026/12/23 11:50 AM',
      active: true,
    },
  ],
  posConnections: [
    {
      id: 'pos-acc-1',
      connectorId: 'int-shopify',
      posName: 'Shopify',
      name: 'Mandoob Flagship Store',
      username: 'mandoob-bh.myshopify.com',
      service: 'Direct Delivery',
      orderType: 'Ondemand',
      pickupAddress: 'Seef District, Block 428, Manama',
      vehicleType: 'Car',
      paymentMethod: 'Card',
      paymentStatus: 'Paid',
      active: true,
    },
    {
      id: 'pos-acc-2',
      connectorId: 'int-foodics',
      posName: 'Foodics',
      name: 'Adliya Kitchen Branch #04',
      username: 'foodics_adliya_04',
      service: 'Express Food',
      orderType: 'Ondemand',
      pickupAddress: 'Road 3803, Block 338, Adliya',
      vehicleType: 'Bike',
      paymentMethod: 'Wallet',
      paymentStatus: 'Paid',
      active: true,
    },
  ],
  integrationLogs: [
    { id: 'ilog-1', category: 'pos', connector: 'Shopify', event: 'orders/create', status: 'Success', timestamp: '2026/12/23 11:40 AM', detail: 'Order #SHP-8841 imported into Manama Direct queue.' },
    { id: 'ilog-2', category: 'pos', connector: 'Foodics', event: 'order.ready', status: 'Success', timestamp: '2026/12/23 11:55 AM', detail: 'Branch #04 pickup auto-dispatched to nearest bike courier.' },
    { id: 'ilog-3', category: 'email', connector: 'gmail', event: 'invoice.sent', status: 'Success', timestamp: '2026/12/23 10:12 AM', detail: 'Monthly statement emailed to Fit Design.' },
    { id: 'ilog-4', category: 'messaging', connector: 'twilio', event: 'sms.otp', status: 'Success', timestamp: '2026/12/23 11:50 AM', detail: 'OTP delivered to +973 39•• ••20 (SID: SM8f21a).' },
    { id: 'ilog-5', category: 'messaging', connector: 'twilio', event: 'sms.status', status: 'Warning', timestamp: '2026/12/23 09:22 AM', detail: 'Carrier delay retry succeeded after 4.2s.' },
  ],
  integrations: [
    // POS (Full Onro 9-provider catalog)
    { id: 'int-cloudwaitress', category: 'pos', name: 'CloudWaitress', description: 'Restaurant online ordering webhook sync.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#ef4444', badgeText: 'CW', webhookPath: '/api/pos/cloudwaitress/webhook' },
    { id: 'int-shopify', category: 'pos', name: 'Shopify', description: 'Auto-dispatch paid Shopify orders.', connected: true, environment: 'Production', endpointOrAccount: 'mandoob-bh.myshopify.com', lastSyncedAt: '2026/12/23 11:40 AM', brandColor: '#16a34a', badgeText: 'S', webhookPath: '/api/pos/shopify/webhook' },
    { id: 'int-woo', category: 'pos', name: 'Woo Commerce (Webhook)', description: 'REST order sync for WordPress stores.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#7c3aed', badgeText: 'WC', webhookPath: '/api/pos/woocommerce/webhook' },
    { id: 'int-gloria', category: 'pos', name: 'GloriaFood', description: 'Direct menu pickup & delivery webhook.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#22c55e', badgeText: 'GF', webhookPath: '/api/pos/gloriafood/webhook' },
    { id: 'int-foodics', category: 'pos', name: 'Foodics', description: 'Cloud restaurant POS integration for GCC.', connected: true, environment: 'Production', endpointOrAccount: 'Branch Group #04', lastSyncedAt: '2026/12/23 11:55 AM', brandColor: '#6d28d9', badgeText: 'F', webhookPath: '/api/pos/foodics/webhook' },
    { id: 'int-foodhub', category: 'pos', name: 'FoodHub', description: 'Automated kitchen-to-courier dispatch.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#dc2626', badgeText: 'FH', webhookPath: '/api/pos/foodhub/webhook' },
    { id: 'int-orkestro', category: 'pos', name: 'Orkestro', description: 'Order orchestration & fleet routing.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0f172a', badgeText: 'OK', webhookPath: '/api/pos/orkestro/webhook' },
    { id: 'int-zapiet', category: 'pos', name: 'Zapiet', description: 'Shopify pickup, delivery & shipping slots.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0284c7', badgeText: 'ZP', webhookPath: '/api/pos/zapiet/webhook' },
    { id: 'int-tray', category: 'pos', name: 'Tray', description: 'Enterprise hospitality POS order bridge.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#1e3a8a', badgeText: 'TR', webhookPath: '/api/pos/tray/webhook' },
    // Maps
    { id: 'google', category: 'maps', name: 'Google', description: 'Geocoding, Places autocomplete & traffic ETA.', connected: true, environment: 'Production', endpointOrAccount: 'Bahrain Region Profile', lastSyncedAt: 'Active', brandColor: '#2563eb', badgeText: 'G' },
    { id: 'osm', category: 'maps', name: 'Open Street Map (OSM)', description: 'Cost-effective map tiles & fallback routing.', connected: true, environment: 'Production', endpointOrAccount: 'OSRM GCC Cluster', lastSyncedAt: 'Active', brandColor: '#16a34a', badgeText: 'OS' },
    { id: 'mandoob-map', category: 'maps', name: 'Mandoob map', description: 'Dedicated low-latency regional vector map engine.', connected: false, environment: 'Sandbox', endpointOrAccount: 'GCC Edge Tiles', lastSyncedAt: 'Never', brandColor: '#001036', badgeText: 'MM' },
    // Payment Gateways (Onro catalog + BenefitPay for Bahrain)
    { id: 'int-stripe', category: 'payment', name: 'Stripe', description: 'International cards & SaaS payouts.', connected: true, environment: 'Production', endpointOrAccount: 'acct_mnd_live', lastSyncedAt: '2026/12/23 11:20 AM', brandColor: '#635bff', badgeText: 'S' },
    { id: 'int-klarna', category: 'payment', name: 'Klarna', description: 'Buy-now-pay-later checkout option.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#f472b6', badgeText: 'K.' },
    { id: 'int-paypal', category: 'payment', name: 'Paypal', description: 'Global checkout wallet option.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#003087', badgeText: 'P' },
    { id: 'int-ipay88', category: 'payment', name: 'Ipay88', description: 'Southeast Asia regional payment gateway.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#ea580c', badgeText: '88' },
    { id: 'int-paydunya', category: 'payment', name: 'Paydunya', description: 'Digital wallets and card collection.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0284c7', badgeText: 'PD' },
    { id: 'int-jambopay', category: 'payment', name: 'Jambopay', description: 'Mobile money and card acquiring.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#dc2626', badgeText: 'JP' },
    { id: 'int-payu', category: 'payment', name: 'Payu', description: 'Emerging markets payment processing.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#65a30d', badgeText: 'PU' },
    { id: 'int-viva', category: 'payment', name: 'Viva Wallet', description: 'European acquiring & smart checkout.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#1e293b', badgeText: 'VW' },
    { id: 'int-jazzcash', category: 'payment', name: 'Jazz Cash', description: 'Mobile wallet top-ups and payouts.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#d97706', badgeText: 'JC' },
    { id: 'int-iotec', category: 'payment', name: 'ioTec', description: 'Instant mobile payment collection.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#2563eb', badgeText: 'iT' },
    { id: 'int-paymongo', category: 'payment', name: 'Paymongo', description: 'Cards and e-wallet checkout API.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#059669', badgeText: 'PM' },
    { id: 'int-tendepay', category: 'payment', name: 'TendePay', description: 'Merchant settlement gateway.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0f172a', badgeText: 'TP' },
    { id: 'int-razorpay', category: 'payment', name: 'Razorpay', description: 'UPI, cards & automated settlement links.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#1d4ed8', badgeText: 'R' },
    { id: 'int-paypro', category: 'payment', name: 'PayPro', description: 'Invoice links and bank transfers.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#4f46e5', badgeText: 'PP' },
    { id: 'int-exezine', category: 'payment', name: 'e-xezine', description: 'Multi-currency payment hub.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#84cc16', badgeText: 'EX' },
    { id: 'int-myfatoorah', category: 'payment', name: 'Myfatoorah', description: 'Multi-channel GCC invoice links.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0284c7', badgeText: 'MF' },
    { id: 'int-paymob', category: 'payment', name: 'Paymob', description: 'MENA cards & wallet acquiring.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0ea5e9', badgeText: 'PB' },
    { id: 'int-tap', category: 'payment', name: 'Tap', description: 'GCC cards, Apple Pay & recurring billing.', connected: true, environment: 'Production', endpointOrAccount: 'Entity: Mandoob WLL', lastSyncedAt: '2026/12/23 10:15 AM', brandColor: '#0f172a', badgeText: 'T' },
    { id: 'int-adyen', category: 'payment', name: 'Adyen', description: 'Enterprise global acquiring platform.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#16a34a', badgeText: 'A' },
    { id: 'int-bux', category: 'payment', name: 'Bux', description: 'Direct bank & OTC payment links.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#f97316', badgeText: 'BX' },
    { id: 'int-aba', category: 'payment', name: 'ABA PayWay', description: 'Instant QR and card gateway.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0369a1', badgeText: 'AB' },
    { id: 'int-network', category: 'payment', name: 'Network', description: 'Regional acquiring gateway.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0284c7', badgeText: 'N>' },
    { id: 'int-hitpay', category: 'payment', name: 'HitPay', description: 'No-code links and POS payments.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#334155', badgeText: 'HP' },
    { id: 'int-paytr', category: 'payment', name: 'PayTr', description: 'Virtual POS & installment checkout.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#1d4ed8', badgeText: 'PT' },
    { id: 'int-tami', category: 'payment', name: 'Tami', description: 'Quick card & wallet processing.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#475569', badgeText: 'tm' },
    { id: 'int-benefit', category: 'payment', name: 'BenefitPay', description: 'Instant Bahrain debit & QR wallet top-ups.', connected: true, environment: 'Production', endpointOrAccount: 'Merchant BH-9012', lastSyncedAt: '2026/12/23 11:20 AM', brandColor: '#dc2626', badgeText: 'BP' },
    // VoIP
    { id: 'int-vip-voip', category: 'voip', name: 'VIP Voip', description: 'In-console dispatcher calling lines with call logs.', connected: true, environment: 'Production', endpointOrAccount: '+973 1700 8821', lastSyncedAt: 'Active', brandColor: '#2563eb', badgeText: 'VV' },
    // Call Masking
    { id: 'int-mask-twilio', category: 'masking', name: 'Twilio', description: 'Private masked driver-customer calling proxy.', connected: true, environment: 'Production', endpointOrAccount: 'Pool: Bahrain (+973)', lastSyncedAt: 'Active', brandColor: '#ef4444', badgeText: 'TW' },
    // CRM
    { id: 'int-pipedrive', category: 'crm', name: 'Pipedrive', description: 'Lead-to-merchant onboarding pipeline.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#15803d', badgeText: 'p' },
    { id: 'int-hubspot', category: 'crm', name: 'Hubspot', description: 'Sync B2B merchant accounts & deal stages.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#f97316', badgeText: 'HS' },
    { id: 'int-zoho', category: 'crm', name: 'Zoho CRM', description: 'Automated account health sync.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#dc2626', badgeText: 'Z' },
    { id: 'int-copper', category: 'crm', name: 'Copper', description: 'Workspace-integrated CRM connector.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#db2777', badgeText: 'Co' },
    { id: 'int-freshsales', category: 'crm', name: 'Freshsales', description: 'Sales follow-up & merchant contacts.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#0284c7', badgeText: 'FS' },
    // Support
    { id: 'int-intercom', category: 'support', name: 'Intercom', description: 'Live chat widget & inbox sync.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#1d4ed8', badgeText: 'IC' },
    { id: 'int-zendesk', category: 'support', name: 'Zendesk', description: 'Sync escalated tickets to helpdesk.', connected: false, environment: 'Sandbox', endpointOrAccount: '', lastSyncedAt: 'Never', brandColor: '#065f46', badgeText: 'ZD' },
  ],
  adminUsers: [
    { id: 'usr-1', name: 'Tariq Al-Khalifa', email: 'ops@mandoob.bh', phone: '+973 3910 4420', groupId: 'grp-admin', voipLine: '+973 1700 8821', zoneScope: 'All Bahrain Zones', active: true, lastActive: 'Online now' },
    { id: 'usr-2', name: 'Noora Al-Zayani', email: 'noora@mandoob.bh', phone: '+973 3644 1280', groupId: 'grp-dispatch', voipLine: '+973 1700 8822', zoneScope: 'Manama, Seef District', active: true, lastActive: '12 mins ago' },
    { id: 'usr-3', name: 'Hassan Al-Arrayed', email: 'finance@mandoob.bh', phone: '+973 3988 5510', groupId: 'grp-finance', voipLine: '+973 1700 8825', zoneScope: 'All Bahrain Zones', active: true, lastActive: '1 hr ago' },
  ],
  permissionGroups: [
    {
      id: 'grp-admin',
      name: 'Super Admin',
      description: 'Full access across operations, finance, dispatch rules, and platform access.',
      isSystem: true,
      createdAt: '2025/08/24 07:18:54 PM',
      permissions: {
        dashboard: ALL_TRUE,
        orders: ALL_TRUE,
        drivers: ALL_TRUE,
        customers: ALL_TRUE,
        accounting: ALL_TRUE,
        operationSetup: ALL_TRUE,
        pricing: ALL_TRUE,
        comms: ALL_TRUE,
        settings: ALL_TRUE,
      },
    },
    {
      id: 'grp-dispatch',
      name: 'Dispatcher Lead',
      description: 'Manage live orders, driver assignments, and customer support tickets.',
      createdAt: '2025/10/12 10:30:00 AM',
      permissions: {
        dashboard: VIEW_ONLY,
        orders: VIEW_EDIT,
        drivers: VIEW_EDIT,
        customers: VIEW_ONLY,
        accounting: NONE,
        operationSetup: VIEW_ONLY,
        pricing: NONE,
        comms: VIEW_EDIT,
        settings: NONE,
      },
    },
    {
      id: 'grp-finance',
      name: 'Finance Controller',
      description: 'Manage invoices, payouts, customer balances, and pricing tariffs.',
      createdAt: '2025/11/04 02:15:20 PM',
      permissions: {
        dashboard: VIEW_ONLY,
        orders: VIEW_ONLY,
        drivers: VIEW_ONLY,
        customers: VIEW_EDIT,
        accounting: ALL_TRUE,
        operationSetup: NONE,
        pricing: VIEW_EDIT,
        comms: VIEW_ONLY,
        settings: NONE,
      },
    },
  ],
  securityWhitelist: [
    { id: 'wl-1', role: 'Customer', name: 'Fit Design QA Account', phone: '97333224573', reason: 'Internal merchant API & checkout testing', addedAt: '2026/12/10', active: true },
    { id: 'wl-2', role: 'Driver', name: 'Bilal Ahmed (Test)', phone: '+973 3600 1122', username: 'apple_test', reason: 'Bypass SMS OTP during staging driver app builds', addedAt: '2026/12/15', active: true },
  ],
};

function mergeIntegrations(saved?: IntegrationConnector[]): IntegrationConnector[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return DEFAULT_PLATFORM_SETTINGS.integrations;
  }
  const byId = new Map(saved.map((item) => [item.id, item]));
  return DEFAULT_PLATFORM_SETTINGS.integrations.map((def) => {
    const existing = byId.get(def.id);
    if (!existing) return def;
    return {
      ...def,
      connected: existing.connected,
      environment: existing.environment,
      endpointOrAccount: existing.endpointOrAccount,
      lastSyncedAt: existing.lastSyncedAt,
    };
  });
}

export function loadPlatformSettingsStore(): PlatformSettingsStoreData {
  if (typeof window === 'undefined') return DEFAULT_PLATFORM_SETTINGS;
  try {
    const raw = window.localStorage.getItem(PLATFORM_SETTINGS_KEY);
    if (!raw) return DEFAULT_PLATFORM_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PlatformSettingsStoreData>;
    return {
      companyProfile: parsed.companyProfile
        ? { ...DEFAULT_PLATFORM_SETTINGS.companyProfile, ...parsed.companyProfile }
        : DEFAULT_PLATFORM_SETTINGS.companyProfile,
      projectSettings: parsed.projectSettings
        ? {
            ...DEFAULT_PLATFORM_SETTINGS.projectSettings,
            ...parsed.projectSettings,
            customerPaymentValues: Array.isArray(parsed.projectSettings.customerPaymentValues)
              ? parsed.projectSettings.customerPaymentValues
              : DEFAULT_PLATFORM_SETTINGS.projectSettings.customerPaymentValues,
            driverPaymentValues: Array.isArray(parsed.projectSettings.driverPaymentValues)
              ? parsed.projectSettings.driverPaymentValues
              : DEFAULT_PLATFORM_SETTINGS.projectSettings.driverPaymentValues,
          }
        : DEFAULT_PLATFORM_SETTINGS.projectSettings,
      appsConfig: parsed.appsConfig
        ? {
            ...DEFAULT_PLATFORM_SETTINGS.appsConfig,
            ...parsed.appsConfig,
            socialLogins: {
              ...DEFAULT_PLATFORM_SETTINGS.appsConfig.socialLogins,
              ...(parsed.appsConfig.socialLogins ?? {}),
            },
          }
        : DEFAULT_PLATFORM_SETTINGS.appsConfig,
      languageConfig: parsed.languageConfig
        ? {
            ...DEFAULT_PLATFORM_SETTINGS.languageConfig,
            ...parsed.languageConfig,
            activeLanguages: Array.isArray(parsed.languageConfig.activeLanguages)
              ? parsed.languageConfig.activeLanguages
              : DEFAULT_PLATFORM_SETTINGS.languageConfig.activeLanguages,
          }
        : DEFAULT_PLATFORM_SETTINGS.languageConfig,
      languageStrings: Array.isArray(parsed.languageStrings)
        ? parsed.languageStrings
        : DEFAULT_PLATFORM_SETTINGS.languageStrings,
      branding: parsed.branding
        ? { ...DEFAULT_PLATFORM_SETTINGS.branding, ...parsed.branding }
        : DEFAULT_PLATFORM_SETTINGS.branding,
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.map((t) => ({
            ...t,
            slug:
              t.slug ||
              t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
            createdAt: t.createdAt || '2026/12/15 10:00 AM',
          }))
        : DEFAULT_PLATFORM_SETTINGS.tags,
      customFields: Array.isArray(parsed.customFields)
        ? parsed.customFields
        : DEFAULT_PLATFORM_SETTINGS.customFields,
      integrations: mergeIntegrations(parsed.integrations),
      mapPlatformAssignments: parsed.mapPlatformAssignments
        ? { ...DEFAULT_PLATFORM_SETTINGS.mapPlatformAssignments, ...parsed.mapPlatformAssignments }
        : DEFAULT_PLATFORM_SETTINGS.mapPlatformAssignments,
      gatewayAccounts: Array.isArray(parsed.gatewayAccounts)
        ? parsed.gatewayAccounts
        : DEFAULT_PLATFORM_SETTINGS.gatewayAccounts,
      posConnections: Array.isArray(parsed.posConnections)
        ? parsed.posConnections
        : DEFAULT_PLATFORM_SETTINGS.posConnections,
      integrationLogs: Array.isArray(parsed.integrationLogs)
        ? parsed.integrationLogs
        : DEFAULT_PLATFORM_SETTINGS.integrationLogs,
      adminUsers: Array.isArray(parsed.adminUsers)
        ? parsed.adminUsers
        : DEFAULT_PLATFORM_SETTINGS.adminUsers,
      permissionGroups: Array.isArray(parsed.permissionGroups)
        ? parsed.permissionGroups.map((g) => ({
            ...g,
            createdAt: g.createdAt || '2025/08/24 07:18:54 PM',
          }))
        : DEFAULT_PLATFORM_SETTINGS.permissionGroups,
      securityWhitelist: Array.isArray(parsed.securityWhitelist)
        ? parsed.securityWhitelist
        : DEFAULT_PLATFORM_SETTINGS.securityWhitelist,
    };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export function savePlatformSettingsStore(next: PlatformSettingsStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLATFORM_SETTINGS_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota errors
  }
}
