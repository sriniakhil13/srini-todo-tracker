import { TodoItem } from '../types/todo';
import { getCurrentPeriodKey } from './dateUtils';

const STORAGE_KEY = 'lifepulse_todos_v1';

export const INITIAL_SAMPLE_TODOS: TodoItem[] = [
  {
    id: 'sample-1',
    title: 'Equitas PowerMiles 1L Target for Diamond',
    description: 'Monthly spend target on credit card to unlock Diamond tier milestone points.',
    recurrence: 'monthly',
    category: 'finance',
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
    category: 'bills',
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
    category: 'personal',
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
    category: 'finance',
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
    category: 'health',
    priority: 'medium',
    targetValue: '45 mins / 3L',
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
    category: 'finance',
    priority: 'high',
    targetValue: 'Form 16 / ITR',
    dueDate: 'July 31',
    isCompleted: false,
    currentPeriodKey: getCurrentPeriodKey('yearly'),
    completionHistory: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

/**
 * Normalizes tasks: if a task is recurring and the calendar period rolled over
 * (e.g. from last month to current month), automatically sets isCompleted=false
 * for the new period while retaining completionHistory.
 */
export function normalizeRecurringTasks(tasks: TodoItem[]): TodoItem[] {
  return tasks.map((task) => {
    if (task.recurrence === 'once') return task;

    const actualCurrentKey = getCurrentPeriodKey(task.recurrence);
    if (task.currentPeriodKey !== actualCurrentKey) {
      // It's a new period!
      // If it was marked completed in the old period, it's already in history or we add it
      let history = [...(task.completionHistory || [])];
      if (task.isCompleted && task.lastCompletedAt) {
        const alreadyInHistory = history.some(h => h.periodKey === task.currentPeriodKey);
        if (!alreadyInHistory) {
          history.push({
            periodKey: task.currentPeriodKey,
            completedAt: task.lastCompletedAt
          });
        }
      }

      return {
        ...task,
        currentPeriodKey: actualCurrentKey,
        isCompleted: false, // Ready for the new period!
        completionHistory: history,
        updatedAt: new Date().toISOString(),
      };
    }

    return task;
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
  downloadAnchor.setAttribute("download", `lifepulse-backup-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
