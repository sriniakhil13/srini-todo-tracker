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
  Zap,
  AlertTriangle,
  Tag
} from 'lucide-react';

interface FilterBarProps {
  filter: FilterState;
  categories: string[];
  onChangeFilter: (updater: (prev: FilterState) => FilterState) => void;
  activeCounts: Record<string, number>;
  dueTodayCount: number;
  overdueCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ 
  filter, 
  categories,
  onChangeFilter,
  activeCounts,
  dueTodayCount,
  overdueCount,
}) => {
  const viewOptions: Array<{ 
    id: ViewFilter; 
    label: string; 
    badgeType?: 'amber' | 'rose' | 'default';
  }> = [
    { id: 'due_today', label: 'Due Today', badgeType: 'amber' },
    { id: 'overdue', label: 'Overdue', badgeType: 'rose' },
    { id: 'all', label: 'All Tasks', badgeType: 'default' },
    { id: 'monthly', label: 'Monthly', badgeType: 'default' },
    { id: 'weekly', label: 'Weekly', badgeType: 'default' },
    { id: 'daily', label: 'Daily', badgeType: 'default' },
    { id: 'yearly', label: 'Yearly', badgeType: 'default' },
    { id: 'once', label: 'One-Time', badgeType: 'default' },
  ];

  const renderTabIcon = (id: ViewFilter, isSelected: boolean) => {
    if (id === 'due_today') {
      if (isSelected) {
        return <Zap className="w-3.5 h-3.5 fill-slate-950 text-slate-950 stroke-[2.5]" />;
      }
      return <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:text-amber-400 stroke-[2]" />;
    }
    if (id === 'overdue') {
      if (isSelected) {
        return <AlertTriangle className="w-3.5 h-3.5 text-white stroke-[2.5]" />;
      }
      return <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 stroke-[2.5]" />;
    }
    return null;
  };

  const getCategoryIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('finance') || lower.includes('money') || lower.includes('card')) {
      return <CreditCard className="w-3.5 h-3.5 text-blue-500" />;
    }
    if (lower.includes('bill') || lower.includes('utility')) {
      return <Receipt className="w-3.5 h-3.5 text-amber-500" />;
    }
    if (lower.includes('work') || lower.includes('career') || lower.includes('office')) {
      return <Briefcase className="w-3.5 h-3.5 text-purple-500" />;
    }
    if (lower.includes('health') || lower.includes('fitness') || lower.includes('habit')) {
      return <Heart className="w-3.5 h-3.5 text-rose-500" />;
    }
    if (lower.includes('personal') || lower.includes('message')) {
      return <User className="w-3.5 h-3.5 text-emerald-500" />;
    }
    return <Tag className="w-3.5 h-3.5 text-slate-400" />;
  };

  const categoryOptions = [
    { id: 'all', label: 'All Categories', icon: undefined },
    ...categories.map(cat => ({
      id: cat,
      label: cat,
      icon: getCategoryIcon(cat)
    }))
  ];

  return (
    <div className="space-y-3 sm:space-y-4 mb-6">
      {/* Top Filter Row: View Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Recurrence / View Period Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-white/[0.08] rounded-2xl overflow-x-auto no-scrollbar scroll-smooth shadow-sm backdrop-blur-xl">
          {viewOptions.map((opt) => {
            const isSelected = filter.view === opt.id;
            let count = 0;
            if (opt.id === 'due_today') count = dueTodayCount;
            else if (opt.id === 'overdue') count = overdueCount;
            else if (opt.id === 'all') count = activeCounts.all;
            else count = activeCounts[opt.id] ?? 0;

            let tabClasses = 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/60';
            if (isSelected) {
              if (opt.badgeType === 'amber') {
                tabClasses = 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/25';
              } else if (opt.badgeType === 'rose') {
                tabClasses = 'bg-rose-600 text-white font-bold shadow-md shadow-rose-600/25';
              } else {
                tabClasses = 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold shadow-sm';
              }
            } else {
              if (opt.id === 'overdue') {
                tabClasses = count > 0 
                  ? 'text-rose-700 dark:text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400';
              } else if (opt.id === 'due_today') {
                tabClasses = 'text-amber-800 dark:text-amber-300 bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 font-semibold';
              }
            }

            return (
              <button
                key={opt.id}
                onClick={() => onChangeFilter(f => ({ ...f, view: opt.id }))}
                className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${tabClasses}`}
              >
                {renderTabIcon(opt.id, isSelected)}
                <span>{opt.label}</span>
                {count > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isSelected
                      ? opt.badgeType === 'amber'
                        ? 'bg-slate-950 text-amber-400'
                        : opt.badgeType === 'rose'
                        ? 'bg-white/30 text-white'
                        : 'bg-white/20 dark:bg-slate-950/20'
                      : opt.id === 'overdue'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : opt.id === 'due_today'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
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
            className="w-full bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-white/[0.08] rounded-xl pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all shadow-sm"
          />
          {filter.searchQuery && (
            <button
              onClick={() => onChangeFilter(f => ({ ...f, searchQuery: '' }))}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Secondary Filter Row: Status Toggle & Category Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        {/* Status Pills */}
        <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/60 border border-slate-200/90 dark:border-white/[0.08] p-0.5 rounded-xl shadow-sm">
          {(['active', 'all', 'completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => onChangeFilter(f => ({ ...f, status: st }))}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                filter.status === st
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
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
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold shadow-sm'
                    : 'border-slate-200 dark:border-white/[0.07] bg-white/60 dark:bg-slate-900/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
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
