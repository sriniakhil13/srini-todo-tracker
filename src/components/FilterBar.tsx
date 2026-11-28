import React from 'react';
import { 
  FilterState, 
  ViewFilter, 
  Category 
} from '../types/todo';
import { 
  Search, 
  CreditCard, 
  Receipt, 
  Briefcase, 
  Heart, 
  User, 
  X,
  Zap
} from 'lucide-react';

interface FilterBarProps {
  filter: FilterState;
  onChangeFilter: (updater: (prev: FilterState) => FilterState) => void;
  activeCounts: Record<string, number>;
  dueTodayCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ 
  filter, 
  onChangeFilter,
  activeCounts,
  dueTodayCount
}) => {
  const viewOptions: Array<{ id: ViewFilter; label: string; icon?: React.ReactNode; isSpecial?: boolean }> = [
    { 
      id: 'due_today', 
      label: 'Due Today', 
      icon: <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400 animate-pulse" />, 
      isSpecial: true 
    },
    { id: 'all', label: 'All Tasks' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'weekly', label: 'Weekly' },
    { id: 'daily', label: 'Daily' },
    { id: 'yearly', label: 'Yearly' },
    { id: 'once', label: 'One-Time' },
  ];

  const categoryOptions: Array<{ id: 'all' | Category; label: string; icon?: React.ReactNode }> = [
    { id: 'all', label: 'All Categories' },
    { id: 'finance', label: 'Credit Card & Finance', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { id: 'bills', label: 'Bills & Utilities', icon: <Receipt className="w-3.5 h-3.5" /> },
    { id: 'personal', label: 'Personal & Messages', icon: <User className="w-3.5 h-3.5" /> },
    { id: 'health', label: 'Health & Habits', icon: <Heart className="w-3.5 h-3.5" /> },
    { id: 'work', label: 'Work', icon: <Briefcase className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-3 sm:space-y-4 mb-6">
      {/* Top Filter Row: View Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Recurrence / View Period Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900/90 border border-slate-800 rounded-2xl overflow-x-auto no-scrollbar scroll-smooth">
          {viewOptions.map((opt) => {
            const isSelected = filter.view === opt.id;
            const count = opt.id === 'due_today' 
              ? dueTodayCount 
              : opt.id === 'all' 
              ? activeCounts.all 
              : activeCounts[opt.id] ?? 0;

            return (
              <button
                key={opt.id}
                onClick={() => onChangeFilter(f => ({ ...f, view: opt.id }))}
                className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? opt.isSpecial
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30'
                      : 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                    : opt.isSpecial
                      ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
                {count > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isSelected
                      ? opt.isSpecial 
                        ? 'bg-slate-950 text-amber-400' 
                        : 'bg-white/20 text-white'
                      : opt.isSpecial
                        ? 'bg-amber-500/30 text-amber-300'
                        : 'bg-slate-800 text-slate-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[200px] sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks, card targets..."
            value={filter.searchQuery}
            onChange={(e) => onChangeFilter(f => ({ ...f, searchQuery: e.target.value }))}
            className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          {filter.searchQuery && (
            <button
              onClick={() => onChangeFilter(f => ({ ...f, searchQuery: '' }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Secondary Filter Row: Status Toggle & Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        {/* Status Pills */}
        <div className="flex items-center gap-1 bg-slate-900/60 border border-slate-800/80 p-0.5 rounded-xl">
          {(['active', 'all', 'completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => onChangeFilter(f => ({ ...f, status: st }))}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                filter.status === st
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'active' ? 'To Do (Pending)' : st}
            </button>
          ))}
        </div>

        {/* Category quick selectors */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {categoryOptions.map((cat) => {
            const isSelected = filter.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onChangeFilter(f => ({ ...f, category: cat.id }))}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-all ${
                  isSelected
                    ? 'border-blue-500/40 bg-blue-500/10 text-blue-300'
                    : 'border-slate-800/80 bg-slate-900/40 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
