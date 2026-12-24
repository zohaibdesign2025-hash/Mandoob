export const COMMS_STORAGE_KEY = 'mandoob_comms_data_v1';
const SYNC_EVENT = 'mandoob-comms-sync';

export interface BroadcastMessage {
  id: string;
  audience: 'Customer' | 'Driver';
  recipientLabel: string; // 'All Customers' or specific name/phone
  channel: 'Push' | 'SMS' | 'In-App';
  title: string;
  body: string;
  sentAt: string;
  deliveredCount: number;
  status: 'Sent' | 'Scheduled';
}

export interface TicketReply {
  id: string;
  sender: 'Agent' | 'Requester';
  author: string;
  text: string;
  time: string;
}

export interface SupportTicket {
  id: string;
  code: string;
  audience: 'Customer' | 'Driver';
  requesterName: string;
  requesterPhone: string;
  subject: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved';
  orderCode?: string;
  createdAt: string;
  replies: TicketReply[];
}

export interface SupportSubject {
  id: string;
  audience: 'Customer' | 'Driver' | 'Both';
  title: string;
  slaHours: number;
  active: boolean;
}

export interface SocialContactInfo {
  supportPhone: string;
  driverSupportPhone?: string;
  whatsappLink: string;
  driverSupportChatUrl?: string;
  customerSupportChatUrl?: string;
  driverTutorialsUrl?: string;
  supportEmail: string;
  websiteUrl: string;
  faqUrl: string;
  instagramUrl: string;
  xUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  officeHours: string;
}

export interface RecipientAgentConfig {
  enabled: boolean;
  assistantName: string;
  tone: 'Friendly' | 'Formal' | 'Concise';
  languages: ('en' | 'ar')[];
  channels: {
    whatsapp: boolean;
    trackingLink: boolean;
    sms: boolean;
  };
  allowedActions: {
    shareLiveEta: boolean;
    confirmAddressPin: boolean;
    rescheduleWindow: boolean;
    answerCodTotal: boolean;
    reportIssue: boolean;
  };
  greetingEn: string;
  greetingAr: string;
  escalationKeywords: string;
  activeHours: string;
  autoHandoffAfterTurns: number;
}

export interface NotificationTemplate {
  id: string;
  channel: 'sms' | 'email' | 'push';
  eventKey: string;
  label: string;
  recipient: string;
  section?: 'Orders' | 'Drivers' | 'Customers' | 'Invoices';
  trigger?: string;
  orderType?: string;
  service?: string;
  vehicleType?: string;
  customerTags?: string;
  subject?: string;
  body: string;
  enabled: boolean;
  soundEnabled?: boolean;
}

export interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  secret: string;
  recipient?: string;
  section?: 'Orders' | 'Drivers' | 'Customers';
  trigger?: string;
  orderType?: string;
  service?: string;
  vehicleType?: string;
  customerTags?: string;
  events: string[];
  active: boolean;
  lastStatus: 'Healthy' | 'Pending' | 'Failed';
  lastTriggeredAt: string;
}

export interface QuickChatMessage {
  id: string;
  role: 'Driver' | 'Customer';
  textEn: string;
  textAr: string;
  priority?: number;
  language?: 'en' | 'ar';
  active: boolean;
}

export interface CommsLogEntry {
  id: string;
  channel: 'sms' | 'email' | 'push' | 'webhook';
  ruleName: string;
  recipient: string;
  status: 'Delivered' | 'Queued' | 'Failed';
  timestamp: string;
  detail: string;
}

export interface CommsStoreData {
  messages: BroadcastMessage[];
  tickets: SupportTicket[];
  subjects: SupportSubject[];
  socialContact: SocialContactInfo;
  recipientAgent: RecipientAgentConfig;
  templates: NotificationTemplate[];
  webhooks: WebhookEndpoint[];
  quickMessages: QuickChatMessage[];
  logs: CommsLogEntry[];
}

export const WEBHOOK_EVENTS = [
  'order.created',
  'order.assigned',
  'order.picked_up',
  'order.delivered',
  'order.failed',
  'order.canceled',
  'driver.status_changed',
  'invoice.issued',
  'withdraw.approved',
];

