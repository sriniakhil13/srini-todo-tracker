import React, { useState, useEffect } from 'react';
import { 
  X, 
  Repeat, 
  Calendar, 
  Target, 
  Edit3,
  Plus,
  Check
} from 'lucide-react';
import { TodoItem, RecurrenceType, Category, Priority } from '../types/todo';

interface EditTaskModalProps {
  todo: TodoItem | null;
  categories: string[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: TodoItem) => void;
  onAddCategory: (newCategory: string) => void;
}

export const EditTaskModal: React.FC<EditTaskModalProps> = ({ 
  todo, 
  categories,
  isOpen, 
  onClose, 
  onSave,
  onAddCategory
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('monthly');
  const [category, setCategory] = useState<Category>(categories[0] || 'Finance & Money');
  const [priority, setPriority] = useState<Priority>('medium');
  const [targetValue, setTargetValue] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Category creation state
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description || '');
      setRecurrence(todo.recurrence);
      setCategory(todo.category);
      setPriority(todo.priority);
      setTargetValue(todo.targetValue || '');
      setDueDate(todo.dueDate || '');
    }
  }, [todo]);

  // Adjust due date when recurrence switches in edit mode
  const handleRecurrenceChange = (newRec: RecurrenceType) => {
    setRecurrence(newRec);
    if (newRec === 'monthly') {
      if (!dueDate || dueDate === 'Today' || dueDate === 'Every Day' || dueDate.startsWith('Every ') || dueDate.includes('-')) {
        setDueDate('End of month');
      }
    } else if (newRec === 'weekly') {
      if (!dueDate || !dueDate.startsWith('Every ')) {
        setDueDate('Every Sunday');
      }
    } else if (newRec === 'daily') {
      setDueDate('Every Day');
    } else if (newRec === 'once') {
      setDueDate('Today');
    } else if (newRec === 'yearly') {
      if (!dueDate || !dueDate.includes('-')) {
        setDueDate(new Date().toISOString().slice(0, 10));
      }
    }
  };

  if (!isOpen || !todo) return null;

  const handleCreateCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    onAddCategory(trimmed);
    setCategory(trimmed);
    setNewCategoryName('');
    setIsCreatingCategory(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      ...todo,
      title: title.trim(),
      description: description.trim() || undefined,
      recurrence,
      category,
      priority,
      targetValue: targetValue.trim() || undefined,
      dueDate: dueDate.trim() || undefined,
      updatedAt: new Date().toISOString(),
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
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-sm">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-white">Edit Task</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Update details, recurrence, or target</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Repeat className="w-3.5 h-3.5 text-indigo-500" />
                <span>Recurrence Frequency</span>
              </label>
              <select
                value={recurrence}
                onChange={(e) => handleRecurrenceChange(e.target.value as RecurrenceType)}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-amber-500" />
                <span>Target / Goal Value</span>
              </label>
              <input
                type="text"
                placeholder="e.g. ₹1,00,000"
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
