import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  Transaction,
  PersonSummary,
  ThemeMode,
  NavTab,
  ToastMessage,
  Repayment,
} from '../types';
import {
  loadTransactions,
  saveTransactions,
  loadTheme,
  saveTheme,
  exportDataAsJson,
  validateImportData,
  clearAllLocalStorage,
  sampleTransactions,
} from '../services/storage';
import {
  calculateTransactionDetails,
  generateId,
} from '../utils/formatters';

interface MoneyNotesContextType {
  // State
  transactions: Transaction[];
  theme: ThemeMode;
  activeTab: NavTab;
  toasts: ToastMessage[];

  // Modals & Navigation states
  selectedTransactionId: string | null;
  selectedPersonName: string | null;
  repaymentModalTxId: string | null;
  editingTransaction: Transaction | null;

  // Derived Totals
  borrowedOutstanding: number;
  lentOutstanding: number;
  totalOutstanding: number;
  people: PersonSummary[];
  uniquePeopleNames: string[];

  // Actions
  setActiveTab: (tab: NavTab) => void;
  setTheme: (theme: ThemeMode) => void;
  setSelectedTransactionId: (id: string | null) => void;
  setSelectedPersonName: (name: string | null) => void;
  setRepaymentModalTxId: (id: string | null) => void;
  setEditingTransaction: (tx: Transaction | null) => void;
  navigateToPerson: (personName: string) => void;
  goBack: () => void;

  addTransaction: (data: {
    personName: string;
    type: 'borrowed' | 'lent';
    amount: number;
    date: string;
    dueDate?: string;
    note?: string;
  }) => Transaction;

  updateTransaction: (
    id: string,
    updates: {
      personName: string;
      type: 'borrowed' | 'lent';
      amount: number;
      date: string;
      dueDate?: string;
      note?: string;
    }
  ) => boolean;

  deleteTransaction: (id: string) => void;

  addRepayment: (
    transactionId: string,
    repayment: {
      amount: number;
      date: string;
      note?: string;
    }
  ) => boolean;

  deleteRepayment: (transactionId: string, repaymentId: string) => void;

  updatePersonName: (oldName: string, newName: string) => void;

  deletePerson: (personName: string) => void;

