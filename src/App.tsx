/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  MoneyNotesProvider,
  useMoneyNotes,
} from './context/MoneyNotesContext';
import { DesktopHeader, BottomNavigation } from './components/common/Navigation';
import { ToastContainer } from './components/common/ToastContainer';
import { HomeScreen } from './components/screens/HomeScreen';
import { PeopleScreen } from './components/screens/PeopleScreen';
import { AddTransactionScreen } from './components/screens/AddTransactionScreen';
import { HistoryScreen } from './components/screens/HistoryScreen';
import { SettingsScreen } from './components/screens/SettingsScreen';
import { TransactionDetailsModal } from './components/modals/TransactionDetailsModal';
import { PersonDetailsModal } from './components/modals/PersonDetailsModal';
import { AddRepaymentModal } from './components/modals/AddRepaymentModal';
import { EditTransactionModal } from './components/modals/EditTransactionModal';

const MainContent: React.FC = () => {
  const {
    activeTab,
    selectedTransactionId,
    setSelectedTransactionId,
    selectedPersonName,
    setSelectedPersonName,
    repaymentModalTxId,
    setRepaymentModalTxId,
    editingTransaction,
    setEditingTransaction,
    transactions,
  } = useMoneyNotes();

  const currentSelectedTx = transactions.find(
    (t) => t.id === selectedTransactionId
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Top Navigation Bar */}
      <DesktopHeader />

      {/* Main Screen Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'people' && <PeopleScreen />}
        {activeTab === 'add' && <AddTransactionScreen />}
        {activeTab === 'history' && <HistoryScreen />}
        {activeTab === 'settings' && <SettingsScreen />}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNavigation />

      {/* Global Toast Notifications */}
      <ToastContainer />

      {/* Transaction Details Modal */}
      <TransactionDetailsModal
        isOpen={Boolean(selectedTransactionId)}
        transactionId={selectedTransactionId}
        onClose={() => setSelectedTransactionId(null)}
        onAddRepayment={() => {
          if (selectedTransactionId) {
            setRepaymentModalTxId(selectedTransactionId);
          }
        }}
        onEdit={() => {
          if (currentSelectedTx) {
            setEditingTransaction(currentSelectedTx);
          }
        }}
      />

      {/* Person Details Modal */}
      <PersonDetailsModal
        isOpen={Boolean(selectedPersonName)}
        personName={selectedPersonName}
        onClose={() => setSelectedPersonName(null)}
      />

      {/* Add Repayment Modal */}
      <AddRepaymentModal
        isOpen={Boolean(repaymentModalTxId)}
        transactionId={repaymentModalTxId}
        onClose={() => setRepaymentModalTxId(null)}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        isOpen={Boolean(editingTransaction)}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <MoneyNotesProvider>
      <MainContent />
    </MoneyNotesProvider>
  );
}
