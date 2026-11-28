import { TodoItem } from '../types/todo';

export type SyncState = 'synced' | 'syncing' | 'offline' | 'local_only';

export interface CloudPayload {
  todos: TodoItem[];
  categories: string[];
  updatedAt?: string;
}

/**
 * Fetches latest cloud state from Netlify Blobs (/api/todos)
 */
export async function fetchFromCloud(): Promise<CloudPayload | null> {
  try {
    const res = await fetch('/api/todos', {
      headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    if (data && (Array.isArray(data.todos) || Array.isArray(data.categories))) {
      return data;
    }
    return null;
  } catch (err) {
    // If running outside Netlify or offline, silently ignore
    return null;
  }
}

let syncTimeout: any = null;

/**
 * Saves state to Netlify Blobs (/api/todos) with debouncing
 */
export async function saveToCloud(
  todos: TodoItem[],
  categories: string[],
  onStatusChange?: (status: SyncState) => void
): Promise<boolean> {
  if (syncTimeout) {
    clearTimeout(syncTimeout);
  }

  return new Promise((resolve) => {
    syncTimeout = setTimeout(async () => {
      onStatusChange?.('syncing');
      try {
        const res = await fetch('/api/todos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            todos,
            categories,
            updatedAt: new Date().toISOString(),
          }),
        });

        if (res.ok) {
          onStatusChange?.('synced');
          resolve(true);
        } else {
          onStatusChange?.('local_only');
          resolve(false);
        }
      } catch (err) {
        onStatusChange?.('local_only');
        resolve(false);
      }
    }, 600); // 600ms debounce to avoid spamming on rapid toggles
  });
}
