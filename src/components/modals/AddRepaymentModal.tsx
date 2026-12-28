import React, { useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import {
  calculateTransactionDetails,
  formatCurrency,
  getTodayDate,
} from '../../utils/formatters';
import { X } from 'lucide-react';

interface AddRepaymentModalProps {
  isOpen: boolean;
  transactionId: string | null;
  onClose: () => void;
}

export const AddRepaymentModal: React.FC<AddRepaymentModalProps> = ({
  isOpen,
  transactionId,
  onClose,
}) => {
  const { transactions, addRepayment } = useMoneyNotes();

  const transaction = transactions.find((t) => t.id === transactionId);
  const details = transaction ? calculateTransactionDetails(transaction) : null;

  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayDate());
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!isOpen || !transaction || !details) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0');
      return;
    }

    if (numericAmount > details.remaining) {
      setError(
        `Amount cannot exceed remaining balance of ${formatCurrency(
          details.remaining
        )}`
      );
      return;
    }

    const success = addRepayment(transaction.id, {
      amount: numericAmount,
      date,
      note: note.trim() || undefined,
    });

    if (success) {
      setAmount('');
      setNote('');
      setDate(getTodayDate());
      onClose();
    }
  };

  const handleQuickAmount = (val: number) => {
    setAmount(String(Math.min(val, details.remaining)));
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Add Repayment
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {transaction.personName} · Remaining:{' '}
              <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(details.remaining)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Amount Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Amount (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-base">
                ₹
              </span>
              <input
                type="number"
                step="any"
                min="1"
                max={details.remaining}
                placeholder="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
                required
              />
            </div>

            {/* Quick full settlement helper */}
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickAmount(details.remaining)}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline py-1 px-2 rounded-md bg-indigo-50 dark:bg-indigo-950/50"
              >
                Full settlement ({formatCurrency(details.remaining)})
              </button>
              {details.remaining > 500 && (
                <button
                  type="button"
                  onClick={() => handleQuickAmount(500)}
                  className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 py-1 px-2 rounded-md"
                >
                  ₹500
                </button>
              )}
            </div>
          </div>

          {/* Date Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Note (Optional)
            </label>
            <input
              type="text"
              placeholder="Add a note (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-xl text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-sm"
            >
              Save Repayment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
