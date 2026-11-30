import React from 'react';
import { Zap, CheckCircle2, ArrowRight, CalendarRange } from 'lucide-react';
import { TodoItem, ViewFilter } from '../types/todo';
import { isLastDayOfMonth, isLastDayOfWeek, getDaysLeftInMonth } from '../utils/dateUtils';

interface DueTodayBannerProps {
  dueTasks: TodoItem[];
  completedTodayCount: number;
  monthlyTasksCount: number;
  currentView: ViewFilter;
  onSelectDueTodayView: () => void;
  onSelectMonthlyView?: () => void;
}

export const DueTodayBanner: React.FC<DueTodayBannerProps> = ({
  dueTasks,
  completedTodayCount,
  monthlyTasksCount,
  currentView,
  onSelectDueTodayView,
  onSelectMonthlyView,
}) => {
  const isMonthEnd = isLastDayOfMonth();
  const isWeekEnd = isLastDayOfWeek();
  const daysLeftInMonth = getDaysLeftInMonth();
  const todayDateNum = new Date().getDate();
  const currentMonthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date());
  const isMonthStart = todayDateNum <= 3;
  const totalDue = dueTasks.length;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 dark:border-amber-500/25 p-4 sm:p-5 mb-6 backdrop-blur-xl shadow-lg shadow-amber-500/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Side: Notice & Context */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-500 dark:text-amber-400 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
            <Zap className="w-5 h-5 fill-amber-500 dark:fill-amber-400" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                {totalDue > 0 
                  ? `${totalDue} Task${totalDue === 1 ? '' : 's'} Due Today` 
                  : isMonthStart 
                  ? `Welcome to ${currentMonthName}!` 
                  : 'All Caught Up For Today!'}
              </h2>
              {totalDue > 0 ? (
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-slate-950 rounded-full shadow-sm">
                  Action Required
                </span>
              ) : isMonthStart && (
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 rounded-full shadow-sm">
                  New Cycle Active
                </span>
              )}
            </div>

            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {totalDue > 0 ? (
                <>
                  Includes today's daily habits, one-off todos
                  {isMonthEnd && ', plus final-day monthly targets'}
                  {isWeekEnd && ', plus end-of-week reviews'}
                  {!isMonthEnd && ` (${daysLeftInMonth} days left in month cycle)`}.
                </>
              ) : isMonthStart && monthlyTasksCount > 0 ? (
                <>Your recurring monthly targets have automatically reset and are fresh for {currentMonthName}.</>
              ) : (
                <>Great job! You have cleared all targets and daily items due for today.</>
              )}
            </p>
          </div>
        </div>

        {/* Right Side: Quick Action & Progress */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {completedTodayCount > 0 && (
            <div className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-emerald-500/30 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shadow-sm">
              <CheckCircle2 className="w-4 h-4" />
              <span>{completedTodayCount} done today</span>
            </div>
          )}

          {currentView !== 'due_today' && totalDue > 0 && (
            <button
              onClick={onSelectDueTodayView}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all active:scale-95"
            >
              <span>View Due Today</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          {currentView !== 'monthly' && totalDue === 0 && monthlyTasksCount > 0 && onSelectMonthlyView && (
            <button
              onClick={onSelectMonthlyView}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 font-bold text-xs sm:text-sm shadow-sm transition-all active:scale-95"
            >
              <CalendarRange className="w-4 h-4" />
              <span>View {currentMonthName} Goals ({monthlyTasksCount})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
