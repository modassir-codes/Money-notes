import React from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useMoneyNotes();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 left-0 right-0 z-50 flex flex-col items-center gap-2 pointer-events-none px-4 max-w-md mx-auto"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900/95 text-white dark:bg-white dark:text-slate-950 shadow-lg text-sm font-medium transition-all transform animate-in fade-in slide-in-from-bottom-2 duration-200 border border-slate-800 dark:border-slate-200"
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 dark:text-rose-600 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-sky-400 dark:text-sky-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          )}
          <span className="truncate">{toast.text}</span>
          <button
            onClick={() => dismissToast(toast.id)}
            className="ml-1 p-1 hover:opacity-70 text-slate-400 dark:text-slate-600 focus:outline-none"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
