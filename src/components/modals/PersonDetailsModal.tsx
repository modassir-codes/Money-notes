import React, { useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { formatCurrency } from '../../utils/formatters';
import { TransactionItem } from '../common/TransactionItem';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  X,
  Plus,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';

interface PersonDetailsModalProps {
  isOpen: boolean;
  personName: string | null;
  onClose: () => void;
}

export const PersonDetailsModal: React.FC<PersonDetailsModalProps> = ({
  isOpen,
  personName,
  onClose,
}) => {
  const {
    people,
    setSelectedTransactionId,
    deletePerson,
    updatePersonName,
    setActiveTab,
  } = useMoneyNotes();

  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);

  if (!isOpen || !personName) return null;

  const person = people.find(
    (p) => p.name.toLowerCase() === personName.toLowerCase()
  );

  if (!person) return null;

  const handleStartEdit = () => {
    setEditedName(person.name);
    setIsEditingName(true);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (editedName.trim() && editedName.trim() !== person.name) {
      updatePersonName(person.name, editedName.trim());
    }
    setIsEditingName(false);
  };

  const handleDeletePerson = () => {
    deletePerson(person.name);
    setIsConfirmDeleteOpen(false);
    onClose();
  };

  const handleAddNewTx = () => {
    // Navigate to Add tab
    setActiveTab('add');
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
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex-1 mr-3">
              {isEditingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                    title="Save name"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingName(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                    {person.name}
                  </h3>
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    title="Edit name"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-400 mt-0.5">
                {person.transactionCount}{' '}
                {person.transactionCount === 1 ? 'note' : 'notes'} recorded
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

          {/* Summary Cards */}
          <div className="mt-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Summary
            </h4>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Total Borrowed
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
                  {formatCurrency(person.totalBorrowed)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Total Lent
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
                  {formatCurrency(person.totalLent)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Total Repaid
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
                  {formatCurrency(person.totalRepaid)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  Remaining
                </span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
                  {formatCurrency(person.netOutstanding)}
                </span>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Transaction History
              </h4>
              <button
                type="button"
                onClick={handleAddNewTx}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {person.transactions.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  transaction={tx}
                  showPerson={false}
                  onClick={() => {
                    setSelectedTransactionId(tx.id);
                  }}
                />
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsConfirmDeleteOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Person</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isConfirmDeleteOpen}
        title={`Delete ${person.name}?`}
        message={`This will permanently delete all ${person.transactionCount} transactions and repayment records for ${person.name}.`}
        confirmLabel="Delete Person"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={handleDeletePerson}
        onCancel={() => setIsConfirmDeleteOpen(false)}
      />
    </>
  );
};
