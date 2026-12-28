export type TransactionType = 'borrowed' | 'lent';

export type TransactionStatus = 'active' | 'partially_repaid' | 'settled';

export interface Repayment {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  personId?: string;
  personName: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  note?: string;
  repayments: Repayment[];
  createdAt: string;
  updatedAt: string;
}

export interface PersonSummary {
  name: string;
  totalBorrowed: number;
  totalLent: number;
  totalRepaid: number;
  outstandingBorrowed: number;
  outstandingLent: number;
  netOutstanding: number; // positive = they owe user or user owes them
  transactionCount: number;
  latestDate: string;
  transactions: Transaction[];
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  currency: string;
}

export type NavTab = 'home' | 'people' | 'add' | 'history' | 'settings';

export type HistoryFilter =
  | 'all'
  | 'borrowed'
  | 'lent'
  | 'active'
  | 'overdue'
  | 'settled';

export type HistorySort = 'newest' | 'oldest' | 'amount_high' | 'amount_low';

export interface ToastMessage {
  id: string;
  text: string;
  type?: 'success' | 'info' | 'error';
}
