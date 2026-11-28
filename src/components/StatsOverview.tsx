import React from 'react';
import { 
  Zap,
  CheckCircle2, 
  CalendarRange, 
  Target 
} from 'lucide-react';
import { TodoItem } from '../types/todo';
import { getDueTodayInfo } from '../utils/dateUtils';

interface StatsOverviewProps {
  todos: TodoItem[];
  completedTodayCount: number;
  onSelectDueTodayView?: () => void;
  onSelectMonthlyView?: () => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ 
  todos, 
  completedTodayCount,
  onSelectDueTodayView,
  onSelectMonthlyView 
}) => {
  const currentMonthName = new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date());

  // Due today count
  const dueTodayTasks = todos.filter(t => getDueTodayInfo(t).isDue);
  const dueTodayCount = dueTodayTasks.length;

  // Monthly stats (Credit card targets, bills, monthly milestones)
  const monthlyTodos = todos.filter(t => t.recurrence === 'monthly');
  const monthlyCompleted = monthlyTodos.filter(t => t.isCompleted).length;

  // Overall active cycle completion
  const total = todos.length;
  const totalCompletedInCurrentCycle = todos.filter(t => t.isCompleted).length;
  const overallPercentage = total > 0 ? Math.round((totalCompletedInCurrentCycle / total) * 100) : 0;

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

      {/* 2. Done Today (CLEAR & UNAMBIGUOUS) */}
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

      {/* 3. Monthly Targets (Generic monthly goals: savings, projects, fitness, bills, etc.) */}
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

      {/* 4. Active Cycle Progress */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Current Cycle
          </span>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {overallPercentage}%
          </span>
          <span className="text-xs text-indigo-400 font-medium">
            ({totalCompletedInCurrentCycle}/{total} items)
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          All active recurring cycles
        </p>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${overallPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
