import React from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { Download } from 'lucide-react';

interface PWAInstallButtonProps {
  variant?: 'header' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { showToast } = useMoneyNotes();

  // If already running as installed PWA, do not show install button
  if (isInstalled) {
    return null;
  }

  // If not installable via beforeinstallprompt, do not show in header
  if (!isInstallable) {
    return null;
  }

  const handleInstall = async () => {
    const success = await install();
    if (success) {
      showToast('Money Notes installed', 'success');
    }
  };

  if (variant === 'header') {
    return (
      <button
        type="button"
        onClick={handleInstall}
        className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
        title="Install Money Notes on your device"
      >
        <Download className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 stroke-[2.5]" />
        <span>Install Money Notes</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleInstall}
      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
    >
      <Download className="w-4 h-4 stroke-[2.5]" />
      <span>Install Money Notes</span>
    </button>
  );
};
