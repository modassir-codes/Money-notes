import { Transaction, TransactionStatus } from '../types';

/**
 * Format a number using Indian numbering system with Rupee symbol
 * Examples: ₹500, ₹2,000, ₹25,000, ₹1,00,000
 */
export function formatCurrency(amount: number): string {
  const absoluteAmount = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(absoluteAmount) ? 0 : 2,
  }).format(absoluteAmount);

  return `₹${formatted}`;
}

/**
 * Format ISO date string (YYYY-MM-DD) into readable format
 * e.g. "15 Sep 2026" or "15 September 2026"
 */
export function formatDate(
  dateStr?: string,
  mode: 'short' | 'medium' | 'long' = 'medium'
): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, monthIndex, day);
      if (!isNaN(date.getTime())) {
        if (mode === 'short') {
          return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
          });
        }
        if (mode === 'long') {
          return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        }
        return date.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {
    // fallback to original string
  }
  return dateStr;
}

/**
 * Returns today's date in YYYY-MM-DD format
 */
export function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate a unique ID safely
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export interface DueDateStatus {
  isOverdue: boolean;
  isDueToday: boolean;
  isApproaching: boolean;
  daysDiff: number;
  label: string;
}

/**
 * Calculates whether a transaction's due date is overdue, due today, or approaching
 */
export function getDueDateStatus(
  dueDateStr?: string,
  isSettled = false
): DueDateStatus | null {
  if (!dueDateStr || isSettled) return null;

  try {
    const todayStr = getTodayDate();
    if (dueDateStr === todayStr) {
      return {
        isOverdue: false,
        isDueToday: true,
        isApproaching: true,
        daysDiff: 0,
        label: 'Due today',
      };
    }

    const [todayY, todayM, todayD] = todayStr.split('-').map(Number);
    const [dueY, dueM, dueD] = dueDateStr.split('-').map(Number);

    const todayDate = new Date(todayY, todayM - 1, todayD);
    const dueDate = new Date(dueY, dueM - 1, dueD);

    const diffTime = dueDate.getTime() - todayDate.getTime();
    const daysDiff = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (daysDiff < 0) {
      const daysOverdue = Math.abs(daysDiff);
      return {
        isOverdue: true,
        isDueToday: false,
        isApproaching: false,
        daysDiff,
        label:
          daysOverdue === 1
            ? 'Overdue by 1 day'
            : `Overdue by ${daysOverdue} days`,
      };
    }

    if (daysDiff === 1) {
      return {
        isOverdue: false,
        isDueToday: false,
        isApproaching: true,
        daysDiff,
        label: 'Due tomorrow',
      };
    }

    if (daysDiff <= 3) {
      return {
        isOverdue: false,
        isDueToday: false,
        isApproaching: true,
        daysDiff,
        label: `Due in ${daysDiff} days`,
      };
    }

    return {
      isOverdue: false,
      isDueToday: false,
      isApproaching: false,
      daysDiff,
      label: `Due ${formatDate(dueDateStr, 'short')}`,
    };
  } catch {
    return null;
  }
}

/**
 * Calculate totals, outstanding balance, and status for a single transaction
 *
 * Rules:
 * - Original Amount = transaction.amount
 * - Total Repaid = sum of all repayments
 * - Remaining / Outstanding = Original Amount - Total Repaid
 * - If Total Repaid === 0: Status = Active
 * - If Total Repaid > 0 and Remaining > 0: Status = Partially Repaid
 * - If Remaining === 0: Status = Settled
 */
export function calculateTransactionDetails(tx: Transaction): {
  originalAmount: number;
  totalRepaid: number;
  remaining: number;
  status: TransactionStatus;
  statusLabel: string;
} {
  const originalAmount = Number(tx.amount) || 0;
  const totalRepaid = (tx.repayments || []).reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );
  const remaining = Math.max(0, originalAmount - totalRepaid);

  let status: TransactionStatus = 'active';
  let statusLabel = 'Active';

  if (remaining === 0) {
    status = 'settled';
    statusLabel = 'Settled';
  } else if (totalRepaid > 0) {
    status = 'partially_repaid';
    statusLabel = 'Partially Repaid';
  }

  return {
    originalAmount,
    totalRepaid,
    remaining,
    status,
    statusLabel,
  };
}