  exportBackup: () => void;
  importBackup: (jsonString: string) => {
    success: boolean;
    count?: number;
    error?: string;
  };
  clearAllData: () => void;
  loadSampleNotes: () => void;
  showToast: (text: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;
}

const MoneyNotesContext = createContext<MoneyNotesContextType | undefined>(
  undefined
);

export interface AppNavState {
  tab: NavTab;
  personName: string | null;
  transactionId: string | null;
  repaymentTxId: string | null;
  editingTxId: string | null;
  isRootGuard?: boolean;
  isAppRoot?: boolean;
  timestamp?: number;
}

export const MoneyNotesProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadTransactions()
  );
  const [theme, setThemeState] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTabState] = useState<NavTab>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [selectedTransactionId, setSelectedTransactionIdState] = useState<
    string | null
  >(null);
  const [selectedPersonName, setSelectedPersonNameState] = useState<string | null>(
    null
  );
  const [repaymentModalTxId, setRepaymentModalTxIdState] = useState<string | null>(
    null
  );
  const [editingTransaction, setEditingTransactionState] =
    useState<Transaction | null>(null);

  // Sync refs to avoid stale closures in event listeners
  const activeTabRef = useRef<NavTab>(activeTab);
  activeTabRef.current = activeTab;
  const selectedTransactionIdRef = useRef<string | null>(selectedTransactionId);
  selectedTransactionIdRef.current = selectedTransactionId;
  const selectedPersonNameRef = useRef<string | null>(selectedPersonName);
  selectedPersonNameRef.current = selectedPersonName;
  const repaymentModalTxIdRef = useRef<string | null>(repaymentModalTxId);
  repaymentModalTxIdRef.current = repaymentModalTxId;
  const editingTransactionRef = useRef<Transaction | null>(editingTransaction);
  editingTransactionRef.current = editingTransaction;
  const transactionsRef = useRef<Transaction[]>(transactions);
  transactionsRef.current = transactions;

  const initializedRef = useRef(false);
  const lastBackPressRef = useRef<number>(0);

  // Dismiss mobile virtual keyboard if an input/textarea is active
  const blurActiveInput = () => {
    if (
      document.activeElement &&
      (document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA')
    ) {
      (document.activeElement as HTMLElement).blur();
    }
  };

  const goBack = useCallback(() => {
    blurActiveInput();
    window.history.back();
  }, []);

  const setActiveTab = useCallback((tab: NavTab) => {
    blurActiveInput();
    if (
      activeTabRef.current === tab &&
      !selectedPersonNameRef.current &&
      !selectedTransactionIdRef.current &&
      !repaymentModalTxIdRef.current &&
      !editingTransactionRef.current
    ) {
      return;
    }
    window.history.pushState(
      {
        tab,
        personName: null,
        transactionId: null,
        repaymentTxId: null,
        editingTxId: null,
        timestamp: Date.now(),
      },
      ''
    );
    setActiveTabState(tab);
    setSelectedPersonNameState(null);
    setSelectedTransactionIdState(null);
    setRepaymentModalTxIdState(null);
    setEditingTransactionState(null);
  }, []);

  const setSelectedPersonName = useCallback((name: string | null) => {
    blurActiveInput();
    if (name !== null) {
      if (selectedPersonNameRef.current === name) return;
      window.history.pushState(
        {
          tab: 'people',
          personName: name,
          transactionId: null,
          repaymentTxId: null,
          editingTxId: null,
          timestamp: Date.now(),
        },
        ''
      );
      setActiveTabState('people');
      setSelectedPersonNameState(name);
    } else {
      if (selectedPersonNameRef.current !== null) {
        window.history.back();
      }
    }
  }, []);

  const setSelectedTransactionId = useCallback((id: string | null) => {
    blurActiveInput();
    if (id !== null) {
      if (selectedTransactionIdRef.current === id) return;
      window.history.pushState(
        {
          tab: activeTabRef.current,
          personName: selectedPersonNameRef.current,
          transactionId: id,
          repaymentTxId: null,
          editingTxId: null,
          timestamp: Date.now(),
        },
        ''
      );
      setSelectedTransactionIdState(id);
    } else {
      if (selectedTransactionIdRef.current !== null) {
        window.history.back();
      }
    }
  }, []);

  const setRepaymentModalTxId = useCallback((id: string | null) => {
    blurActiveInput();
    if (id !== null) {
      if (repaymentModalTxIdRef.current === id) return;
      window.history.pushState(
        {
          tab: activeTabRef.current,
          personName: selectedPersonNameRef.current,
          transactionId: selectedTransactionIdRef.current || id,
          repaymentTxId: id,
          editingTxId: null,
          timestamp: Date.now(),
        },
        ''
      );
      setRepaymentModalTxIdState(id);
    } else {
      if (repaymentModalTxIdRef.current !== null) {
        window.history.back();
      }
    }
  }, []);

  const setEditingTransaction = useCallback((tx: Transaction | null) => {
    blurActiveInput();
    if (tx !== null) {
      window.history.pushState(
        {
          tab: activeTabRef.current,
          personName: selectedPersonNameRef.current,
          transactionId: selectedTransactionIdRef.current,
          repaymentTxId: null,
          editingTxId: tx.id,
          timestamp: Date.now(),
        },
        ''
      );
      setEditingTransactionState(tx);
    } else {
      if (editingTransactionRef.current !== null) {
        window.history.back();
      }
    }
  }, []);

  const navigateToPerson = useCallback((personName: string) => {
    blurActiveInput();
    window.history.pushState(
      {
        tab: 'people',
        personName,
        transactionId: null,
        repaymentTxId: null,
        editingTxId: null,
        timestamp: Date.now(),
      },
      ''
    );
    setActiveTabState('people');
    setSelectedPersonNameState(personName);
    setSelectedTransactionIdState(null);
    setRepaymentModalTxIdState(null);
    setEditingTransactionState(null);
  }, []);

  // Sync with LocalStorage whenever transactions change
  const persistTransactions = useCallback((newTxList: Transaction[]) => {
    setTransactions(newTxList);
    saveTransactions(newTxList);
  }, []);

  // Theme synchronization with document element
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      let isDark = false;
      if (theme === 'dark') {
        isDark = true;
      } else if (theme === 'light') {
        isDark = false;
      } else {
        isDark = mediaQuery.matches;
      }

      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    saveTheme(newTheme);
  };

  // Toast notification system
  const showToast = useCallback(
    (text: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = generateId();
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Initialize history stack and handle popstate (Android / browser Back)
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const currentState = window.history.state as AppNavState | null;

    if (!currentState || currentState.isRootGuard) {
      window.history.replaceState(
        {
          isRootGuard: true,
          tab: 'home',
          personName: null,
          transactionId: null,
          repaymentTxId: null,
          editingTxId: null,
        },
        ''
      );
      window.history.pushState(
        {
          isAppRoot: true,
          tab: 'home',
          personName: null,
          transactionId: null,
          repaymentTxId: null,
          editingTxId: null,
          timestamp: Date.now(),
        },
        ''
      );
    } else {
      if (currentState.tab) setActiveTabState(currentState.tab);
      if (currentState.personName) setSelectedPersonNameState(currentState.personName);
      if (currentState.transactionId) setSelectedTransactionIdState(currentState.transactionId);
      if (currentState.repaymentTxId) setRepaymentModalTxIdState(currentState.repaymentTxId);
      if (currentState.editingTxId) {
        const tx = transactionsRef.current.find(
          (t: Transaction) => t.id === currentState.editingTxId
        );
        if (tx) setEditingTransactionState(tx);
      }
    }

    const handlePopState = (e: PopStateEvent) => {
      blurActiveInput();
      const state = e.state as AppNavState | null;

      if (!state || state.isRootGuard) {
        // User reached root guard (pressed Back on Home)
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          // Double back press in 2s allows normal exit
          return;
        }
        lastBackPressRef.current = now;
        showToast('Press back again to exit', 'info');

        // Re-push root state to prevent accidental closing
        window.history.pushState(
          {
            isAppRoot: true,
            tab: 'home',
            personName: null,
            transactionId: null,
            repaymentTxId: null,
            editingTxId: null,
            timestamp: Date.now(),
          },
          ''
        );
        setActiveTabState('home');
        setSelectedPersonNameState(null);
        setSelectedTransactionIdState(null);
        setRepaymentModalTxIdState(null);
        setEditingTransactionState(null);
        return;
      }

      // Restore screen/modal state from history
      setActiveTabState(state.tab || 'home');
      setSelectedPersonNameState(state.personName || null);
      setSelectedTransactionIdState(state.transactionId || null);
      setRepaymentModalTxIdState(state.repaymentTxId || null);

      if (state.editingTxId) {
        const tx = transactionsRef.current.find(
          (t: Transaction) => t.id === state.editingTxId
        );
        setEditingTransactionState(tx || null);
      } else {
        setEditingTransactionState(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showToast]);

  // Derived calculations: Dashboard Totals
  const { borrowedOutstanding, lentOutstanding, totalOutstanding } =
    useMemo(() => {
      let borrowed = 0;
      let lent = 0;

      for (const tx of transactions) {
        const { remaining } = calculateTransactionDetails(tx);
        if (tx.type === 'borrowed') {
          borrowed += remaining;
        } else if (tx.type === 'lent') {
          lent += remaining;
        }
      }

      return {
        borrowedOutstanding: borrowed,
        lentOutstanding: lent,
        totalOutstanding: borrowed + lent,
      };
    }, [transactions]);

  // Derived: People aggregation
  const { people, uniquePeopleNames } = useMemo(() => {
    const map = new Map<string, Transaction[]>();

    for (const tx of transactions) {
      const name = (tx.personName || 'Unknown').trim();
      if (!map.has(name)) {
        map.set(name, []);
      }
      map.get(name)!.push(tx);
    }

    const peopleList: PersonSummary[] = [];
    const names: string[] = [];

    for (const [name, txList] of map.entries()) {
      names.push(name);
      let totalBorrowed = 0;
      let totalLent = 0;
      let totalRepaid = 0;
      let outstandingBorrowed = 0;
      let outstandingLent = 0;

      // Sort transactions newest first for latest date lookup
      const sorted = [...txList].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      const latestDate = sorted[0]?.date || '';

      for (const tx of txList) {
        const { originalAmount, totalRepaid: txRepaid, remaining } =
          calculateTransactionDetails(tx);
        totalRepaid += txRepaid;

        if (tx.type === 'borrowed') {
          totalBorrowed += originalAmount;
          outstandingBorrowed += remaining;
        } else {
          totalLent += originalAmount;
          outstandingLent += remaining;
        }
      }

      // Net outstanding: total outstanding lent + borrowed
      peopleList.push({
        name,
        totalBorrowed,
        totalLent,
        totalRepaid,
        outstandingBorrowed,
        outstandingLent,
        netOutstanding: outstandingBorrowed + outstandingLent,
        transactionCount: txList.length,
        latestDate,
        transactions: sorted,
      });
    }

    // Sort people by latest activity date
    peopleList.sort((a, b) => {
      // Prioritize people with remaining balance, then latest date
      if (b.netOutstanding > 0 && a.netOutstanding === 0) return 1;
      if (a.netOutstanding > 0 && b.netOutstanding === 0) return -1;
      return new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime();
    });

    return {
      people: peopleList,
      uniquePeopleNames: names.sort((a, b) => a.localeCompare(b)),
    };
  }, [transactions]);

  // Add Transaction
  const addTransaction = useCallback(
    (data: {
      personName: string;
      type: 'borrowed' | 'lent';
      amount: number;
      date: string;
      dueDate?: string;
      note?: string;
    }): Transaction => {
      const now = new Date().toISOString();
      const newTx: Transaction = {
        id: generateId(),
        personName: data.personName.trim(),
        type: data.type,
        amount: Number(data.amount),
        date: data.date,
        dueDate: data.dueDate?.trim() || undefined,
        note: data.note?.trim() || undefined,
        repayments: [],
        createdAt: now,
        updatedAt: now,
      };

      const updated = [newTx, ...transactions];
      persistTransactions(updated);
      showToast('Transaction saved', 'success');
      return newTx;
    },
    [transactions, persistTransactions, showToast]
  );

  // Update Transaction
  const updateTransaction = useCallback(
    (
      id: string,
      updates: {
        personName: string;
        type: 'borrowed' | 'lent';
        amount: number;
        date: string;
        dueDate?: string;
        note?: string;
      }
    ): boolean => {
      const existing = transactions.find((t) => t.id === id);
      if (!existing) return false;

      // Ensure new amount is not less than already repaid amount
      const currentRepaid = (existing.repayments || []).reduce(
        (sum, r) => sum + r.amount,
        0
      );
      if (updates.amount < currentRepaid) {
        showToast(
          `Amount cannot be less than already repaid ₹${currentRepaid}`,
          'error'
        );
        return false;
      }

      const updatedList = transactions.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            personName: updates.personName.trim(),
            type: updates.type,
            amount: Number(updates.amount),
            date: updates.date,
            dueDate: updates.dueDate?.trim() || undefined,
            note: updates.note?.trim() || undefined,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      });

      persistTransactions(updatedList);
      showToast('Transaction updated', 'success');
      return true;
    },
    [transactions, persistTransactions, showToast]
  );

  // Delete Transaction
  const deleteTransaction = useCallback(
    (id: string) => {
      const updated = transactions.filter((t) => t.id !== id);
      persistTransactions(updated);
      if (selectedTransactionId === id) {
        setSelectedTransactionId(null);
      }
      showToast('Transaction deleted', 'info');
    },
    [transactions, persistTransactions, selectedTransactionId, showToast]
  );

  // Add Repayment
  const addRepayment = useCallback(
    (
      transactionId: string,
      repaymentData: {
        amount: number;
        date: string;
        note?: string;
      }
    ): boolean => {
      const tx = transactions.find((t) => t.id === transactionId);
      if (!tx) return false;

      const { remaining } = calculateTransactionDetails(tx);
      const repAmount = Number(repaymentData.amount);

      if (repAmount <= 0) {
        showToast('Please enter a valid repayment amount', 'error');
        return false;
      }

      if (repAmount > remaining) {
        showToast(
          `Repayment cannot exceed remaining balance of ₹${remaining}`,
          'error'
        );
        return false;
      }

      const newRepayment: Repayment = {
        id: generateId(),
        amount: repAmount,
        date: repaymentData.date,
        note: repaymentData.note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const updatedList = transactions.map((item) => {
        if (item.id === transactionId) {
          return {
            ...item,
            repayments: [...(item.repayments || []), newRepayment],
            updatedAt: new Date().toISOString(),
          };
        }
        return item;
      });

      persistTransactions(updatedList);
      showToast('Repayment added', 'success');
      return true;
    },
    [transactions, persistTransactions, showToast]
  );

  // Delete Repayment
  const deleteRepayment = useCallback(
    (transactionId: string, repaymentId: string) => {
      const updatedList = transactions.map((item) => {
        if (item.id === transactionId) {
          return {
            ...item,
            repayments: (item.repayments || []).filter(
              (r) => r.id !== repaymentId
            ),
            updatedAt: new Date().toISOString(),
          };
        }
        return item;
      });

      persistTransactions(updatedList);
      showToast('Repayment removed', 'info');
    },
    [transactions, persistTransactions, showToast]
  );

  // Rename person across all transactions
  const updatePersonName = useCallback(
    (oldName: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;

      const updatedList = transactions.map((t) => {
        if (t.personName.toLowerCase() === oldName.toLowerCase()) {
          return {
            ...t,
            personName: trimmed,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      });

      persistTransactions(updatedList);
      if (selectedPersonName === oldName) {
        setSelectedPersonName(trimmed);
      }
      showToast(`Updated name to ${trimmed}`, 'success');
    },
    [transactions, persistTransactions, selectedPersonName, showToast]
  );

  // Delete person and their transactions
  const deletePerson = useCallback(
    (personName: string) => {
      const updatedList = transactions.filter(
        (t) => t.personName.toLowerCase() !== personName.toLowerCase()
      );
      persistTransactions(updatedList);
      if (selectedPersonName === personName) {
        setSelectedPersonName(null);
      }
      showToast(`Deleted all transactions for ${personName}`, 'info');
    },
    [transactions, persistTransactions, selectedPersonName, showToast]
  );

  // Export Backup
  const exportBackup = useCallback(() => {
    try {
      const jsonStr = exportDataAsJson(transactions);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `money-notes-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup downloaded successfully', 'success');
    } catch (err) {
      console.error('Export failed:', err);
      showToast('Failed to export backup', 'error');
    }
  }, [transactions, showToast]);

  // Import Backup
  const importBackup = useCallback(
    (jsonString: string) => {
      const validation = validateImportData(jsonString);
      if (!validation.isValid || !validation.transactions) {
        return {
          success: false,
          error: validation.error || 'Invalid backup file',
        };
      }

      persistTransactions(validation.transactions);
      showToast(
        `Imported ${validation.transactions.length} transactions successfully`,
        'success'
      );
      return {
        success: true,
        count: validation.transactions.length,
      };
    },
    [persistTransactions, showToast]
  );

  // Clear All Data
  const clearAllData = useCallback(() => {
    clearAllLocalStorage();
    setTransactions([]);
    setSelectedTransactionId(null);
    setSelectedPersonName(null);
    setRepaymentModalTxId(null);
    setEditingTransaction(null);
    setActiveTab('home');
    showToast('All data cleared from device', 'info');
  }, [showToast]);

  // Load sample notes (disabled: app maintains zero demo data)
  const loadSampleNotes = useCallback(() => {
    // No-op to strictly adhere to zero demo data policy
  }, []);

  const value = useMemo(
    () => ({
      transactions,
      theme,
      activeTab,
      toasts,
      selectedTransactionId,
      selectedPersonName,
      repaymentModalTxId,
      editingTransaction,
      borrowedOutstanding,
      lentOutstanding,
      totalOutstanding,
      people,
      uniquePeopleNames,
      setActiveTab,
      setTheme,
      setSelectedTransactionId,
      setSelectedPersonName,
      setRepaymentModalTxId,
      setEditingTransaction,
      navigateToPerson,
      goBack,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addRepayment,
      deleteRepayment,
      updatePersonName,
      deletePerson,
      exportBackup,
      importBackup,
      clearAllData,
      loadSampleNotes,
      showToast,
      dismissToast,
    }),
    [
      transactions,
      theme,
      activeTab,
      toasts,
      selectedTransactionId,
      selectedPersonName,
      repaymentModalTxId,
      editingTransaction,
      borrowedOutstanding,
      lentOutstanding,
      totalOutstanding,
      people,
      uniquePeopleNames,
      setActiveTab,
      setTheme,
      setSelectedTransactionId,
      setSelectedPersonName,
      setRepaymentModalTxId,
      setEditingTransaction,
      navigateToPerson,
      goBack,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addRepayment,
      deleteRepayment,
      updatePersonName,
      deletePerson,
      exportBackup,
      importBackup,
      clearAllData,
      loadSampleNotes,
      showToast,
      dismissToast,
    ]
  );

  return (
    <MoneyNotesContext.Provider value={value}>
      {children}
    </MoneyNotesContext.Provider>
  );
};

export const useMoneyNotes = (): MoneyNotesContextType => {
  const context = useContext(MoneyNotesContext);
  if (!context) {
    throw new Error('useMoneyNotes must be used within a MoneyNotesProvider');
  }
  return context;
};
