import React from 'react';
import confetti from 'canvas-confetti';
import { 
  Check, 
  Target, 
  Calendar, 
  Repeat, 
  CreditCard, 
  Receipt, 
  Briefcase, 
  Heart, 
  User, 
  Tag, 
  Edit3, 
  Trash2, 
  History,
  RotateCcw,
  Sparkles,
  Zap,
  AlertTriangle
} from 'lucide-react';
import { TodoItem, RecurrenceType, Category } from '../types/todo';
import { formatPeriodLabel, formatDateFriendly, getDueTodayInfo, getOverdueInfo } from '../utils/dateUtils';

interface TodoCardProps {
  todo: TodoItem;
  onToggleComplete: (id: string) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (id: string) => void;
  onViewHistory: (todo: TodoItem) => void;
  onResetCycle: (id: string) => void;
}

export const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  onToggleComplete,
  onEdit,
  onDelete,
  onViewHistory,
  onResetCycle,
}) => {
  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Celebratory confetti when checking off
    if (!todo.isCompleted) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 55,
        spread: 65,
        origin: { x, y },
        colors: ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#3b82f6']
      });
    }

    onToggleComplete(todo.id);
  };

  // Recurrence styling
  const recurrenceStyles: Record<RecurrenceType, { bg: string; text: string; label: string }> = {
    monthly: {
      bg: 'bg-indigo-500/10 border-indigo-500/20 dark:bg-indigo-500/15 dark:border-indigo-500/30',
      text: 'text-indigo-600 dark:text-indigo-400',
      label: 'Monthly'
    },
    weekly: {
      bg: 'bg-cyan-500/10 border-cyan-500/20 dark:bg-cyan-500/15 dark:border-cyan-500/30',
      text: 'text-cyan-600 dark:text-cyan-400',
      label: 'Weekly'
    },
    daily: {
      bg: 'bg-emerald-500/10 border-emerald-500/20 dark:bg-emerald-500/15 dark:border-emerald-500/30',
      text: 'text-emerald-600 dark:text-emerald-400',
      label: 'Daily'
    },
    yearly: {
      bg: 'bg-amber-500/10 border-amber-500/20 dark:bg-amber-500/15 dark:border-amber-500/30',
      text: 'text-amber-600 dark:text-amber-400',
      label: 'Yearly'
    },
    once: {
      bg: 'bg-slate-200/60 border-slate-300 dark:bg-slate-800/40 dark:border-slate-700/50',
      text: 'text-slate-700 dark:text-slate-300',
      label: 'One-Time'
    }
  };

  const recMeta = recurrenceStyles[todo.recurrence] || recurrenceStyles.once;
  const periodDisplay = formatPeriodLabel(todo.recurrence, todo.currentPeriodKey);
  const dueInfo = getDueTodayInfo(todo);
  const overdueInfo = getOverdueInfo(todo);

  // Category Icon helper
  const getCategoryMeta = (cat: Category) => {
    const lower = (cat || '').toLowerCase();
    if (lower.includes('finance') || lower.includes('money') || lower.includes('card')) {
      return { label: cat, icon: <CreditCard className="w-3.5 h-3.5 text-blue-500" /> };
    }
    if (lower.includes('bill') || lower.includes('utility')) {
      return { label: cat, icon: <Receipt className="w-3.5 h-3.5 text-amber-500" /> };
    }
    if (lower.includes('work') || lower.includes('career') || lower.includes('office')) {
      return { label: cat, icon: <Briefcase className="w-3.5 h-3.5 text-purple-500" /> };
    }
    if (lower.includes('health') || lower.includes('fitness') || lower.includes('habit')) {
      return { label: cat, icon: <Heart className="w-3.5 h-3.5 text-rose-500" /> };
    }
    if (lower.includes('personal') || lower.includes('message')) {
      return { label: cat, icon: <User className="w-3.5 h-3.5 text-emerald-500" /> };
    }
    return { label: cat, icon: <Tag className="w-3.5 h-3.5 text-slate-400" /> };
  };

  const catMeta = getCategoryMeta(todo.category);
  const pastCompletionsCount = todo.completionHistory?.length || 0;

  return (
    <div 
      className={`group relative rounded-3xl p-5 sm:p-6 transition-all duration-300 border card-luxury ${
        todo.isCompleted 
          ? 'bg-slate-100/50 dark:bg-slate-900/30 border-slate-200/60 dark:border-white/[0.04] opacity-75' 
          : overdueInfo.isOverdue
          ? 'bg-white/95 dark:bg-[#0c0f19]/90 border-rose-500/40 dark:border-rose-500/40 shadow-xl shadow-rose-500/5 hover:border-rose-500/70'
          : dueInfo.isDue
          ? 'bg-white/95 dark:bg-[#0c0f19]/90 border-amber-500/40 dark:border-amber-500/35 shadow-xl shadow-amber-500/5 hover:border-amber-500/70'
          : 'bg-white/90 dark:bg-[#0c0f19]/80 border-slate-200/90 dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-white/[0.15]'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Large Tactile Luxury Checkbox */}
        <button
          onClick={handleCheckboxClick}
          aria-label={todo.isCompleted ? 'Mark as incomplete' : 'Mark as completed'}
          className={`relative flex-shrink-0 mt-1 w-7 h-7 sm:w-8 sm:h-8 rounded-xl border-2 flex items-center justify-center transition-all duration-200 cursor-pointer ${
            todo.isCompleted
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/30 ring-2 ring-emerald-500/20'
              : overdueInfo.isOverdue
              ? 'border-rose-500/80 hover:border-rose-400 bg-rose-500/10 hover:bg-rose-500/20 ring-1 ring-rose-500/20'
              : dueInfo.isDue
              ? 'border-amber-500/80 hover:border-amber-400 bg-amber-500/10 hover:bg-amber-500/20 ring-1 ring-amber-500/20'
              : 'border-slate-300 dark:border-slate-600 hover:border-amber-500 dark:hover:border-amber-400 bg-slate-50 dark:bg-slate-950/60 hover:bg-amber-500/5'
          }`}
        >
          {todo.isCompleted && (
            <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3] text-white" />
          )}
        </button>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Top Badges Row */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {/* Overdue Badge if past deadline */}
            {overdueInfo.isOverdue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white shadow-sm shadow-rose-500/30">
                <AlertTriangle className="w-3 h-3 text-white" />
                <span>Overdue</span>
                {overdueInfo.reason && (
                  <span className="opacity-90 font-medium">({overdueInfo.reason})</span>
                )}
              </span>
            )}

            {/* Due Today Badge if active & due today */}
            {!overdueInfo.isOverdue && dueInfo.isDue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20">
                <Zap className="w-3 h-3 fill-slate-950" />
                <span>Due Today</span>
                {dueInfo.reason && (
                  <span className="opacity-80 font-medium">({dueInfo.reason})</span>
                )}
              </span>
            )}

            {/* Recurrence Pill */}
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${recMeta.bg} ${recMeta.text}`}>
              <Repeat className="w-3 h-3" />
              <span>{recMeta.label}</span>
            </span>

            {/* Current Cycle Pill */}
            {todo.recurrence !== 'once' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>{periodDisplay}</span>
              </span>
            )}

            {/* Category Tag */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]">
              {catMeta.icon}
              <span>{catMeta.label}</span>
            </span>

            {/* Target Value Tag (Luxury Metallic Gold Badge) */}
            {todo.targetValue && (
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500/15 via-amber-500/20 to-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 shadow-sm">
                <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Target: {todo.targetValue}</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className={`font-heading text-lg sm:text-xl font-bold tracking-tight transition-all break-words ${
            todo.isCompleted 
              ? 'line-through text-slate-400 dark:text-slate-500 font-normal' 
              : 'text-slate-900 dark:text-white'
          }`}>
            {todo.title}
          </h3>

          {/* Description / Notes */}
          {todo.description && (
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
              {todo.description}
            </p>
          )}

          {/* Bottom Info & Completed Status */}
          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400">
              {/* Due Date Indicator */}
              {todo.dueDate && (
                <div className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>Due: {todo.dueDate}</span>
                </div>
              )}

              {/* Status Message if completed */}
              {todo.isCompleted && todo.lastCompletedAt && (
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Done for {periodDisplay} ({formatDateFriendly(todo.lastCompletedAt)})</span>
                </div>
              )}
            </div>

            {/* Right Actions / History Button */}
            <div className="flex items-center gap-2 ml-auto">
              {/* Past history badge for recurring tasks */}
              {todo.recurrence !== 'once' && pastCompletionsCount > 0 && (
                <button
                  onClick={() => onViewHistory(todo)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold border border-slate-200 dark:border-white/[0.08] transition-colors shadow-sm"
                  title="View completion timeline for past cycles"
                >
                  <History className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                  <span>{pastCompletionsCount} past {pastCompletionsCount === 1 ? 'cycle' : 'cycles'}</span>
                </button>
              )}

              {/* Reset cycle manually if user wants */}
              {todo.isCompleted && todo.recurrence !== 'once' && (
                <button
                  onClick={() => onResetCycle(todo.id)}
                  title="Reset status for this cycle"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Edit */}
              <button
                onClick={() => onEdit(todo)}
                title="Edit task"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              {/* Delete */}
              <button
                onClick={() => {
                  if (confirm(`Delete "${todo.title}"?`)) {
                    onDelete(todo.id);
                  }
                }}
                title="Delete task"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
