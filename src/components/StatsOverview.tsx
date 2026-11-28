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
      {/* 1. Due Today */}
      <div 
        onClick={onSelectDueTodayView}
        className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-md relative overflow-hidden group hover:border-amber-500/60 cursor-pointer transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-amber-400" />
            <span>Due Today</span>
          </span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Zap className="w-4 h-4 fill-amber-400" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-300">
            {dueTodayCount}
          </span>
          <span className="text-xs text-amber-400/80 font-medium">
            needs action
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Daily + today's deadlines
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />
      </div>

      {/* 2. Overdue (REPLACES CURRENT CYCLE) */}
      <div 
        onClick={onSelectOverdueView}
        className={`p-4 rounded-2xl backdrop-blur-md relative overflow-hidden group cursor-pointer transition-all border ${
          overdueCount > 0
            ? 'bg-rose-500/10 border-rose-500/30 hover:border-rose-500/60'
            : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700/80'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
            overdueCount > 0 ? 'text-rose-400' : 'text-slate-400'
          }`}>
            <AlertTriangle className={`w-3.5 h-3.5 ${overdueCount > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
            <span>Overdue</span>
          </span>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform ${
            overdueCount > 0
              ? 'bg-rose-500/20 border border-rose-500/30 text-rose-400'
              : 'bg-slate-800 text-slate-500'
          }`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className={`text-2xl sm:text-3xl font-extrabold ${
            overdueCount > 0 ? 'text-rose-300' : 'text-white'
          }`}>
            {overdueCount}
          </span>
          <span className={`text-xs font-medium ${
            overdueCount > 0 ? 'text-rose-400' : 'text-slate-400'
          }`}>
            {overdueCount === 0 ? 'all caught up' : 'past deadline'}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          {overdueCount > 0 ? 'Needs immediate catch-up' : 'No missed deadlines'}
        </p>
        <div className={`absolute bottom-0 left-0 right-0 h-1 ${
          overdueCount > 0 ? 'bg-rose-500' : 'bg-slate-700'
        }`} />
      </div>

      {/* 3. Done Today */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Done Today
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {completedTodayCount}
          </span>
          <span className="text-xs text-emerald-400 font-medium">
            cleared today
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Checked off on {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date())}
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/30" />
      </div>

      {/* 4. Monthly Goals */}
      <div 
        onClick={onSelectMonthlyView}
        className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 cursor-pointer transition-all"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Monthly Goals
          </span>
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <CalendarRange className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {monthlyCompleted}
          </span>
          <span className="text-xs text-blue-400 font-medium">
            of {monthlyTodos.length} achieved
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          {currentMonthName} monthly goals & tasks
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/30" />
      </div>
    </div>
  );
};
