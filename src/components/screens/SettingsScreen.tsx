import React, { useRef, useState } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { ThemeMode } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import { InstallAppComponent } from '../settings/InstallAppComponent';
import {
  Sun,
  Moon,
  Laptop,
  Download,
  Upload,
  Trash2,
  Shield,
  Code2,
  HardDrive,
  WifiOff,
} from 'lucide-react';

export const SettingsScreen: React.FC = () => {
  const {
    theme,
    setTheme,
    exportBackup,
    importBackup,
    clearAllData,
    transactions,
    showToast,
  } = useMoneyNotes();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [importPendingContent, setImportPendingContent] = useState<
    string | null
  >(null);

  const themeOptions: { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Laptop },
  ];

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setImportPendingContent(content);
      }
    };
    reader.onerror = () => {
      showToast('Failed to read selected file', 'error');
    };
    reader.readAsText(file);

    // Reset input so same file can be chosen again if needed
    e.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!importPendingContent) return;
    const result = importBackup(importPendingContent);
    if (!result.success) {
      showToast(result.error || 'Import failed', 'error');
    }
    setImportPendingContent(null);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-24 md:pb-8">
      {/* Header */}
      <div className="pt-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Preferences, backup & about Money Notes
        </p>
      </div>

      {/* 1. Appearance Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Appearance
        </h2>

        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`min-h-[44px] py-2.5 px-3 rounded-xl border flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all text-xs font-medium cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent shadow-xs font-semibold'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Install App Section */}
      <InstallAppComponent />

      {/* 3. Data Management Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Export, restore or reset your offline notes
          </p>
        </div>

        <div className="space-y-2.5">
          {/* Export */}
          <button
            type="button"
            onClick={exportBackup}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <div>
                <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                  Export Backup
                </span>
                <span className="text-[11px] text-slate-400">
                  Save all notes as a JSON file ({transactions.length}{' '}
                  {transactions.length === 1 ? 'record' : 'records'})
                </span>
              </div>
            </div>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Download
            </span>
          </button>

          {/* Import */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelected}
            accept=".json,application/json"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-2.5">
              <Upload className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <div>
                <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                  Import Backup
                </span>
                <span className="text-[11px] text-slate-400">
                  Restore from a Money Notes JSON backup
                </span>
              </div>
            </div>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Choose File
            </span>
          </button>

          {/* Clear All Data */}
          <button
            type="button"
            onClick={() => setIsClearModalOpen(true)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-100/50 dark:hover:bg-rose-950/40 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-2.5">
              <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <div>
                <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 block">
                  Clear All Data
                </span>
                <span className="text-[11px] text-rose-500/80">
                  Permanently delete all stored notes from this browser
                </span>
              </div>
            </div>
            <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
              Clear
            </span>
          </button>
        </div>
      </div>

      {/* 3. About Section */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            About
          </h2>
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Money Notes
            </h3>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
              Simple. Private. Offline.
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              Track your borrowed and lent money without an account or internet connection.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> Developer
              </span>
              <div className="text-right">
                <span className="font-semibold text-slate-900 dark:text-white block">
                  Modassir Raja
                </span>
                <span className="text-[11px] text-slate-400">
                  Full Stack Web Developer
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 dark:text-slate-400">Version</span>
              <span className="font-medium text-slate-900 dark:text-white tabular-nums">
                1.0.0
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5" /> Storage
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                Local Storage
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5" /> Internet
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                Not required
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" /> Privacy
              </span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                Your data stays on your device.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Clear All Data Dialog */}
      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear all data?"
        message="This will permanently remove all your Money Notes data from this device."
        confirmLabel="Clear Data"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          clearAllData();
          setIsClearModalOpen(false);
        }}
        onCancel={() => setIsClearModalOpen(false)}
      />

      {/* Confirm Restore Dialog */}
      <ConfirmModal
        isOpen={Boolean(importPendingContent)}
        title="Restore data from backup?"
        message="This will replace current Money Notes data on this device with the contents of the backup file."
        confirmLabel="Restore Data"
        cancelLabel="Cancel"
        isDestructive={false}
        onConfirm={handleConfirmImport}
        onCancel={() => setImportPendingContent(null)}
      />
    </div>
  );
};
