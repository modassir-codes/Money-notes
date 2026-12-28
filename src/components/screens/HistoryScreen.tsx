import React, { useState, useMemo } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { HistoryFilter, HistorySort } from '../../types';
import {
  calculateTransactionDetails,
  getDueDateStatus,
} from '../../utils/formatters';
import { TransactionItem } from '../common/TransactionItem';
import { Search, Plus, Clock, ArrowUpDown, X } from 'lucide-react';

export const HistoryScreen: React.FC = () => {
  const { transactions, setSelectedTransactionId, setActiveTab } =
    useMoneyNotes();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [sort, setSort] = useState<HistorySort>('newest');

  // Count overdue transactions for the filter badge
  const overdueCount = useMemo(() => {
    return transactions.filter((t) => {
      const { status } = calculateTransactionDetails(t);
      if (status === 'settled') return false;
      const due = getDueDateStatus(t.dueDate, false);
      return due?.isOverdue;
    }).length;
  }, [transactions]);

  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    // Filter by type or status
    if (filter === 'borrowed') {
      result = result.filter((t) => t.type === 'borrowed');
    } else if (filter === 'lent') {
      result = result.filter((t) => t.type === 'lent');
    } else if (filter === 'settled') {
      result = result.filter((t) => {
        const { status } = calculateTransactionDetails(t);
        return status === 'settled';
      });
    } else if (filter === 'active') {
      result = result.filter((t) => {
        const { status } = calculateTransactionDetails(t);
        return status === 'active' || status === 'partially_repaid';
      });
    } else if (filter === 'overdue') {
      result = result.filter((t) => {
        const { status } = calculateTransactionDetails(t);
        if (status === 'settled') return false;
        const due = getDueDateStatus(t.dueDate, false);
        return due?.isOverdue;
      });
    }

    // Search query: filter by person name, note content, or repayment note
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (t) =>
          t.personName.toLowerCase().includes(q) ||
          (t.note && t.note.toLowerCase().includes(q)) ||
          (t.repayments &&
            t.repayments.some(
              (r) => r.note && r.note.toLowerCase().includes(q)
            ))
      );
    }

    // Sorting
    result.sort((a, b) => {
      if (sort === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sort === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      } else if (sort === 'amount_high') {
        return b.amount - a.amount;
      } else {
        return a.amount - b.amount;
      }
    });

    return result;
  }, [transactions, filter, searchQuery, sort]);

  const filterOptions: { id: HistoryFilter; label: string; badge?: number }[] = [
    { id: 'all', label: 'All' },
    { id: 'borrowed', label: 'Borrowed' },
    { id: 'lent', label: 'Lent' },
    { id: 'active', label: 'Active' },
    { id: 'overdue', label: 'Overdue', badge: overdueCount },
    { id: 'settled', label: 'Settled' },
  ];

  const isFiltered = Boolean(searchQuery.trim()) || filter !== 'all';

  return (
    <div className="space-y-4 pb-24 md:pb-8">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            History
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isFiltered
              ? `${filteredAndSortedTransactions.length} of ${transactions.length} ${
                  transactions.length === 1 ? 'transaction' : 'transactions'
                }`
              : `${transactions.length} ${
                  transactions.length === 1 ? 'transaction' : 'transactions'
                } in total`}
          </p>
        </div>

        {/* Sort toggle */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}
            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>{sort === 'newest' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by name or note..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter Tabs (Interactive buttons) */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`min-h-[34px] px-3.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              filter === opt.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs font-semibold'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/70 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined && opt.badge > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  filter === opt.id
                    ? 'bg-rose-500 text-white dark:bg-rose-600'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                {opt.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Transactions List or Empty States */}
      {transactions.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No transactions yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            You have not recorded any money notes yet.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className="min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Transaction</span>
            </button>
          </div>
        </div>
      ) : filteredAndSortedTransactions.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No matching transactions
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            {searchQuery
              ? `No transactions match "${searchQuery}"${
                  filter !== 'all' ? ` with filter "${filter}"` : ''
                }.`
              : `No ${filter} transactions found.`}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilter('all');
              }}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Reset filter</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredAndSortedTransactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              onClick={() => setSelectedTransactionId(tx.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
