export const FINANCE_STORAGE_KEY = 'mandoob_finance_data_v1';

export interface WithdrawRequest {
  id: string;
  code: string;
  ownerId: string;
  ownerName: string;
  role: 'Driver' | 'Customer';
  bankName: string;
  iban: string;
  amount: number;
  fee: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
}

export interface InvoiceCycleRule {
  id: string;
  name: string;
  cycle: 'Weekly' | 'Bi-Weekly' | 'Monthly';
  dueDays: number;
  vatPercent: number;
  autoIssue: boolean;
  active: boolean;
  createdAt?: string;
  invoiceStart?: string;
  invoiceEnd?: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'Percent' | 'Fixed BHD';
  value: number;
  maxDiscount: number;
  firstNOrders: number;
  activeForFirstOrders?: boolean;
  startDate?: string;
  validUntil: string;
  usedCount: number;
  active: boolean;
}

export interface CustomerWithdrawRules {
  flatFee: number;
  percentFee: number;
  minAmount: number;
  maxAmount: number;
  autoApproveUnder: number;
  settlementSla: string;
}

export interface FinanceStoreData {
  withdrawals: WithdrawRequest[];
  invoiceRules: InvoiceCycleRule[];
  promotions: PromoCode[];
  customerWithdrawRules: CustomerWithdrawRules;
}

const DEFAULT_FINANCE: FinanceStoreData = {
  withdrawals: [
    {
      id: 'wdr-1',
      code: 'WD-2026-881',
      ownerId: 'drv-3',
      ownerName: 'Rashid Kanoo',
      role: 'Driver',
      bankName: 'Al Salam Bank',
      iban: 'BH88ALSAB00000044556611',
      amount: 25.0,
      fee: 0.5,
      status: 'Pending',
      requestedAt: '2026/12/23 2:10 PM',
    },
    {
      id: 'wdr-2',
      code: 'WD-2026-879',
      ownerId: 'drv-2',
      ownerName: 'Faisal Al-Haddad',
      role: 'Driver',
      bankName: 'NBB',
      iban: 'BH29NBOB00000099887766',
      amount: 15.0,
      fee: 0,
      status: 'Approved',
      requestedAt: '2026/12/22 4:40 PM',
    },
    {
      id: 'wdr-3',
      code: 'WD-2026-882',
      ownerId: 'cust-fit-design',
      ownerName: 'Fit Design',
      role: 'Customer',
      bankName: 'NBB',
      iban: 'BH61NBOB00000044112233',
      amount: 120.0,
      fee: 1.0,
      status: 'Pending',
      requestedAt: '2026/12/23 11:20 AM',
    },
  ],
  invoiceRules: [
    { id: 'ir-1', name: 'Weekly Net-7', cycle: 'Weekly', dueDays: 7, vatPercent: 10, autoIssue: true, active: true, createdAt: '2026/01/10 09:30:00 AM', invoiceStart: 'Sunday', invoiceEnd: 'Saturday' },
    { id: 'ir-2', name: 'Bi-Weekly Net-10', cycle: 'Bi-Weekly', dueDays: 10, vatPercent: 10, autoIssue: true, active: true, createdAt: '2026/02/14 11:15:20 AM', invoiceStart: '1st / 15th', invoiceEnd: '14th / End' },
    { id: 'ir-3', name: 'Monthly Net-15', cycle: 'Monthly', dueDays: 15, vatPercent: 10, autoIssue: false, active: true, createdAt: '2026/03/01 02:45:12 PM', invoiceStart: '1st of month', invoiceEnd: 'Last day' },
    { id: 'ir-4', name: 'Monthly Net-30', cycle: 'Monthly', dueDays: 30, vatPercent: 10, autoIssue: false, active: false, createdAt: '2026/04/05 04:10:08 PM', invoiceStart: '1st of month', invoiceEnd: 'Last day' },
  ],
  promotions: [
    { id: 'pr-1', code: 'MANDOOB10', discountType: 'Percent', value: 10, maxDiscount: 3.0, firstNOrders: 3, activeForFirstOrders: true, startDate: '2026-01-01', validUntil: '2027-03-31', usedCount: 142, active: true },
    { id: 'pr-2', code: 'FIRSTDROP', discountType: 'Fixed BHD', value: 1.5, maxDiscount: 1.5, firstNOrders: 1, activeForFirstOrders: true, startDate: '2026-02-01', validUntil: '2027-01-31', usedCount: 89, active: true },
    { id: 'pr-3', code: 'EIDEXPRESS', discountType: 'Percent', value: 15, maxDiscount: 5.0, firstNOrders: 0, activeForFirstOrders: false, startDate: '2026-03-15', validUntil: '2026-12-31', usedCount: 54, active: false },
  ],
  customerWithdrawRules: {
    flatFee: 1.0,
    percentFee: 0.5,
    minAmount: 10.0,
    maxAmount: 5000.0,
    autoApproveUnder: 50.0,
    settlementSla: '2 business days (Benefit / Fawri+)',
  },
};

export function loadFinanceStore(): FinanceStoreData {
  if (typeof window === 'undefined') return DEFAULT_FINANCE;
  try {
    const raw = window.localStorage.getItem(FINANCE_STORAGE_KEY);
    if (!raw) return DEFAULT_FINANCE;
    const parsed = JSON.parse(raw) as Partial<FinanceStoreData>;
    return {
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : DEFAULT_FINANCE.withdrawals,
      invoiceRules: Array.isArray(parsed.invoiceRules) ? parsed.invoiceRules : DEFAULT_FINANCE.invoiceRules,
      promotions: Array.isArray(parsed.promotions) ? parsed.promotions : DEFAULT_FINANCE.promotions,
      customerWithdrawRules: parsed.customerWithdrawRules
        ? { ...DEFAULT_FINANCE.customerWithdrawRules, ...parsed.customerWithdrawRules }
        : DEFAULT_FINANCE.customerWithdrawRules,
    };
  } catch {
    return DEFAULT_FINANCE;
  }
}

export function saveFinanceStore(next: FinanceStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FINANCE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
}