export const DEFAULT_COMMS_DATA: CommsStoreData = {
  messages: [
    {
      id: 'msg-1',
      audience: 'Driver',
      recipientLabel: 'All Active Drivers',
      channel: 'Push',
      title: 'Friday Peak Bonus Active',
      body: 'Earn +0.400 BHD per completed delivery between 17:00 and 21:00 in Manama & Seef.',
      sentAt: '2026/12/23 09:30 AM',
      deliveredCount: 42,
      status: 'Sent',
    },
    {
      id: 'msg-2',
      audience: 'Customer',
      recipientLabel: 'All Business Merchants',
      channel: 'SMS',
      title: 'Weekend Cutoff Notice',
      body: 'Same-day hub consolidation closes at 18:00 this Friday. On-Demand remains 24/7.',
      sentAt: '2026/12/22 04:15 PM',
      deliveredCount: 18,
      status: 'Sent',
    },
    {
      id: 'msg-3',
      audience: 'Driver',
      recipientLabel: 'Bilal Ahmed (+973 3600 1122)',
      channel: 'In-App',
      title: 'CPR Renewal Reminder',
      body: 'Please upload your updated CPR card under Profile Documents before month end.',
      sentAt: '2026/12/21 11:05 AM',
      deliveredCount: 1,
      status: 'Sent',
    },
  ],
  tickets: [
    {
      id: 'tkt-1',
      code: 'SUP-1042',
      audience: 'Customer',
      requesterName: 'Al-Zain Pharmacy',
      requesterPhone: '+973 1722 4410',
      subject: 'Late pickup / ETA inquiry',
      priority: 'High',
      status: 'Open',
      orderCode: '5837657',
      createdAt: '2026/12/23 10:12 AM',
      replies: [
        {
          id: 'rep-1',
          sender: 'Requester',
          author: 'Al-Zain Pharmacy',
          text: 'Order #5837657 has been waiting for a courier for 15 minutes. Can you prioritize dispatch?',
          time: '10:12 AM',
        },
      ],
    },
    {
      id: 'tkt-2',
      code: 'SUP-1041',
      audience: 'Customer',
      requesterName: 'Fit Design',
      requesterPhone: '+973 3322 4573',
      subject: 'Invoice or wallet discrepancy',
      priority: 'Normal',
      status: 'In Progress',
      createdAt: '2026/12/22 03:40 PM',
      replies: [
        {
          id: 'rep-2',
          sender: 'Requester',
          author: 'Fit Design',
          text: 'Please clarify why BHD 3.400 is still showing under Blocked Balance after delivery.',
          time: '03:40 PM',
        },
        {
          id: 'rep-3',
          sender: 'Agent',
          author: 'Tariq Al-Khalifa',
          text: 'Checking the settlement ledger now — we will release the hold as soon as POD is verified.',
          time: '04:05 PM',
        },
      ],
    },
    {
      id: 'tkt-3',
      code: 'SUP-1040',
      audience: 'Driver',
      requesterName: 'Omar Farooq',
      requesterPhone: '+973 3911 8842',
      subject: 'Withdrawal payout timing',
      priority: 'Normal',
      status: 'Open',
      createdAt: '2026/12/23 08:25 AM',
      replies: [
        {
          id: 'rep-4',
          sender: 'Requester',
          author: 'Omar Farooq',
          text: 'When will my BBK withdrawal request from yesterday be credited?',
          time: '08:25 AM',
        },
      ],
    },
    {
      id: 'tkt-4',
      code: 'SUP-1039',
      audience: 'Driver',
      requesterName: 'Bilal Ahmed',
      requesterPhone: '+973 3600 1122',
      subject: 'App GPS / navigation issue',
      priority: 'Low',
      status: 'Resolved',
      createdAt: '2026/12/20 06:10 PM',
      replies: [
        {
          id: 'rep-5',
          sender: 'Requester',
          author: 'Bilal Ahmed',
          text: 'Amwaj Lagoon pin was slightly offset from the security gate.',
          time: '06:10 PM',
        },
        {
          id: 'rep-6',
          sender: 'Agent',
          author: 'Tariq Al-Khalifa',
          text: 'Updated the Amwaj service point coordinates. Thank you for flagging this!',
          time: '06:32 PM',
        },
      ],
    },
  ],
  subjects: [
    { id: 'sub-1', audience: 'Customer', title: 'Late pickup / ETA inquiry', slaHours: 1, active: true },
    { id: 'sub-2', audience: 'Customer', title: 'Invoice or wallet discrepancy', slaHours: 4, active: true },
    { id: 'sub-3', audience: 'Customer', title: 'Damaged or missing parcel', slaHours: 2, active: true },
    { id: 'sub-4', audience: 'Driver', title: 'Withdrawal payout timing', slaHours: 8, active: true },
    { id: 'sub-5', audience: 'Driver', title: 'App GPS / navigation issue', slaHours: 4, active: true },
    { id: 'sub-6', audience: 'Both', title: 'Account verification & documents', slaHours: 12, active: true },
  ],
  socialContact: {
    supportPhone: '+973 1700 8821',
    driverSupportPhone: '+973 1700 8822',
    whatsappLink: 'https://wa.me/97317008821',
    driverSupportChatUrl: 'https://wa.me/97317008822',
    customerSupportChatUrl: 'https://wa.me/97317008821',
    driverTutorialsUrl: '',
    supportEmail: 'support@mandoob.bh',
    websiteUrl: 'https://mandoob.bh',
    faqUrl: 'https://mandoob.bh/help',
    instagramUrl: 'https://instagram.com/mandoob.bh',
    xUrl: 'https://x.com/mandoob_bh',
    linkedinUrl: 'https://linkedin.com/company/mandoob-bh',
    facebookUrl: '',
    officeHours: 'Daily 08:00 – 23:00 AST (Dispatch 24/7)',
  },
  recipientAgent: {
    enabled: true,
    assistantName: 'Mandoob Tracking Helper',
    tone: 'Friendly',
    languages: ['en', 'ar'],
    channels: {
      whatsapp: true,
      trackingLink: true,
      sms: false,
    },
    allowedActions: {
      shareLiveEta: true,
      confirmAddressPin: true,
      rescheduleWindow: true,
      answerCodTotal: true,
      reportIssue: true,
    },
    greetingEn:
      'Hello! I can share your live courier ETA, confirm your building pin, or help adjust your delivery time.',
    greetingAr:
      'مرحباً! يمكنني تزويدك بوقت الوصول المباشر للمندوب، تأكيد موقع العنوان، أو تعديل وقت التسليم.',
    escalationKeywords: 'damaged, refund, urgent, complaint, manager, تالف, استرجاع, شكوى',
    activeHours: '07:00 – 23:30 Daily',
    autoHandoffAfterTurns: 4,
  },
  templates: [
    // SMS
    {
      id: 'tpl-sms-1',
      channel: 'sms',
      eventKey: 'order.created',
      label: 'Order Confirmed',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Created',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      body: 'Mandoob: Your order #{order_code} is confirmed. Track live: {tracking_url}',
      enabled: true,
    },
    {
      id: 'tpl-sms-2',
      channel: 'sms',
      eventKey: 'order.assigned',
      label: 'Driver Assigned',
      recipient: 'Business customer',
      section: 'Orders',
      trigger: 'Assigned',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      body: 'Mandoob: Courier {driver_name} is on the way for #{order_code}. ETA {eta_min} min.',
      enabled: true,
    },
    {
      id: 'tpl-sms-3',
      channel: 'sms',
      eventKey: 'order.delivered',
      label: 'Order Delivered',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Done',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      body: 'Mandoob: Order #{order_code} has been delivered. Thank you for shipping with us!',
      enabled: true,
    },
    {
      id: 'tpl-sms-4',
      channel: 'sms',
      eventKey: 'order.failed',
      label: 'Delivery Attempt Failed',
      recipient: 'Business customer',
      section: 'Orders',
      trigger: 'Failed',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      body: 'Mandoob: Attempt failed for #{order_code} ({reason}). Reply or track: {tracking_url}',
      enabled: false,
    },
    // Email (matching Onro Email rules table)
    {
      id: 'tpl-em-1',
      channel: 'email',
      eventKey: 'order.created',
      label: 'Order Notification',
      recipient: 'Business customer',
      section: 'Orders',
      trigger: 'Created',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Order #{order_code} Created — Mandoob Bahrain',
      body: 'Your delivery order #{order_code} has been created and queued for dispatch.',
      enabled: true,
    },
    {
      id: 'tpl-em-2',
      channel: 'email',
      eventKey: 'order.created',
      label: 'Order Notification',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Created',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Order #{order_code} Confirmed',
      body: 'Hi {customer_name}, track your parcel live at {tracking_url}.',
      enabled: true,
    },
    {
      id: 'tpl-em-3',
      channel: 'email',
      eventKey: 'order.delivered',
      label: 'Complete Order',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Done',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Order #{order_code} Delivered',
      body: 'Your order #{order_code} has been successfully delivered.',
      enabled: true,
    },
    {
      id: 'tpl-em-4',
      channel: 'email',
      eventKey: 'order.delivered',
      label: 'Complete Order',
      recipient: 'Business customer',
      section: 'Orders',
      trigger: 'Done',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Delivery Completed — #{order_code}',
      body: 'Merchant order #{order_code} was completed with POD recorded.',
      enabled: true,
    },
    // Push
    {
      id: 'tpl-pu-1',
      channel: 'push',
      eventKey: 'offer.new',
      label: 'New Delivery Offer',
      recipient: 'Driver',
      section: 'Orders',
      trigger: 'Offer sent',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: '-',
      subject: 'New Job #{order_code}',
      body: 'Pickup in {pickup_zone} · Payout {driver_payout}. Tap within {response_sec}s to accept.',
      enabled: true,
      soundEnabled: true,
    },
    {
      id: 'tpl-pu-2',
      channel: 'push',
      eventKey: 'order.picked_up',
      label: 'Parcel Picked Up',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Picked up',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Courier on the way!',
      body: '{driver_name} picked up #{order_code}. Follow live on the map.',
      enabled: true,
      soundEnabled: true,
    },
    {
      id: 'tpl-pu-3',
      channel: 'push',
      eventKey: 'order.arriving',
      label: 'Driver Arriving Soon',
      recipient: 'Individual customer',
      section: 'Orders',
      trigger: 'Arriving',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      subject: 'Arriving in 3 minutes',
      body: 'Please be ready at your drop-off location for order #{order_code}.',
      enabled: true,
      soundEnabled: false,
    },
  ],
  webhooks: [
    {
      id: 'whk-1',
      name: 'n8n New Order',
      url: 'https://hooks.mandoob.bh/n8n/orders',
      secret: 'whsec_mnd_98a4f2c10e77',
      recipient: 'Custom',
      section: 'Orders',
      trigger: 'Created',
      orderType: 'Ondemand',
      service: 'All',
      vehicleType: 'All',
      customerTags: 'All',
      events: ['order.created', 'order.delivered', 'order.failed'],
      active: true,
      lastStatus: 'Healthy',
      lastTriggeredAt: '2026/12/23 11:42 AM',
    },
    {
      id: 'whk-2',
      name: 'On Duty',
      url: 'https://erp.partner.bh/api/mandoob-driver-status',
      secret: 'whsec_erp_41b9d8e22c03',
      recipient: 'Custom',
      section: 'Drivers',
      trigger: 'Get online',
      orderType: '-',
      service: '-',
      vehicleType: '-',
      customerTags: '-',
      events: ['driver.status_changed'],
      active: true,
      lastStatus: 'Healthy',
      lastTriggeredAt: '2026/12/22 05:10 PM',
    },
  ],
  quickMessages: [
    {
      id: 'qm-1',
      role: 'Customer',
      textEn: 'Thank you!',
      textAr: 'شكراً لك!',
      priority: 5,
      language: 'en',
      active: true,
    },
    {
      id: 'qm-2',
      role: 'Driver',
      textEn: 'No answer',
      textAr: 'لا يوجد رد',
      priority: 4,
      language: 'en',
      active: true,
    },
    {
      id: 'qm-3',
      role: 'Driver',
      textEn: "I'm downstairs",
      textAr: 'أنا بالأسفل عند المدخل',
      priority: 2,
      language: 'en',
      active: true,
    },
    {
      id: 'qm-4',
      role: 'Customer',
      textEn: 'Call when outside',
      textAr: 'اتصل عند الوصول للخارج',
      priority: 2,
      language: 'en',
      active: true,
    },
    {
      id: 'qm-5',
      role: 'Driver',
      textEn: 'Arriving in a few moments',
      textAr: 'سأصل خلال لحظات',
      priority: 1,
      language: 'en',
      active: true,
    },
    {
      id: 'qm-6',
      role: 'Customer',
      textEn: 'Are you on the way?',
      textAr: 'هل أنت في الطريق؟',
      priority: 1,
      language: 'en',
      active: true,
    },
  ],
  logs: [
    { id: 'clog-1', channel: 'email', ruleName: 'Order Notification', recipient: 'ops@fitdesign.bh', status: 'Delivered', timestamp: '2026/12/23 11:44 AM', detail: 'SMTP 250 OK (order #5837657)' },
    { id: 'clog-2', channel: 'webhook', ruleName: 'n8n New Order', recipient: 'hooks.mandoob.bh', status: 'Delivered', timestamp: '2026/12/23 11:42 AM', detail: 'HTTP 200 OK · 142ms' },
    { id: 'clog-3', channel: 'sms', ruleName: 'Order Confirmed', recipient: '+973 3910 4420', status: 'Delivered', timestamp: '2026/12/23 11:40 AM', detail: 'Twilio SID SM940ab' },
    { id: 'clog-4', channel: 'push', ruleName: 'New Delivery Offer', recipient: 'Bilal Ahmed', status: 'Delivered', timestamp: '2026/12/23 11:38 AM', detail: 'FCM accepted (sound: on)' },
    { id: 'clog-5', channel: 'webhook', ruleName: 'On Duty', recipient: 'erp.partner.bh', status: 'Delivered', timestamp: '2026/12/23 10:55 AM', detail: 'HTTP 200 OK · driver online' },
  ],
};

