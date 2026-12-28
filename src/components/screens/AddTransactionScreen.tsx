import React, { useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { TransactionType } from '../../types';
import { getTodayDate } from '../../utils/formatters';
import { Check, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export const AddTransactionScreen: React.FC = () => {
  const { addTransaction, setActiveTab, uniquePeopleNames, goBack } =
    useMoneyNotes();

  const [personName, setPersonName] = useState('');
  const [type, setType] = useState<TransactionType>('lent');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = personName.trim();
    if (!trimmedName) {
      setError('Please enter the person’s name');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid positive amount greater than ₹0');
      return;
    }

    if (!date) {
      setError('Please select a date');
      return;
    }

    addTransaction({
      personName: trimmedName,
      type,
      amount: numericAmount,
      date,
      dueDate: dueDate || undefined,
      note: note.trim() || undefined,
    });

    // Reset form and navigate back to Home
    setPersonName('');
    setAmount('');
    setDate(getTodayDate());
    setDueDate('');
    setNote('');

    if (window.history.length > 2) {
      goBack();
    } else {
      setActiveTab('home');
    }
  };

  const quickAmounts = [500, 1000, 2000, 5000, 10000];

  return (
    <div className="max-w-xl mx-auto space-y-5 pb-24 md:pb-8">
      {/* Header */}
      <div className="pt-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Add Transaction
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Record borrowed or lent money
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Person Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Person *
          </label>
          <input
            type="text"
            placeholder="Person name"
            value={personName}
            onChange={(e) => {
              setPersonName(e.target.value);
              setError('');
            }}
            list="people-list"
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            required
            autoFocus
          />
          <datalist id="people-list">
            {uniquePeopleNames.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>

        {/* Transaction Type Cards */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Transaction Type *
          </label>
          <div className="grid grid-cols-2 gap-3">
            {/* Borrowed Card */}
            <button
              type="button"
              onClick={() => setType('borrowed')}
              className={`p-4 rounded-2xl border text-left transition-all min-h-[84px] relative cursor-pointer ${
                type === 'borrowed'
                  ? 'bg-indigo-50/70 border-indigo-400 dark:bg-indigo-950/40 dark:border-indigo-600 ring-1 ring-indigo-500/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 stroke-[2.5]" />
                  <span>Borrowed</span>
                </div>
                {type === 'borrowed' && (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                I took money from someone
              </p>
            </button>

            {/* Lent Card */}
            <button
              type="button"
              onClick={() => setType('lent')}
              className={`p-4 rounded-2xl border text-left transition-all min-h-[84px] relative cursor-pointer ${
                type === 'lent'
                  ? 'bg-emerald-50/70 border-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-600 ring-1 ring-emerald-500/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                  <span>Lent</span>
                </div>
                {type === 'lent' && (
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                I gave money to someone
              </p>
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Amount *
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">
              ₹
            </span>
            <input
              type="number"
              step="any"
              min="1"
              placeholder="0"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              className="w-full pl-9 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              required
            />
          </div>

          {/* Quick preset chips */}
          <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
            {quickAmounts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setAmount(String(q))}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
              >
                ₹{q.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>

        {/* Date and Due Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Date *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Due Date <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            />
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Note <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <input
            type="text"
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        {/* Save Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 font-semibold text-sm transition-all shadow-sm active:scale-[0.99] flex items-center justify-center cursor-pointer"
          >
            Save Transaction
          </button>
        </div>
      </form>
    </div>
  );
};
