import type { AttendanceRecord, NotebookGroup } from '../../data/models/types';
import { dayKey } from '../../shared/date';
import {
  maskQuestionForAi,
  normalizeTr,
  sanitizeQuestionForAi,
  type MaskedStudent,
  type StudentMaskMap
} from './pii-mask';

export { maskQuestionForAi, normalizeTr, sanitizeQuestionForAi };
export type { MaskedStudent, StudentMaskMap };

export type AskPeriod =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'last7Days'
  | 'last30Days'
  | 'thisMonth'
  | 'lastMonth'
  | 'allTime'
  | 'last3Weekdays';

export interface DateRange {
  start: string;
  end: string;
  label: string;
  filterWeekday?: number;
}

export interface DateRangeOptions {
  weekday?: number;
  daysAgo?: number;
  daysAhead?: number;
  lastDays?: number;
  date?: string;
  month?: string;
}

const WEEKDAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

export function shiftDate(isoDay: string, days: number): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function getMondayOffset(isoDay: string): number {
  const dayOfWeek = new Date(`${isoDay}T00:00:00Z`).getUTCDay();
  return (dayOfWeek + 6) % 7;
}

function resolveWeekdayRange(period: AskPeriod, today: string, options: DateRangeOptions): DateRange {
  const targetDay = typeof options.weekday === 'number' ? options.weekday : 1;
  const dayName = WEEKDAY_NAMES[targetDay] || 'Pazartesi';

  if (period === 'thisWeek' || period === 'lastWeek') {
    const mondayOffset = getMondayOffset(today);
    const weekShift = period === 'lastWeek' ? 7 : 0;
    const start = shiftDate(today, -mondayOffset - weekShift);
    const end = period === 'lastWeek' ? shiftDate(today, -mondayOffset - 1) : today;
    const weekLabel = period === 'lastWeek' ? 'Geçen hafta' : 'Bu hafta';
    return { start, end, label: `${dayName} (${weekLabel})`, filterWeekday: targetDay };
  }

  const hasCustomSpan = typeof options.lastDays === 'number' && options.lastDays >= 1;
  const span = hasCustomSpan ? options.lastDays! - 1 : 20;
  const start = shiftDate(today, -span);
  const label = span <= 7 ? `Son ${dayName}` : `Son 3 ${dayName}`;
  return { start, end: today, label, filterWeekday: targetDay };
}

function resolvePeriodRange(period: AskPeriod, today: string): DateRange {
  if (period === 'today') return { start: today, end: today, label: today };
  if (period === 'yesterday') {
    const yesterday = shiftDate(today, -1);
    return { start: yesterday, end: yesterday, label: yesterday };
  }
  if (period === 'thisWeek') {
    const start = shiftDate(today, -getMondayOffset(today));
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'lastWeek') {
    const mondayOffset = getMondayOffset(today);
    const start = shiftDate(today, -mondayOffset - 7);
    const end = shiftDate(today, -mondayOffset - 1);
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'last7Days') {
    const start = shiftDate(today, -6);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'last30Days') {
    const start = shiftDate(today, -29);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'thisMonth') {
    const start = `${today.slice(0, 8)}01`;
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'lastMonth') {
    const [year, month] = today.split('-').map(Number);
    const end = new Date(Date.UTC(year!, month! - 1, 0)).toISOString().slice(0, 10);
    const start = `${end.slice(0, 8)}01`;
    return { start, end, label: `${start} – ${end}` };
  }
  return { start: '2000-01-01', end: '2099-12-31', label: 'Tüm dönem' };
}

export function resolveDateRange(
  period: AskPeriod,
  today: string,
  options: DateRangeOptions = {}
): DateRange {
  if (period === 'last3Weekdays' || typeof options.weekday === 'number') {
    return resolveWeekdayRange(period, today, options);
  }
  if (options.date && /^\d{4}-\d{2}-\d{2}$/.test(options.date)) {
    return { start: options.date, end: options.date, label: options.date };
  }
  if (options.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(options.month)) {
    const [year, month] = options.month.split('-').map(Number);
    const end = new Date(Date.UTC(year!, month!, 0)).toISOString().slice(0, 10);
    const start = `${options.month}-01`;
    return { start, end, label: `${start} – ${end}` };
  }
  if (typeof options.daysAhead === 'number' && options.daysAhead >= 0) {
    const target = shiftDate(today, options.daysAhead);
    return { start: target, end: target, label: target };
  }
  if (typeof options.daysAgo === 'number' && options.daysAgo >= 0) {
    const target = shiftDate(today, -options.daysAgo);
    return { start: target, end: target, label: target };
  }
  if (typeof options.lastDays === 'number' && options.lastDays >= 1) {
    const start = shiftDate(today, -(options.lastDays - 1));
    return { start, end: today, label: `${start} – ${today}` };
  }
  return resolvePeriodRange(period, today);
}

