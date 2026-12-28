import React, { useMemo } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import {
  formatCurrency,
  calculateTransactionDetails,
  getDueDateStatus,
} from '../../utils/formatters';
import { TransactionItem } from '../common/TransactionItem';
import { PWAInstallButton } from '../common/PWAInstallButton';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Inbox,
  ShieldCheck,
  AlertCircle,
  Clock,
  ChevronRight,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const {
    transactions,
    borrowedOutstanding,
    lentOutstanding,
    totalOutstanding,
    setActiveTab,
    setSelectedTransactionId,
  } = useMoneyNotes();

  // Due date status counts for unsettled transactions
  const { overdueCount, approachingCount } = useMemo(() => {
    let overdue = 0;
    let approaching = 0;
    for (const tx of transactions) {
      const { remaining } = calculateTransactionDetails(tx);
      if (remaining > 0 && tx.dueDate) {
        const due = getDueDateStatus(tx.dueDate, false);
        if (due?.isOverdue) overdue++;
        else if (due?.isApproaching) approaching++;
      }
    }
    return { overdueCount: overdue, approachingCount: approaching };
  }, [transactions]);

  // Recent transactions: sorted newest first, top 6
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Money Notes
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
            <span>Simple. Private. Offline.</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-3 h-3" /> On-Device
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton variant="header" />
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Two Summary Cards: Borrowed and Lent */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Borrowed Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                <ArrowDownLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Borrowed</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                I took money from someone
              </p>
            </div>
            <span className="w-2 h-2 rounded-full bg-indigo-500/80" />
          </div>

          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatCurrency(borrowedOutstanding)}
            </span>
          </div>
        </div>

        {/* Lent Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Lent</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                I gave money to someone
              </p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
          </div>

          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatCurrency(lentOutstanding)}
            </span>
          </div>
        </div>
      </div>

      {/* Total Outstanding Card */}
      <div className="p-5 rounded-2xl bg-slate-900 text-white dark:bg-slate-900/90 dark:border dark:border-slate-800 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Total Outstanding
            </span>
            <p className="text-xs text-slate-400 mt-0.5">
              Combined active balances
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl sm:text-3xl font-bold tabular-nums tracking-tight">
              {formatCurrency(totalOutstanding)}
            </span>
          </div>
        </div>
      </div>

      {/* Approaching / Overdue Due Date Alert Banner */}
      {(overdueCount > 0 || approachingCount > 0) && (
        <div
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('history')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setActiveTab('history');
            }
          }}
          className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer shadow-xs active:scale-[0.99] ${
            overdueCount > 0
              ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50 hover:bg-rose-100/70 dark:hover:bg-rose-950/50'
              : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                overdueCount > 0
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
              }`}
            >
              {overdueCount > 0 ? (
                <AlertCircle className="w-5 h-5 stroke-[2.2]" />
              ) : (
                <Clock className="w-5 h-5 stroke-[2.2]" />
              )}
            </div>

            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {overdueCount > 0
                  ? `${overdueCount} ${
                      overdueCount === 1 ? 'transaction is' : 'transactions are'
                    } overdue`
                  : `${approachingCount} ${
                      approachingCount === 1
                        ? 'transaction has a due date approaching'
                        : 'transactions have due dates approaching'
                    }`}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {overdueCount > 0 && approachingCount > 0
                  ? `Plus ${approachingCount} more due soon · Tap to view in History`
                  : 'Tap to review details in History'}
              </p>
            </div>
          </div>

          <ChevronRight
            className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
              overdueCount > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          />
        </div>
      )}

      {/* Recent Transactions Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Recent Activity
          </h2>
          {transactions.length > 6 && (
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all ({transactions.length})
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          /* Clean Empty State */
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              No transactions yet
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
              Add your first transaction to start tracking.
            </p>
            <div className="mt-4 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setActiveTab('add')}
                className="min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Transaction</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                onClick={() => setSelectedTransactionId(tx.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
