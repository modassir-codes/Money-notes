import React, { useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import {
  formatCurrency,
  formatDate,
  calculateTransactionDetails,
  getDueDateStatus,
} from '../../utils/formatters';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  X,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Trash,
} from 'lucide-react';

interface TransactionDetailsModalProps {
  isOpen: boolean;
  transactionId: string | null;
  onClose: () => void;
  onAddRepayment: () => void;
  onEdit: () => void;
}

export const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
  isOpen,
  transactionId,
  onClose,
  onAddRepayment,
  onEdit,
}) => {
  const {
    transactions,
    deleteTransaction,
    deleteRepayment,
    navigateToPerson,
  } = useMoneyNotes();

  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [repaymentToDelete, setRepaymentToDelete] = useState<string | null>(
    null
  );

  const transaction = transactions.find((t) => t.id === transactionId);
  const details = transaction ? calculateTransactionDetails(transaction) : null;

  if (!isOpen || !transaction || !details) return null;

  const isLent = transaction.type === 'lent';
  const isSettled = details.status === 'settled';
  const dueStatus = getDueDateStatus(transaction.dueDate, isSettled);

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    setIsConfirmDeleteOpen(false);
    onClose();
  };

  const handleOpenPerson = () => {
    navigateToPerson(transaction.personName);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200/80 dark:border-slate-800 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <button
                type="button"
                onClick={handleOpenPerson}
                className="text-left group focus:outline-none"
              >
                <span className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  Person &rarr;
                </span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {transaction.personName}
                </h3>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Type & Amount Hero */}
          <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                    isLent
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                      : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400'
                  }`}
                >
                  {isLent ? (
                    <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
                  )}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {isLent ? 'Lent' : 'Borrowed'}
                </span>
              </div>

              {/* Status unboxed badge */}
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {isSettled ? (
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Settled
                  </span>
                ) : details.status === 'partially_repaid' ? (
                  <span className="text-amber-600 dark:text-amber-400">
                    Partially Repaid
                  </span>
                ) : (
                  <span className="text-indigo-600 dark:text-indigo-400">
                    Active
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Original Amount
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(details.originalAmount)}
              </div>
            </div>

            {/* Split breakdown: Repaid vs Remaining */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isLent ? 'Received Back' : 'Repaid'}
                </span>
                <span className="text-base font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {formatCurrency(details.totalRepaid)}
                </span>
              </div>

              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Remaining
                </span>
                <span
                  className={`text-base font-bold tabular-nums ${
                    isSettled
                      ? 'text-slate-400 line-through'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {formatCurrency(details.remaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Dates & Notes Details */}
          <div className="mt-5 space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Date
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                {formatDate(transaction.date, 'long')}
              </span>
            </div>

            {transaction.dueDate && (
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Due Date
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {formatDate(transaction.dueDate, 'long')}
                  </span>
                  {dueStatus && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        dueStatus.isOverdue
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : dueStatus.isDueToday
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                      }`}
                    >
                      {dueStatus.label}
                    </span>
                  )}
                </div>
              </div>
            )}

            {transaction.note && (
              <div className="py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Note</span>
                <p className="font-medium text-slate-900 dark:text-white text-sm">
                  {transaction.note}
                </p>
              </div>
            )}
          </div>

          {/* Repayment History Section */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Repayment History
              </h4>
              <span className="text-xs text-slate-400 tabular-nums">
                {transaction.repayments?.length || 0}{' '}
                {transaction.repayments?.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {!transaction.repayments || transaction.repayments.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No repayments recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {transaction.repayments.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(rep.amount)}
                        <span className="font-normal text-slate-400 ml-2">
                          — {formatDate(rep.date, 'short')}
                        </span>
                      </div>
                      {rep.note && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {rep.note}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setRepaymentToDelete(rep.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Remove this repayment"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            {!isSettled && (
              <button
                type="button"
                onClick={onAddRepayment}
                className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Repayment</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onEdit}
                className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => setIsConfirmDeleteOpen(true)}
                className="min-h-[44px] rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100/50 text-rose-600 dark:text-rose-400 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Transaction Confirmation Modal */}
      <ConfirmModal
        isOpen={isConfirmDeleteOpen}
        title="Delete transaction?"
        message="This will permanently remove this money note and its repayment history."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmDeleteOpen(false)}
      />

      {/* Delete Repayment Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(repaymentToDelete)}
        title="Remove repayment?"
        message="This will remove this repayment and recalculate the remaining balance."
        confirmLabel="Remove"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          if (repaymentToDelete) {
            deleteRepayment(transaction.id, repaymentToDelete);
            setRepaymentToDelete(null);
          }
        }}
        onCancel={() => setRepaymentToDelete(null)}
      />
    </>
  );
};
