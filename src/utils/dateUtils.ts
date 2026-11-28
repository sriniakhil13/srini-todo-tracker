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

export interface OverdueInfo {
  isOverdue: boolean;
  reason?: string;
  daysLate?: number;
}

export function getOverdueInfo(task: TodoItem, date = new Date()): OverdueInfo {
  if (task.isCompleted || !task.dueDate) {
    return { isOverdue: false };
  }

  const todayDateNum = date.getDate();
  const currentMonth = date.getMonth();
  const currentYear = date.getFullYear();
  const dueLower = task.dueDate.toLowerCase().trim();

  // 1. Explicit ISO date (YYYY-MM-DD)
  const isoMatch = dueLower.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const targetDate = new Date(parseInt(isoMatch[1], 10), parseInt(isoMatch[2], 10) - 1, parseInt(isoMatch[3], 10));
    const todayZero = new Date(currentYear, currentMonth, todayDateNum);
    const diffDays = Math.round((todayZero.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 0) {
      return { isOverdue: true, daysLate: diffDays, reason: `${diffDays}d overdue` };
    }
  }

  // 2. Monthly recurrence with day number (e.g. "5th", "5th of month", "10th")
  if (task.recurrence === 'monthly') {
    const dayMatch = dueLower.match(/(\d+)(?:st|nd|rd|th)?/);
    if (dayMatch && !dueLower.includes('end of month')) {
      const dayNum = parseInt(dayMatch[1], 10);
      if (dayNum >= 1 && dayNum <= 31 && todayDateNum > dayNum) {
        const daysLate = todayDateNum - dayNum;
        return { isOverdue: true, daysLate, reason: `${daysLate}d past due (${task.dueDate})` };
      }
    }
  }

  // 3. Yearly recurrence with month name (e.g. "July 31", "March 15")
  if (task.recurrence === 'yearly') {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    for (let m = 0; m < months.length; m++) {
      if (dueLower.includes(months[m])) {
        const dayMatch = dueLower.match(/(\d+)/);
        const day = dayMatch ? parseInt(dayMatch[1], 10) : 1;
        const targetDate = new Date(currentYear, m, day);
        const todayZero = new Date(currentYear, currentMonth, todayDateNum);
        const diffDays = Math.round((todayZero.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays > 0) {
          return { isOverdue: true, daysLate: diffDays, reason: `Overdue since ${months[m].toUpperCase()} ${day}` };
        }
        break;
      }
    }
  }

  return { isOverdue: false };
}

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
    if (dueLower.includes(String(todayDateNum))) {
      return { isDue: true, reason: `Due on the ${todayDateNum}th`, isUrgent: true };
    }
  }

  // 4. Monthly tasks:
  if (task.recurrence === 'monthly') {
    if (isMonthEnd) {
      return { isDue: true, reason: 'Month ends today! Last chance for target', isUrgent: true };
    }
    const dayMatch = dueLower.match(/(\d+)/);
    if (dayMatch && parseInt(dayMatch[1], 10) === todayDateNum) {
      return { isDue: true, reason: `Due today (${task.dueDate})`, isUrgent: true };
    }
    if (dueLower.includes('end of month') && isMonthEnd) {
      return { isDue: true, reason: 'Month ends today', isUrgent: true };
    }
  }

  // 5. Weekly tasks:
  if (task.recurrence === 'weekly') {
    if (isWeekEnd) {
      return { isDue: true, reason: 'Week ends today! Final weekly review', isUrgent: true };
    }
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
