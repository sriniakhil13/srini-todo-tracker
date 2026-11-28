import React from 'react';
import { 
  X, 
  History, 
  CheckCircle2, 
  Calendar 
} from 'lucide-react';
import { TodoItem } from '../types/todo';
import { formatPeriodLabel, formatDateFriendly } from '../utils/dateUtils';

interface HistoryModalProps {
  todo: TodoItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ todo, isOpen, onClose }) => {
  if (!isOpen || !todo) return null;

  const history = todo.completionHistory || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md bg-white dark:bg-[#0c0f19] border border-slate-200 dark:border-white/[0.1] rounded-3xl p-6 shadow-2xl overflow-y-auto max-h-[85vh] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-slate-900 dark:text-white">Completion History</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px] font-medium">{todo.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Timeline Content */}
        <div className="mt-4">
          {history.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No recorded past cycles yet. Once completed in future cycles, history will accumulate here!
            </div>
          ) : (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {history.slice().reverse().map((rec, index) => {
                const label = formatPeriodLabel(todo.recurrence, rec.periodKey);
                return (
                  <div key={index} className="relative group">
                    {/* Timeline dot */}
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white dark:bg-slate-950 border-2 border-emerald-500 flex items-center justify-center text-emerald-500 shadow-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.06] shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-xs font-bold text-slate-900 dark:text-slate-200">
                          {label}
                        </span>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Achieved
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Completed on {formatDateFriendly(rec.completedAt)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 pt-3 border-t border-slate-200 dark:border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