export function loadCommsStore(): CommsStoreData {
  if (typeof window === 'undefined') return DEFAULT_COMMS_DATA;
  try {
    const raw = window.localStorage.getItem(COMMS_STORAGE_KEY);
    if (!raw) return DEFAULT_COMMS_DATA;
    const parsed = JSON.parse(raw) as Partial<CommsStoreData>;
    return {
      messages: Array.isArray(parsed.messages) ? parsed.messages : DEFAULT_COMMS_DATA.messages,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : DEFAULT_COMMS_DATA.tickets,
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : DEFAULT_COMMS_DATA.subjects,
      socialContact: parsed.socialContact
        ? { ...DEFAULT_COMMS_DATA.socialContact, ...parsed.socialContact }
        : DEFAULT_COMMS_DATA.socialContact,
      recipientAgent: parsed.recipientAgent
        ? {
            ...DEFAULT_COMMS_DATA.recipientAgent,
            ...parsed.recipientAgent,
            channels: {
              ...DEFAULT_COMMS_DATA.recipientAgent.channels,
              ...(parsed.recipientAgent.channels ?? {}),
            },
            allowedActions: {
              ...DEFAULT_COMMS_DATA.recipientAgent.allowedActions,
              ...(parsed.recipientAgent.allowedActions ?? {}),
            },
          }
        : DEFAULT_COMMS_DATA.recipientAgent,
      templates: Array.isArray(parsed.templates)
        ? parsed.templates.map((t) => ({
            ...t,
            section: t.section ?? 'Orders',
            trigger: t.trigger ?? t.eventKey,
            orderType: t.orderType ?? 'Ondemand',
            service: t.service ?? 'All',
            vehicleType: t.vehicleType ?? 'All',
            customerTags: t.customerTags ?? 'All',
          }))
        : DEFAULT_COMMS_DATA.templates,
      webhooks: Array.isArray(parsed.webhooks)
        ? parsed.webhooks.map((w) => ({
            ...w,
            recipient: w.recipient ?? 'Custom',
            section: w.section ?? 'Orders',
            trigger: w.trigger ?? w.events[0] ?? 'Created',
            orderType: w.orderType ?? 'Ondemand',
            service: w.service ?? 'All',
            vehicleType: w.vehicleType ?? 'All',
            customerTags: w.customerTags ?? 'All',
          }))
        : DEFAULT_COMMS_DATA.webhooks,
      quickMessages: Array.isArray(parsed.quickMessages)
        ? parsed.quickMessages.map((q, idx) => ({
            ...q,
            priority: q.priority ?? Math.max(1, 6 - idx),
            language: q.language ?? 'en',
          }))
        : DEFAULT_COMMS_DATA.quickMessages,
      logs: Array.isArray(parsed.logs) ? parsed.logs : DEFAULT_COMMS_DATA.logs,
    };
  } catch {
    return DEFAULT_COMMS_DATA;
  }
}

export function saveCommsStore(next: CommsStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COMMS_STORAGE_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota errors
  }
}
