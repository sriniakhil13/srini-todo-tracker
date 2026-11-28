import { RecurrenceType } from '../types/todo';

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
