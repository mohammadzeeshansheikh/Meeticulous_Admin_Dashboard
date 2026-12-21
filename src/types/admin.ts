export type DateRangeOption = 'launch' | '30d' | '7d';

export type ChartPeriod = 'weekly' | 'monthly' | 'quarterly';

export type BookingStatus = 'Completed' | 'Pending' | 'Cancelled' | 'Refunded';

export type AccountCategory = 'Asset' | 'Liability' | 'Revenue' | 'Tax' | 'Contra-Revenue';

export interface JournalLine {
  accountCode: string;
  accountName: string;
  category: AccountCategory;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  entryType: 'Settlement' | 'Refund' | 'Payout';
  lines: JournalLine[];
}

export interface PayoutBatch {
  id: string;
  host: string;
  rail: 'Razorpay IMPS' | 'Razorpay NEFT';
  scheduledDate: string;
  amount: number;
  bookingsCount: number;
  status: 'Pending Approval' | 'Settled' | 'Scheduled';
}

export interface BookingRecord {
  id: string;
  title: string;
  host: string;
  guest: string;
  date: string;
  amountNum: number;
  amountLabel: string;
  status: BookingStatus;
  isTest: boolean;
  rangeBucket: '7d' | '30d' | 'launch';
  refundedAmount?: number;
  refundMode?: 'policy' | 'full';
}

export interface HostRecord {
  id: string;
  name: string;
  handle: string;
  plan: 'Starter' | 'PRO';
  verified: boolean;
  servicesCount: number;
  bookingsCount: number;
  joinedDate: string;
  email: string;
}

export interface QueueGroup {
  id: 'emails' | 'notifs' | 'kyc';
  title: string;
  subtitle: string;
  count: number;
  severity: 'danger' | 'warning';
  details: string[];
  actionLabel: string;
  resolved: boolean;
}

export type DrawerMode =
  | { type: 'closed' }
  | { type: 'info'; title: string; subtitle: string; items: string[]; actionLabel: string; actionPath?: string; onAction?: () => void }
  | { type: 'booking'; bookingId: string }
  | { type: 'refund'; bookingId?: string }
  | { type: 'host'; hostId: string }
  | { type: 'hosts'; title: string; subtitle: string }
  | { type: 'add-host' }
  | { type: 'send-campaign' }
  | { type: 'settings' };

export interface CardDetailField {
  label: string;
  value: string | number;
  tone?: 'default' | 'brand' | 'green' | 'danger' | 'mono';
}

export interface CardDetailChartPoint {
  name: string;
  value: number;
  color?: string;
}

export interface CardDetailData {
  title: string;
  subtitle?: string;
  badge?: string;
  badgeTone?: 'brand' | 'green' | 'danger' | 'neutral';
  icon?: string;
  imageSrc?: string;
  metricValue?: string | number;
  metricCaption?: string;
  tone?: 'default' | 'green' | 'danger' | 'brand';
  description?: string;
  fields?: CardDetailField[];
  chartData?: CardDetailChartPoint[];
  bullets?: string[];
  quickActionsLabel?: string;
  quickActions?: { label: string; active?: boolean; onClick: () => void }[];
  actionLabel?: string;
  actionPath?: string;
  onAction?: () => void;
}

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
  duration: number;
  leaving: boolean;
  count: number;
  version: number;
}

