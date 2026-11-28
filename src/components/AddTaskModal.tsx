import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Plus, 
  Repeat, 
  Calendar, 
  Target, 
  CreditCard, 
  Receipt, 
  User, 
  Heart, 
  Briefcase 
} from 'lucide-react';
import { TodoItem, RecurrenceType, Category, Priority } from '../types/todo';
import { getCurrentPeriodKey } from '../utils/dateUtils';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (todo: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt' | 'isCompleted' | 'completionHistory'>) => void;
}

interface TemplatePreset {
  title: string;
  description: string;
  recurrence: RecurrenceType;
  category: Category;
  targetValue: string;
  dueDate: string;
  priority: Priority;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('monthly');
  const [category, setCategory] = useState<Category>('finance');
  const [priority, setPriority] = useState<Priority>('medium');
  const [targetValue, setTargetValue] = useState('');
  const [dueDate, setDueDate] = useState('');

  if (!isOpen) return null;

  const templates: Array<{ name: string; icon: React.ReactNode; data: TemplatePreset }> = [
    {
      name: '💳 CC Spend Target (₹1L)',
      icon: <CreditCard className="w-3.5 h-3.5" />,
      data: {
        title: 'Credit Card Milestone Spend Target',
        description: 'Complete monthly spend threshold for milestone reward points/fee waiver.',
        recurrence: 'monthly',
        category: 'finance',
        targetValue: '₹1,00,000',
        dueDate: 'End of month',
        priority: 'high',
      }
    },
    {
      name: '🧾 CC Bill Payment',
      icon: <Receipt className="w-3.5 h-3.5" />,
      data: {
        title: 'Pay Credit Card Bill',
        description: 'Pay total outstanding bill before the grace due date.',
        recurrence: 'monthly',
        category: 'bills',
        targetValue: 'Total Due',
        dueDate: 'Due date',
        priority: 'high',
      }
    },
    {
      name: '💬 Message Someone',
      icon: <User className="w-3.5 h-3.5" />,
      data: {
        title: 'Send message to follow up',
        description: 'Check in or reply to important conversation.',
        recurrence: 'once',
        category: 'personal',
        targetValue: '1 Message',
        dueDate: 'Today',
        priority: 'medium',
      }
    },
    {
      name: '🏃 Daily Habit / Workout',
      icon: <Heart className="w-3.5 h-3.5" />,
      data: {
        title: 'Daily Fitness & Health Routine',
        description: '30-45 minutes workout and healthy nutrition.',
        recurrence: 'daily',
        category: 'health',
        targetValue: '45 mins',
        dueDate: 'Daily',
        priority: 'medium',
      }
    },
    {
      name: '💼 Weekly Review',
      icon: <Briefcase className="w-3.5 h-3.5" />,
      data: {
        title: 'Weekly Priorities & Financial Review',
        description: 'Review expenses, project milestones, and upcoming week goals.',
        recurrence: 'weekly',
        category: 'work',
        targetValue: '30 mins',
        dueDate: 'Sunday',
        priority: 'medium',
      }
    }
  ];

  const applyTemplate = (t: TemplatePreset) => {
    setTitle(t.title);
    setDescription(t.description);
    setRecurrence(t.recurrence);
    setCategory(t.category);
    setTargetValue(t.targetValue);
    setDueDate(t.dueDate);
    setPriority(t.priority);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      recurrence,
      category,
      priority,
      targetValue: targetValue.trim() || undefined,
      dueDate: dueDate.trim() || undefined,
      currentPeriodKey: getCurrentPeriodKey(recurrence),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Create New Task</h2>
              <p className="text-xs text-slate-400">Add a recurring milestone or one-off todo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Pre-filled Templates */}
        <div className="mt-4">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Quick Templates</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {templates.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => applyTemplate(tpl.data)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 text-xs font-medium text-slate-300 transition-colors flex items-center gap-1.5"
              >
                {tpl.icon}
                <span>{tpl.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Equitas PowerMiles 1L target, or Message Rohit"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Recurrence & Category in 2 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1">
                <Repeat className="w-3.5 h-3.5 text-indigo-400" />
                <span>Recurrence Frequency</span>
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="monthly">Monthly (e.g. Card target, Bill)</option>
                <option value="weekly">Weekly</option>
                <option value="daily">Daily Habit</option>
                <option value="yearly">Yearly Milestone</option>
                <option value="once">One-Time / Today</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="finance">💳 Credit Card / Finance</option>
                <option value="bills">🧾 Bills & Utilities</option>
                <option value="personal">👤 Personal & Messages</option>
                <option value="health">🏃 Health & Habits</option>
                <option value="work">💼 Work & Career</option>
                <option value="other">📌 Other</option>
              </select>
            </div>
          </div>

          {/* Target Value & Due Date in 2 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-amber-400" />
                <span>Target / Goal Value (Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. ₹1,00,000, 3L water, 4 books"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                <span>Due / Reminder Period</span>
              </label>
              <input
                type="text"
                placeholder="e.g. End of month, 5th, Today"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Add extra details, notes, links, or criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-blue-600/30 active:scale-95 transition-all"
            >
              Save Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
