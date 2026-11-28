import { TodoItem } from '../types/todo';
import { getCurrentPeriodKey } from './dateUtils';

const STORAGE_KEY = 'lifepulse_todos_v1';
const CATEGORIES_STORAGE_KEY = 'lifepulse_categories_v1';

export const DEFAULT_CATEGORIES: string[] = [
  'Finance & Money',
  'Bills & Utilities',
  'Personal',
  'Health & Habits',
  'Work',
  'General',
];

export function loadCategories(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to load categories', err);
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: string[]): void {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('Failed to save categories', err);
  }
}

export const INITIAL_SAMPLE_TODOS: TodoItem[] = [
  {
    id: 'sample-1',
    title: 'Equitas PowerMiles 1L Target for Diamond',
    description: 'Monthly spend target on credit card to unlock Diamond tier milestone points.',
    recurrence: 'monthly',
    category: 'Finance & Money',
    priority: 'high',
    targetValue: '₹1,00,000',
    dueDate: 'End of month',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('monthly'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-2',
    title: 'Pay Credit Card Bill',
    description: 'Clear statement balance in full before grace period deadline.',
    recurrence: 'monthly',
    category: 'Bills & Utilities',
    priority: 'high',
    targetValue: 'Statement Balance',
    dueDate: '5th of month',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('monthly'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-3',
    title: 'Message John / Follow up on proposal',
    description: 'Quick check-in via WhatsApp or email regarding next week timeline.',
    recurrence: 'once',
    category: 'Personal',
    priority: 'medium',
    targetValue: '1 Message',
    dueDate: 'Today',
    isCompleted: false,
    currentPeriodKey: 'once',
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-4',
    title: 'Weekly Financial & Expense Audit',
    description: 'Review bank transactions, subscriptions, and budget categories.',
    recurrence: 'weekly',
    category: 'Finance & Money',
    priority: 'medium',
    targetValue: '30 mins',
    dueDate: 'Every Sunday',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('weekly'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-5',
    title: 'Morning 45-min Workout & 3L Water',
    description: 'Maintain daily physical fitness and hydration streak.',
    recurrence: 'daily',
    category: 'Health & Habits',
    priority: 'medium',
    targetValue: '45 mins / 3L',
    dueDate: 'Every Day',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('daily'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-6',
    title: 'Annual Tax Filing & Investment Proofs',
    description: 'Submit 80C deductions, insurance receipts, and calculate tax rebate.',
    recurrence: 'yearly',
    category: 'Finance & Money',
    priority: 'high',
    targetValue: 'Form 16 / ITR',
    dueDate: '2026-07-31',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('yearly'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

// Helper to normalize legacy category keys
const categoryMap: Record<string, string> = {
  finance: 'Finance & Money',
  bills: 'Bills & Utilities',
  personal: 'Personal',
  health: 'Health & Habits',
  work: 'Work',
  other: 'General',
  learning: 'Learning',
};

export function normalizeRecurringTasks(tasks: TodoItem[]): TodoItem[] {
  return tasks.map((task) => {
    // Normalize category if it's an old legacy key
    const normalizedCategory = categoryMap[task.category] || task.category;
    let updatedTask = { ...task, category: normalizedCategory };

    if (updatedTask.recurrence === 'once') return updatedTask;

    const actualCurrentKey = getCurrentPeriodKey(updatedTask.recurrence);
    if (updatedTask.currentPeriodKey !== actualCurrentKey) {
      let history = [...(updatedTask.completionHistory || [])];
      if (updatedTask.isCompleted && updatedTask.lastCompletedAt) {
        const alreadyInHistory = history.some(h => h.periodKey === updatedTask.currentPeriodKey);
        if (!alreadyInHistory) {
          history.push({
            periodKey: updatedTask.currentPeriodKey,
            completedAt: updatedTask.lastCompletedAt
          });
        }
      }

      return {
        ...updatedTask,
        currentPeriodKey: actualCurrentKey,
        isCompleted: false,
        completionHistory: history,
        updatedAt: new Date().toISOString(),
      };
    }

    return updatedTask;
  });
}

export function loadTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_TODOS));
      return INITIAL_SAMPLE_TODOS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const normalized = normalizeRecurringTasks(parsed);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }
  } catch (err) {
    console.error('Failed to load tasks from localStorage', err);
  }
  return INITIAL_SAMPLE_TODOS;
}

export function saveTodos(todos: TodoItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (err) {
    console.error('Failed to save tasks to localStorage', err);
  }
}

export function exportTodosAsJSON(todos: TodoItem[]): void {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(todos, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `taskpulse-backup-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
