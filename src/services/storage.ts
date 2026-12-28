import { Transaction, AppSettings, ThemeMode } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'money_notes_transactions',
  SETTINGS: 'money_notes_settings',
  THEME: 'money_notes_theme',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  currency: 'INR',
};

export const sampleTransactions: Transaction[] = [];

/**
 * Identify known legacy sample/demo records
 */
export function isDemoTransaction(item: any): boolean {
  if (!item || typeof item !== 'object') return false;

  const id = String(item.id || '').toLowerCase();
  const name = String(item.personName || '').trim().toLowerCase();
  const note = String(item.note || '').trim().toLowerCase();

  // Known sample IDs
  if (
    id.startsWith('sample-') ||
    id.startsWith('demo-') ||
    id === 'sample-1' ||
    id === 'sample-2' ||
    id === 'sample-3'
  ) {
    return true;
  }

  // Known generic sample names
  if (
    name === 'demo person' ||
    name === 'sample transaction' ||
    name === 'test data'
  ) {
    return true;
  }

  // Specific legacy demo records
  if (name === 'rahul' && (item.amount === 5000 || note.includes('room rent'))) {
    return true;
  }
  if (name === 'aman' && (item.amount === 1500 || note.includes('grocery'))) {
    return true;
  }
  if (name === 'ayesha' && (item.amount === 3000 || note.includes('metro pass'))) {
    return true;
  }

  return false;
}

/**
 * Load transactions from LocalStorage safely, removing any legacy demo/sample records
 */
export function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    let hasDemoData = false;
    const cleanList = parsed.filter((item) => {
      if (isDemoTransaction(item)) {
        hasDemoData = true;
        return false;
      }
      return true;
    });

    const sanitized = cleanList.map((item) => ({
      id: String(item.id || ''),
      personId: item.personId ? String(item.personId) : undefined,
      personName: String(item.personName || 'Unknown'),
      type: item.type === 'borrowed' ? ('borrowed' as const) : ('lent' as const),
      amount: Number(item.amount) || 0,
      date: String(item.date || ''),
      dueDate: item.dueDate ? String(item.dueDate) : undefined,
      note: item.note ? String(item.note) : undefined,
      repayments: Array.isArray(item.repayments)
        ? item.repayments.map((r: any) => ({
            id: String(r.id || ''),
            amount: Number(r.amount) || 0,
            date: String(r.date || ''),
            note: r.note ? String(r.note) : undefined,
            createdAt: String(r.createdAt || new Date().toISOString()),
          }))
        : [],
      createdAt: String(item.createdAt || new Date().toISOString()),
      updatedAt: String(item.updatedAt || new Date().toISOString()),
    }));

    // If demo items were found and purged, persist clean list to LocalStorage immediately
    if (hasDemoData) {
      saveTransactions(sanitized);
    }

    return sanitized;
  } catch (error) {
    console.error('Failed to load transactions from LocalStorage:', error);
    return [];
  }
}

/**
 * Save transactions to LocalStorage
 */
export function saveTransactions(transactions: Transaction[]): boolean {
  try {
    localStorage.setItem(
      STORAGE_KEYS.TRANSACTIONS,
      JSON.stringify(transactions)
    );
    return true;
  } catch (error) {
    console.error('Failed to save transactions to LocalStorage:', error);
    return false;
  }
}

/**
 * Load theme from LocalStorage
 */
export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch (error) {
    console.error('Failed to load theme from LocalStorage:', error);
  }
  return 'system';
}

/**
 * Save theme to LocalStorage
 */
export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.error('Failed to save theme to LocalStorage:', error);
  }
}

/**
 * Load settings from LocalStorage
 */
export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
      };
    }
  } catch (error) {
    console.error('Failed to load settings from LocalStorage:', error);
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save settings to LocalStorage
 */
export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings to LocalStorage:', error);
  }
}

export interface BackupData {
  appName: string;
  version: string;
  exportDate: string;
  transactions: Transaction[];
  settings?: AppSettings;
}

/**
 * Export all data as a structured JSON object
 */
export function exportDataAsJson(transactions: Transaction[]): string {
  const backup: BackupData = {
    appName: 'Money Notes',
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    transactions,
    settings: loadSettings(),
  };
  return JSON.stringify(backup, null, 2);
}

/**
 * Validate imported JSON data
 */
export function validateImportData(
  jsonString: string
): { isValid: boolean; transactions?: Transaction[]; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);

    // Support either direct array or Money Notes backup format
    let candidateList: any[] = [];
    if (Array.isArray(parsed)) {
      candidateList = parsed;
    } else if (parsed && Array.isArray(parsed.transactions)) {
      candidateList = parsed.transactions;
    } else {
      return {
        isValid: false,
        error: 'Invalid file format. Expected a Money Notes backup file.',
      };
    }

    // Validate each transaction item
    const validTransactions: Transaction[] = [];
    for (const item of candidateList) {
      if (!item || typeof item !== 'object') continue;
      if (!item.personName || typeof item.personName !== 'string') continue;
      if (item.type !== 'borrowed' && item.type !== 'lent') continue;
      const amount = Number(item.amount);
      if (isNaN(amount) || amount <= 0) continue;

      const repayments: any[] = Array.isArray(item.repayments)
        ? item.repayments.map((r: any) => ({
            id: String(r.id || Date.now()),
            amount: Number(r.amount) || 0,
            date: String(r.date || ''),
            note: r.note ? String(r.note) : undefined,
            createdAt: String(r.createdAt || new Date().toISOString()),
          }))
        : [];

      validTransactions.push({
        id: String(item.id || Date.now() + Math.random()),
        personId: item.personId ? String(item.personId) : undefined,
        personName: item.personName.trim(),
        type: item.type,
        amount,
        date: String(item.date || new Date().toISOString().split('T')[0]),
        dueDate: item.dueDate ? String(item.dueDate) : undefined,
        note: item.note ? String(item.note) : undefined,
        repayments,
        createdAt: String(item.createdAt || new Date().toISOString()),
        updatedAt: String(item.updatedAt || new Date().toISOString()),
      });
    }

    return {
      isValid: true,
      transactions: validTransactions,
    };
  } catch (err: any) {
    return {
      isValid: false,
      error: `Could not parse JSON file: ${err?.message || 'Unknown error'}`,
    };
  }
}

/**
 * Clear all Money Notes data from LocalStorage
 */
export function clearAllLocalStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    // keep theme choice or reset
  } catch (error) {
    console.error('Failed to clear LocalStorage:', error);
  }
}
