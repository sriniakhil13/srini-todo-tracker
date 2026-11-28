export type RecurrenceType = 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export type Category = 
  | 'finance'
  | 'bills'
  | 'work'
  | 'personal'
  | 'health'
  | 'learning'
  | 'other';

export type Priority = 'low' | 'medium' | 'high';

export interface CompletionRecord {
  periodKey: string;
  completedAt: string; // ISO date
  note?: string;
}

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  recurrence: RecurrenceType;
  category: Category;
  priority: Priority;
  targetValue?: string; // e.g. "₹1,00,000" or "4 sessions"
  dueDate?: string; // YYYY-MM-DD or specific day
  
  // Status tracking
  isCompleted: boolean;
  currentPeriodKey: string; // e.g. "2026-11" for monthly
  lastCompletedAt?: string;
  completionHistory: CompletionRecord[];
  
  createdAt: string;
  updatedAt: string;
}

export interface FilterState {
  recurrence: 'all' | RecurrenceType;
  category: 'all' | Category;
  status: 'all' | 'active' | 'completed';
  searchQuery: string;
}
