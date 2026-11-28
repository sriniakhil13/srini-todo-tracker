import React, { useState, useEffect } from 'react';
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
  Briefcase,
  Check
} from 'lucide-react';
import { TodoItem, RecurrenceType, Category, Priority } from '../types/todo';
import { getCurrentPeriodKey } from '../utils/dateUtils';

interface AddTaskModalProps {
  isOpen: boolean;
  categories: string[];
  onClose: () => void;
  onAdd: (todo: Omit<TodoItem, 'id' | 'createdAt' | 'updatedAt' | 'isCompleted' | 'completionHistory'>) => void;
  onAddCategory: (newCategory: string) => void;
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

export const AddTaskModal: React.FC<AddTaskModalProps> = ({ 
  isOpen, 
  categories,
  onClose, 
  onAdd,
  onAddCategory 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('monthly');
  const [category, setCategory] = useState<Category>(categories[0] || 'Finance & Money');
  const [priority, setPriority] = useState<Priority>('medium');
  const [targetValue, setTargetValue] = useState('');
  const [dueDate, setDueDate] = useState('End of month');

  // Category creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Whenever recurrence changes, update default appropriate dueDate
  useEffect(() => {
    if (recurrence === 'monthly') {
      if (!dueDate || dueDate === 'Today' || dueDate === 'Every Day' || dueDate.startsWith('Every ') || dueDate.includes('-')) {
        setDueDate('End of month');
      }
    } else if (recurrence === 'weekly') {
      if (!dueDate || !dueDate.startsWith('Every ')) {
        setDueDate('Every Sunday');
      }
    } else if (recurrence === 'daily') {
      setDueDate('Every Day');
    } else if (recurrence === 'once') {
      setDueDate('Today');
    } else if (recurrence === 'yearly') {
      if (!dueDate || !dueDate.includes('-')) {
        const todayStr = new Date().toISOString().slice(0, 10);
        setDueDate(todayStr);
      }
    }
  }, [recurrence]);

  if (!isOpen) return null;

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    onAddCategory(trimmed);
    setCategory(trimmed);
    setNewCategoryName('');
    setIsCreatingCategory(false);
  };

  const templates: Array<{ name: string; icon: React.ReactNode; data: TemplatePreset }> = [
    {
      name: '💳 CC Spend Target (₹1L)',
      icon: <CreditCard className="w-3.5 h-3.5" />,
      data: {
        title: 'Credit Card Milestone Spend Target',
        description: 'Complete monthly spend threshold for milestone reward points/fee waiver.',
        recurrence: 'monthly',
        category: 'Finance & Money',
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
        category: 'Bills & Utilities',
        targetValue: 'Total Due',
        dueDate: '5th of month',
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
        category: 'Personal',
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
        category: 'Health & Habits',
        targetValue: '45 mins',
        dueDate: 'Every Day',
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
        category: 'Work',
        targetValue: '30 mins',
        dueDate: 'Every Sunday',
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

  const getOrdinal = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#0c0f19] border border-slate-200 dark:border-white/[0.1] rounded-3xl p-6 sm:p-7 shadow-2xl overflow-y-auto max-h-[90vh] transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-sm">
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-white">Create New Task</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Add a recurring milestone or one-off todo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Pre-filled Templates */}
        <div className="mt-4">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Quick Templates</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {templates.map((tpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => applyTemplate(tpl.data)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5 shadow-sm"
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
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Equitas PowerMiles 1L target, or Message Rohit"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
            />
          </div>

          {/* Recurrence & Category in 2 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Repeat className="w-3.5 h-3.5 text-indigo-500" />
                <span>Recurrence Frequency</span>
              </label>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType)}
                className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
                <option value="daily">Daily</option>
                <option value="yearly">Yearly</option>
                <option value="once">One-Time / Today</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                {!isCreatingCategory && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingCategory(true)}
                    className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>New Category</span>
                  </button>
                )}
              </div>

              {isCreatingCategory ? (
                <div className="flex items-center gap-1.5 animate-in fade-in duration-150">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Category name..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCreateCategorySubmit(e);
                      } else if (e.key === 'Escape') {
                        setIsCreatingCategory(false);
                      }
                    }}
                    className="flex-1 bg-slate-50 dark:bg-slate-950/80 border border-amber-500 rounded-xl px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategorySubmit}
                    className="p-1.5 bg-amber-500 hover:bg-amber-400 rounded-lg text-slate-950 font-bold"
                    title="Add"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingCategory(false);
                      setNewCategoryName('');
                    }}
                    className="p-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg text-slate-500"
                    title="Cancel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Target Value & Context-Aware Due / Reminder Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-amber-500" />
                <span>Target / Goal Value (Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. ₹1,00,000, 3L water"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Due / Reminder Period</span>
              </label>

              {/* Monthly: Dropdown of day */}
              {recurrence === 'monthly' && (
                <select
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  <option value="End of month">End of month (Last day)</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <option key={day} value={`${getOrdinal(day)} of month`}>
                      {getOrdinal(day)} of month
                    </option>
                  ))}
                </select>
              )}

              {/* Weekly: Days of week */}
              {recurrence === 'weekly' && (
                <select
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                >
                  <option value="Every Monday">Every Monday</option>
                  <option value="Every Tuesday">Every Tuesday</option>
                  <option value="Every Wednesday">Every Wednesday</option>
                  <option value="Every Thursday">Every Thursday</option>
                  <option value="Every Friday">Every Friday</option>
                  <option value="Every Saturday">Every Saturday</option>
                  <option value="Every Sunday">Every Sunday</option>
                </select>
              )}

              {/* Yearly: Direct date picker */}
              {recurrence === 'yearly' && (
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              )}

              {/* One-Time: Disabled showing Today */}
              {recurrence === 'once' && (
                <input
                  type="text"
                  value="Today"
                  disabled
                  readOnly
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-80 font-medium"
                />
              )}

              {/* Daily: Disabled showing Every Day */}
              {recurrence === 'daily' && (
                <input
                  type="text"
                  value="Every Day"
                  disabled
                  readOnly
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-80 font-medium"
                />
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description / Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Add extra details, notes, links, or criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-amber-500/25 active:scale-95 transition-all"
            >
              Save Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