export function resolvePreviousRange(period: AskPeriod, today: string, lastDays?: number): DateRange {
  if (typeof lastDays === 'number' && lastDays >= 1) {
    const end = shiftDate(today, -lastDays);
    const start = shiftDate(end, -(lastDays - 1));
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'today' || period === 'yesterday') {
    const baseDay = period === 'today' ? today : shiftDate(today, -1);
    const previousDay = shiftDate(baseDay, -1);
    return { start: previousDay, end: previousDay, label: previousDay };
  }
  if (period === 'thisWeek' || period === 'lastWeek') {
    const mondayOffset = getMondayOffset(today);
    const weekShift = period === 'thisWeek' ? 7 : 14;
    const start = shiftDate(today, -mondayOffset - weekShift);
    const end = shiftDate(today, -mondayOffset - weekShift + 6);
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'thisMonth' || period === 'lastMonth') {
    const [year, month] = today.split('-').map(Number);
    const monthOffset = period === 'lastMonth' ? 2 : 1;
    const end = new Date(Date.UTC(year!, month! - monthOffset, 0)).toISOString().slice(0, 10);
    const start = `${end.slice(0, 8)}01`;
    return { start, end, label: `${start} – ${end}` };
  }
  const span = period === 'last30Days' ? 30 : 7;
  const end = shiftDate(today, -span);
  const start = shiftDate(end, -(span - 1));
  return { start, end, label: `${start} – ${end}` };
}

export function filterSessions(
  records: AttendanceRecord[],
  range: DateRange,
  matchedGroup?: NotebookGroup
): AttendanceRecord[] {
  return records.filter((record) => {
    if (record.archivedAt) return false;
    if (matchedGroup && record.listId !== matchedGroup.yoklamaId) return false;
    const day = dayKey(record.takenAt);
    if (day < range.start || day > range.end) return false;
    if (range.filterWeekday !== undefined) {
      const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
      if (weekday !== range.filterWeekday) return false;
    }
    return true;
  });
}

export function matchGroup(queryGroup: string, groups: NotebookGroup[]): NotebookGroup | undefined {
  const target = normalizeTr(queryGroup).replaceAll(' ', '');
  if (!target) return undefined;
  return groups.find((group) => {
    const candidate = normalizeTr(group.name).replaceAll(' ', '');
    return candidate === target || candidate.includes(target) || target.includes(candidate);
  });
}

export function findStreaks(sessions: AttendanceRecord[]): { name: string; streak: number }[] {
  const sorted = [...sessions].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const runsByStudent = new Map<string, { name: string; currentRun: number; bestRun: number }>();

  for (const session of sorted) {
    for (const entry of session.entries || []) {
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const state = runsByStudent.get(entry.studentId) || { name, currentRun: 0, bestRun: 0 };
      if (entry.status === 'absent') {
        state.currentRun += 1;
        state.bestRun = Math.max(state.bestRun, state.currentRun);
      } else if (entry.status === 'present') {
        state.currentRun = 0;
      }
      runsByStudent.set(entry.studentId, state);
    }
  }

  return [...runsByStudent.values()]
    .filter((item) => item.bestRun >= 3)
    .sort((a, b) => b.bestRun - a.bestRun)
    .map(({ name, bestRun }) => ({ name, streak: bestRun }));
}

export function computeRate(sessions: AttendanceRecord[]): {
  present: number;
  absent: number;
  excused: number;
  rate: number | null;
} {
  const entries = sessions.flatMap((session) => session.entries || []);
  const absent = entries.filter((entry) => entry.status === 'absent').length;
  const excused = entries.filter((entry) => entry.status === 'excused').length;
  const present = entries.length - absent - excused;
  const denominator = present + absent;
  return { present, absent, excused, rate: denominator ? (100 * present) / denominator : null };
}
