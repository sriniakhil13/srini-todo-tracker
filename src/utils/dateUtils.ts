import { RecurrenceType, TodoItem } from '../types/todo';

export function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export function getCurrentPeriodKey(recurrence: RecurrenceType, date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  switch (recurrence) {
    case 'daily':
      return `${year}-${month}-${day}`;
    case 'weekly':
      return `${year}-W${String(getISOWeek(date)).padStart(2, '0')}`;
    case 'monthly':
      return `${year}-${month}`;
    case 'yearly':
      return `${year}`;
    case 'once':
    default:
      return 'once';
  }
}

export function isLastDayOfMonth(date = new Date()): boolean {
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return tomorrow.getDate() === 1;
}

export function isLastDayOfWeek(date = new Date()): boolean {
  // Sunday (0) is standard week end
  return date.getDay() === 0;
}

export function isLastDayOfYear(date = new Date()): boolean {
  return date.getMonth() === 11 && date.getDate() === 31;
}

export function getDaysLeftInMonth(date = new Date()): number {
  const currentDay = date.getDate();
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return lastDay - currentDay;
}

export interface DueTodayInfo {
  isDue: boolean;
  reason?: string;
  isUrgent?: boolean;
}

/**
 * Evaluates whether a task is due today based on:
 * 1. Daily tasks (always due today unless already completed)
 * 2. One-time tasks scheduled for today or open
 * 3. Weekly tasks if today is the week's last day (Sunday) or matches weekday
 * 4. Monthly tasks if today is month's last day, or matches the day-of-month (e.g. 28th, 5th)
 * 5. Explicit "today" due dates
 */
export function getDueTodayInfo(task: TodoItem, date = new Date()): DueTodayInfo {
  if (task.isCompleted) {
    return { isDue: false };
  }

  const todayDateNum = date.getDate();
  const todayWeekday = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const isMonthEnd = isLastDayOfMonth(date);
  const isWeekEnd = isLastDayOfWeek(date);
  const isYearEnd = isLastDayOfYear(date);
  const dueLower = (task.dueDate || '').toLowerCase().trim();

  // 1. Explicit mention of "today"
  if (dueLower.includes('today')) {
    return { isDue: true, reason: 'Scheduled for today', isUrgent: true };
  }

  // 2. Daily tasks are always due every day
  if (task.recurrence === 'daily') {
    return { isDue: true, reason: 'Daily routine', isUrgent: false };
  }

  // 3. One-time tasks
  if (task.recurrence === 'once') {
    if (!task.dueDate || dueLower.includes('today')) {
      return { isDue: true, reason: 'Today\'s action item', isUrgent: true };
    }
    // Check if numeric date matches today (e.g. "2026-11-28" or "28")
    if (dueLower.includes(String(todayDateNum))) {
      return { isDue: true, reason: `Due on the ${todayDateNum}th`, isUrgent: true };
    }
  }

  // 4. Monthly tasks:
  if (task.recurrence === 'monthly') {
    // If today is the last day of the month -> ALL pending monthly tasks become due today!
    if (isMonthEnd) {
      return { isDue: true, reason: 'Month ends today! Last chance for target', isUrgent: true };
    }
    // If dueDate matches today's day (e.g. "28th" or "28" or "5th")
    const dayMatch = dueLower.match(/(\d+)/);
    if (dayMatch && parseInt(dayMatch[1], 10) === todayDateNum) {
      return { isDue: true, reason: `Due today (${task.dueDate})`, isUrgent: true };
    }
    // If dueDate says "end of month" and today is month end
    if (dueLower.includes('end of month') && isMonthEnd) {
      return { isDue: true, reason: 'Month ends today', isUrgent: true };
    }
  }

  // 5. Weekly tasks:
  if (task.recurrence === 'weekly') {
    // If today is Sunday (last day of the week) -> ALL pending weekly tasks become due today!
    if (isWeekEnd) {
      return { isDue: true, reason: 'Week ends today! Final weekly review', isUrgent: true };
    }
    // If dueDate matches today's weekday (e.g. "Saturday", "Sunday")
    if (dueLower.includes(todayWeekday)) {
      return { isDue: true, reason: `Weekly milestone due ${todayWeekday}`, isUrgent: true };
    }
  }

  // 6. Yearly tasks:
  if (task.recurrence === 'yearly') {
    if (isYearEnd) {
      return { isDue: true, reason: 'Final day of the year', isUrgent: true };
    }
  }

  return { isDue: false };
}

export function formatPeriodLabel(recurrence: RecurrenceType, periodKey: string): string {
  if (recurrence === 'once' || periodKey === 'once') {
    return 'One-time Task';
  }

  try {
    if (recurrence === 'monthly') {
      const [year, month] = periodKey.split('-');
      if (year && month) {
        const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      }
    }

    if (recurrence === 'daily') {
      const [year, month, day] = periodKey.split('-');
      if (year && month && day) {
        const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
        const todayKey = getCurrentPeriodKey('daily');
        if (periodKey === todayKey) return 'Today';
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }

    if (recurrence === 'weekly') {
      return `Week ${periodKey.replace('-', ' ')}`;
    }

    if (recurrence === 'yearly') {
      return `Year ${periodKey}`;
    }
  } catch {
    // fallback
  }

  return periodKey;
}

export function formatDateFriendly(isoString?: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
