import React from 'react';
import { Transaction } from '../../types';
import {
  formatCurrency,
  formatDate,
  calculateTransactionDetails,
  getDueDateStatus,
} from '../../utils/formatters';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';

interface TransactionItemProps {
  transaction: Transaction;
  onClick?: () => void;
  showPerson?: boolean;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onClick,
  showPerson = true,
}) => {
  const { originalAmount, remaining, status } =
    calculateTransactionDetails(transaction);

  const isLent = transaction.type === 'lent';
  const isSettled = status === 'settled';
  const dueStatus = getDueDateStatus(transaction.dueDate, isSettled);

  // Border and accent styling based on urgency
  const cardBorderClass = isSettled
    ? 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
    : dueStatus?.isOverdue
    ? 'border-rose-300/90 dark:border-rose-900/60 hover:border-rose-400 dark:hover:border-rose-800 bg-rose-50/20 dark:bg-rose-950/10'
    : dueStatus?.isApproaching
    ? 'border-amber-300/80 dark:border-amber-900/50 hover:border-amber-400 dark:hover:border-amber-800 bg-amber-50/20 dark:bg-amber-950/10'
    : 'border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700';

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`group w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border transition-all text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shadow-xs active:scale-[0.99] ${cardBorderClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left icon & details */}
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isSettled
                ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                : dueStatus?.isOverdue
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400'
                : dueStatus?.isApproaching
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                : isLent
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400'
            }`}
          >
            {isSettled ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : isLent ? (
              <ArrowUpRight className="w-5 h-5 stroke-[2.2]" />
            ) : (
              <ArrowDownLeft className="w-5 h-5 stroke-[2.2]" />
            )}
          </div>

          <div className="min-w-0">
            {showPerson && (
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {transaction.personName}
              </h4>
            )}

            {/* Clean unboxed metadata with · separator */}
            <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span
                className={`font-medium ${
                  isSettled
                    ? 'text-slate-600 dark:text-slate-400'
                    : isLent
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                {isLent ? 'Lent' : 'Borrowed'} · {formatCurrency(originalAmount)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatDate(transaction.date, 'short')}</span>
            </div>

            {/* Approaching / Overdue visual badge */}
            {dueStatus && (
              <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                {dueStatus.isOverdue ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-full border border-rose-200/80 dark:border-rose-900/50">
                    <AlertCircle className="w-3 h-3 stroke-[2.5]" />
                    <span>{dueStatus.label}</span>
                  </span>
                ) : dueStatus.isDueToday ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full border border-amber-200/80 dark:border-amber-900/50">
                    <Clock className="w-3 h-3 stroke-[2.5]" />
                    <span>Due today</span>
                  </span>
                ) : dueStatus.isApproaching ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400 bg-amber-50/70 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-200/70 dark:border-amber-900/40">
                    <Clock className="w-3 h-3" />
                    <span>{dueStatus.label}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{dueStatus.label}</span>
                  </span>
                )}
              </div>
            )}

            {transaction.note && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                {transaction.note}
              </p>
            )}
          </div>
        </div>

        {/* Right side: Remaining balance & Status */}
        <div className="text-right shrink-0">
          {isSettled ? (
            <div className="inline-flex items-center text-xs font-medium text-slate-500 dark:text-slate-400">
              Settled
            </div>
          ) : (
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Remaining
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(remaining)}
              </div>
            </div>
          )}

          {status === 'partially_repaid' && (
            <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">
              Partially Repaid
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
