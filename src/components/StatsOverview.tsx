import React from 'react';
import { 
  Zap,
  CheckCircle2, 
  CalendarRange, 
  AlertTriangle 
} from 'lucide-react';
import { TodoItem } from '../types/todo';
import { getDueTodayInfo, getOverdueInfo } from '../utils/dateUtils';

interface StatsOverviewProps {
  todos: TodoItem[];
  completedTodayCount: number;
  onSelectDueTodayView?: () => void;
  onSelectOverdueView?: () => void;
  onSelectMonthlyView?: () => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ 
  todos, 
  completedTodayCount,
  onSelectDueTodayView,
  onSelectOverdueView,
  onSelectMonthlyView 
}) => {
  const currentMonthName = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date());

  // Due today count
  const dueTodayTasks = todos.filter(t => getDueTodayInfo(t).isDue);
  const dueTodayCount = dueTodayTasks.length;

  // Overdue count
  const overdueTasks = todos.filter(t => getOverdueInfo(t).isOverdue);
  const overdueCount = overdueTasks.length;

  // Monthly stats
  const monthlyTodos = todos.filter(t => t.recurrence === 'monthly');
  const monthlyCompleted = monthlyTodos.filter(t => t.isCompleted).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
      {/* 1. Due Today (High Priority Spotlight) */}
      <div 
        onClick={onSelectDueTodayView}
        className="p-4 sm:p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/30 hover:border-amber-500/60 dark:border-amber-500/25 dark:hover:border-amber-500/50 backdrop-blur-xl relative overflow-hidden group cursor-pointer transition-all shadow-sm hover:shadow-lg hover:shadow-amber-500/10 hover:-translate-y-0.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-700 dark:text-amber-400 stroke-[2.5]" />
            <span>Due Today</span>
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-500/25 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform shadow-xs">
            <Zap className="w-4 h-4 fill-amber-500 dark:fill-amber-400 text-amber-700 dark:text-amber-300 stroke-[2]" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-heading text-3xl sm:text-4xl font-extrabold text-amber-700 dark:text-amber-300 tracking-tight">
            {dueTodayCount}
          </span>
          <span className="text-xs text-amber-800 dark:text-amber-400/90 font-semibold">
            needs action
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Daily + today's deadlines
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />
      </div>

      {/* 2. Overdue */}
      <div 
        onClick={onSelectOverdueView}
        className={`p-4 sm:p-5 rounded-2xl backdrop-blur-xl relative overflow-hidden group cursor-pointer transition-all border shadow-sm hover:-translate-y-0.5 ${
          overdueCount > 0
            ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/60 hover:shadow-lg hover:shadow-rose-500/10'
            : 'bg-white/80 dark:bg-slate-900/60 border-slate-200 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
            overdueCount > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
          }`}>
            <AlertTriangle className={`w-3.5 h-3.5 stroke-[2.5] ${overdueCount > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500'}`} />
            <span>Overdue</span>
          </span>
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${
            overdueCount > 0
              ? 'bg-rose-500 text-white shadow-xs'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
          }`}>
            <AlertTriangle className="w-4 h-4 stroke-[2.5]" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className={`font-heading text-3xl sm:text-4xl font-extrabold tracking-tight ${
            overdueCount > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'
          }`}>
            {overdueCount}
          </span>
          <span className={`text-xs font-semibold ${
            overdueCount > 0 ? 'text-rose-700 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
          }`}>
            {overdueCount === 0 ? 'all caught up' : 'past deadline'}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          {overdueCount > 0 ? 'Immediate catch-up needed' : 'No missed deadlines'}
        </p>
        <div className={`absolute bottom-0 left-0 right-0 h-1 ${
          overdueCount > 0 ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-800'
        }`} />
      </div>

      {/* 3. Done Today */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-slate-700 backdrop-blur-xl relative overflow-hidden group transition-all shadow-sm hover:shadow-lg hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Done Today
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {completedTodayCount}
          </span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            cleared today
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Checked off on {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date())}
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/50" />
      </div>

      {/* 4. Monthly Goals */}
      <div 
        onClick={onSelectMonthlyView}
        className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-slate-700 backdrop-blur-xl relative overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 cursor-pointer transition-all shadow-sm"
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Monthly Goals
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <CalendarRange className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {monthlyCompleted}
          </span>
          <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">
            of {monthlyTodos.length} achieved
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          {currentMonthName} monthly milestones
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/50" />
      </div>
    </div>
  );
};
