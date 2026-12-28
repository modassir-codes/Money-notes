import React, { useEffect, useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import {
  BeforeInstallPromptEvent,
  getCachedDeferredPrompt,
} from '../../hooks/usePWAInstall';
import { Download, CheckCircle2 } from 'lucide-react';

export const InstallAppComponent: React.FC = () => {
  const { showToast } = useMoneyNotes();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() => getCachedDeferredPrompt());
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = (window.navigator as unknown as { standalone?: boolean })
      .standalone === true;
    return isStandalone || isIOSStandalone;
  });
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    // Check standalone mode initially and on change
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    // Listen directly for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    // Listen for custom notification if caught globally
    const handlePromptReady = () => {
      setDeferredPrompt(getCachedDeferredPrompt());
    };

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      showToast('Money Notes installed', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pwa-deferred-prompt-ready', handlePromptReady);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pwa-deferred-prompt-ready', handlePromptReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [showToast]);

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || getCachedDeferredPrompt();
    if (!promptEvent) return;

    setIsInstalling(true);
    try {
      await promptEvent.prompt();
      const choiceResult = await promptEvent.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        showToast('Money Notes installed', 'success');
      }
    } catch (err) {
      console.error('Error during PWA installation:', err);
    } finally {
      setIsInstalling(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Install App
      </h2>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Install Money Notes
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Install Money Notes on your phone for a faster, app-like experience.
          </p>
        </div>

        {isInstalled ? (
          <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Money Notes is installed</span>
          </div>
        ) : deferredPrompt ? (
          <button
            type="button"
            disabled={isInstalling}
            onClick={handleInstallClick}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-[0.99] disabled:opacity-70"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>{isInstalling ? 'Installing…' : 'Install Money Notes'}</span>
          </button>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800 leading-relaxed">
            To install Money Notes, use your browser's “Add to Home screen” or “Install app” option.
          </p>
        )}
      </div>
    </div>
  );
};
