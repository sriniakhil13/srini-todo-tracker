import { TodoItem } from '../types/todo';
import { getCurrentPeriodKey } from './dateUtils';

const STORAGE_KEY = 'taskpulse_todos_v2';
const CATEGORIES_STORAGE_KEY = 'taskpulse_categories_v2';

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

// Clean initial data - starts completely empty for production use
export const INITIAL_SAMPLE_TODOS: TodoItem[] = [];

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

/**
 * Normalizes recurring tasks across calendar rollovers:
 * If a task is monthly and the month changed (e.g. from Nov to Dec),
 * or weekly and the week changed, or daily and the day changed:
 * 1. Automatically records the past completion in completionHistory
 * 2. Resets isCompleted to false for the new cycle
 * 3. Updates currentPeriodKey to the new period (e.g. "2026-12")
 */
export function normalizeRecurringTasks(tasks: TodoItem[]): TodoItem[] {
  return tasks.map((task) => {
    const normalizedCategory = categoryMap[task.category] || task.category;
    let updatedTask = { ...task, category: normalizedCategory };

    if (updatedTask.recurrence === 'once') return updatedTask;

    const actualCurrentKey = getCurrentPeriodKey(updatedTask.recurrence);
    if (updatedTask.currentPeriodKey !== actualCurrentKey) {
      let history = [...(updatedTask.completionHistory || [])];
      
      // If it was completed in the previous period, ensure it's saved in history
      if (updatedTask.isCompleted) {
        const completedDate = updatedTask.lastCompletedAt || updatedTask.updatedAt || new Date().toISOString();
        const alreadyInHistory = history.some(h => h.periodKey === updatedTask.currentPeriodKey);
        if (!alreadyInHistory) {
          history.push({
            periodKey: updatedTask.currentPeriodKey,
            completedAt: completedDate
          });
        }
      }

      return {
        ...updatedTask,
        currentPeriodKey: actualCurrentKey,
        isCompleted: false, // Freshly open for the new month/cycle!
        lastCompletedAt: undefined, // Clear for current cycle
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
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
  return [];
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
