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
    
    // If not completed yet, trigger celebratory confetti!
    if (!todo.isCompleted) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { x, y },
        colors: ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ec4899']
      });
    }

    onToggleComplete(todo.id);
  };

  // Recurrence styling
  const recurrenceStyles: Record<RecurrenceType, { bg: string; text: string; label: string }> = {
    monthly: {
      bg: 'bg-indigo-500/10 border-indigo-500/20',
      text: 'text-indigo-400',
      label: 'Monthly'
    },
    weekly: {
      bg: 'bg-cyan-500/10 border-cyan-500/20',
      text: 'text-cyan-400',
      label: 'Weekly'
    },
    daily: {
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      text: 'text-emerald-400',
      label: 'Daily'
    },
    yearly: {
      bg: 'bg-amber-500/10 border-amber-500/20',
      text: 'text-amber-400',
      label: 'Yearly'
    },
    once: {
      bg: 'bg-slate-700/20 border-slate-700/30',
      text: 'text-slate-300',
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
      return { label: cat, icon: <CreditCard className="w-3.5 h-3.5 text-blue-400" /> };
    }
    if (lower.includes('bill') || lower.includes('utility')) {
      return { label: cat, icon: <Receipt className="w-3.5 h-3.5 text-amber-400" /> };
    }
    if (lower.includes('work') || lower.includes('career') || lower.includes('office')) {
      return { label: cat, icon: <Briefcase className="w-3.5 h-3.5 text-purple-400" /> };
    }
    if (lower.includes('health') || lower.includes('fitness') || lower.includes('habit')) {
      return { label: cat, icon: <Heart className="w-3.5 h-3.5 text-rose-400" /> };
    }
    if (lower.includes('personal') || lower.includes('message')) {
      return { label: cat, icon: <User className="w-3.5 h-3.5 text-teal-400" /> };
    }
    return { label: cat, icon: <Tag className="w-3.5 h-3.5 text-slate-400" /> };
  };

  const catMeta = getCategoryMeta(todo.category);
  const pastCompletionsCount = todo.completionHistory?.length || 0;

  return (
    <div 
      className={`group relative rounded-2xl p-5 sm:p-6 transition-all duration-300 border ${
        todo.isCompleted 
          ? 'bg-slate-900/40 border-slate-800/60 opacity-85' 
          : overdueInfo.isOverdue
          ? 'bg-slate-900/90 border-rose-500/50 shadow-xl shadow-rose-500/5 hover:border-rose-500/70'
          : dueInfo.isDue
          ? 'bg-slate-900/90 border-amber-500/40 shadow-xl shadow-amber-500/5 hover:border-amber-500/70'
          : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-blue-900/10'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Large Tactile Checkbox */}
        <button
          onClick={handleCheckboxClick}
          aria-label={todo.isCompleted ? 'Mark as incomplete' : 'Mark as completed'}
          className={`relative flex-shrink-0 mt-0.5 w-7 h-7 sm:w-8 sm:h-8 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
            todo.isCompleted
              ? 'bg-emerald-500 border-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 ring-2 ring-emerald-500/20'
              : overdueInfo.isOverdue
              ? 'border-rose-500/80 hover:border-rose-400 bg-rose-500/10 hover:bg-rose-500/20 ring-1 ring-rose-500/30'
              : dueInfo.isDue
              ? 'border-amber-500/80 hover:border-amber-400 bg-amber-500/10 hover:bg-amber-500/20 ring-1 ring-amber-500/30'
              : 'border-slate-600 hover:border-blue-400 bg-slate-950/60 hover:bg-blue-500/10'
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
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30">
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
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>{periodDisplay}</span>
              </span>
            )}

            {/* Category Tag */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/50">
              {catMeta.icon}
              <span>{catMeta.label}</span>
            </span>

            {/* Target Value Tag (e.g. ₹1,00,000 or Statement) */}
            {todo.targetValue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                <Target className="w-3 h-3 text-amber-400" />
                <span>Target: {todo.targetValue}</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className={`text-base sm:text-lg font-bold tracking-tight transition-all break-words ${
            todo.isCompleted ? 'line-through text-slate-400 font-medium' : 'text-slate-100'
          }`}>
            {todo.title}
          </h3>

          {/* Description / Notes */}
          {todo.description && (
            <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
              {todo.description}
            </p>
          )}

          {/* Bottom Info & Completed Status */}
          <div className="mt-4 pt-3 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-slate-400">
              {/* Due Date Indicator */}
              {todo.dueDate && (
                <div className="flex items-center gap-1 font-medium text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  <span>Due: {todo.dueDate}</span>
                </div>
              )}

              {/* Status Message if completed */}
              {todo.isCompleted && todo.lastCompletedAt && (
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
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
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800/90 hover:bg-slate-700 text-slate-300 text-[11px] font-medium border border-slate-700/60 transition-colors"
                  title="View completion timeline for past cycles"
                >
                  <History className="w-3 h-3 text-indigo-400" />
                  <span>{pastCompletionsCount} past {pastCompletionsCount === 1 ? 'cycle' : 'cycles'}</span>
                </button>
              )}

              {/* Reset cycle manually if user wants */}
              {todo.isCompleted && todo.recurrence !== 'once' && (
                <button
                  onClick={() => onResetCycle(todo.id)}
                  title="Reset status for this cycle"
                  className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Edit */}
              <button
                onClick={() => onEdit(todo)}
                title="Edit task"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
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
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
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
