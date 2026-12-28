import React, { useState, useMemo } from 'react';
import { useMoneyNotes } from '../../context/MoneyNotesContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Users, Search, Plus, ArrowDownLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const PeopleScreen: React.FC = () => {
  const { people, setSelectedPersonName, setActiveTab } = useMoneyNotes();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPeople = useMemo(() => {
    if (!searchQuery.trim()) return people;
    const query = searchQuery.toLowerCase().trim();
    return people.filter((p) => p.name.toLowerCase().includes(query));
  }, [people, searchQuery]);

  return (
    <div className="space-y-5 pb-24 md:pb-8">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            People
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {people.length} {people.length === 1 ? 'person' : 'people'} tracked
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('add')}
          className="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Note</span>
        </button>
      </div>

      {/* Search Input */}
      {people.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search people..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-white text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Clear search"
            >
              <Search className="hidden" />
              <span className="text-sm font-bold leading-none">&times;</span>
            </button>
          )}
        </div>
      )}

      {/* People Cards or Empty State */}
      {people.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No people added yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            People will automatically appear here when you add money notes.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className="min-h-[44px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Transaction</span>
            </button>
          </div>
        </div>
      ) : filteredPeople.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            No people found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            No one matches &ldquo;{searchQuery}&rdquo;.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
            >
              Clear search
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPeople.map((person) => {
            const hasLentOutstanding = person.outstandingLent > 0;
            const hasBorrowedOutstanding = person.outstandingBorrowed > 0;
            const isSettled = person.netOutstanding === 0;

            // Determine dominant type representation
            const primaryType =
              person.outstandingLent >= person.outstandingBorrowed
                ? 'Lent'
                : 'Borrowed';
            const primaryAmount =
              person.outstandingLent >= person.outstandingBorrowed
                ? person.totalLent
                : person.totalBorrowed;

            return (
              <div
                key={person.name}
                onClick={() => setSelectedPersonName(person.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPersonName(person.name);
                  }
                }}
                className="group w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Avatar initial */}
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center justify-center shrink-0 uppercase">
                      {person.name.charAt(0)}
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {person.name}
                      </h4>

                      {/* Clean unboxed metadata */}
                      <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span
                          className={`font-medium ${
                            isSettled
                              ? 'text-slate-600 dark:text-slate-400'
                              : primaryType === 'Lent'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-indigo-600 dark:text-indigo-400'
                          }`}
                        >
                          {primaryType} · {formatCurrency(primaryAmount)}
                        </span>
                        {person.latestDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{formatDate(person.latestDate, 'short')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right side: Remaining balance */}
                  <div className="text-right shrink-0">
                    {isSettled ? (
                      <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Settled</span>
                      </div>
                    ) : (
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Remaining
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(person.netOutstanding)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
