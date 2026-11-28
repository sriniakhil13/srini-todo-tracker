import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  CreditCard, 
  TrendingUp, 
  Target 
} from 'lucide-react';
import { TodoItem } from '../types/todo';

interface StatsOverviewProps {
  todos: TodoItem[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ todos }) => {
  const total = todos.length;
  const completed = todos.filter(t => t.isCompleted).length;
  const active = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Monthly stats (useful for credit card targets, bills, etc.)
  const monthlyTodos = todos.filter(t => t.recurrence === 'monthly');
  const monthlyCompleted = monthlyTodos.filter(t => t.isCompleted).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
      {/* 1. Active Pending */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Pending Tasks
          </span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {active}
          </span>
          <span className="text-xs text-slate-400">to do</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500/30" />
      </div>

      {/* 2. Completed */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Done Current Cycle
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {completed}
          </span>
          <span className="text-xs text-emerald-400 font-medium">
            of {total}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/30" />
      </div>

      {/* 3. Monthly Targets (Credit cards & recurring) */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Monthly Targets
          </span>
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <CreditCard className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {monthlyCompleted}
          </span>
          <span className="text-xs text-slate-400">
            /{monthlyTodos.length} achieved
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/30" />
      </div>

      {/* 4. Overall Completion Rate */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Cycle Progress
          </span>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white">
            {percentage}%
          </span>
          <span className="text-xs text-indigo-400 font-medium">
            {percentage === 100 && total > 0 ? 'All done! 🎉' : 'in progress'}
          </span>
        </div>
        {/* Progress bar line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
