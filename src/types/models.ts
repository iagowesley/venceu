export type CategoryId =
  | 'bills'
  | 'subscriptions'
  | 'documents'
  | 'insurance'
  | 'warranties'
  | 'health'
  | 'groceries'
  | 'vehicle'
  | 'other';

export type RecurrenceId = 'none' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type ReminderId =
  | 'same_day'
  | '1_day'
  | '3_days'
  | '7_days'
  | '15_days'
  | '30_days';

export type ThemePreference = 'system' | 'light' | 'dark';

export type PlanTier = 'free' | 'plus';
export type BillingCycle = 'monthly' | 'yearly';

export const FREE_PLAN_MAX_ITEMS = 20;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  onboardingCompleted: boolean;
  notificationsEnabled: boolean;
  theme: ThemePreference;
  focusCategories: CategoryId[];
  defaultReminders: ReminderId[];
  planTier: PlanTier;
  billingCycle: BillingCycle | null;
  planRenewsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpirationRecord {
  id: string;
  title: string;
  category: CategoryId;
  dueDate: Date;
  amount: number | null;
  recurrence: RecurrenceId;
  reminders: ReminderId[];
  notes: string | null;
  provider: string | null;
  documentNumber: string | null;
  showInWallet: boolean;
  status: 'active' | 'completed';
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateExpirationInput {
  title: string;
  category: CategoryId;
  dueDate: Date;
  amount?: number | null;
  recurrence: RecurrenceId;
  reminders: ReminderId[];
  notes?: string | null;
  provider?: string | null;
  documentNumber?: string | null;
  showInWallet?: boolean;
}

export type HistoryAction = 'paid' | 'renewed' | 'completed';

export interface HistoryRecord {
  id: string;
  expirationId: string;
  title: string;
  category: CategoryId;
  amount: number | null;
  action: HistoryAction;
  previousDueDate: Date;
  nextDueDate: Date | null;
  createdAt: Date;
}
