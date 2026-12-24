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

const WEEKDAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

export function shiftDate(isoDay: string, days: number): string {
  const d = new Date(isoDay + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface DateRangeOptions {
  weekday?: number;
  daysAgo?: number;
  daysAhead?: number;
  lastDays?: number;
  date?: string;
  month?: string;
}

export function resolveDateRange(
  period: AskPeriod,
  today: string,
  options: DateRangeOptions = {}
): DateRange {
  if (period === 'last3Weekdays' || typeof options.weekday === 'number') {
    const targetDay = typeof options.weekday === 'number' ? options.weekday : 1;
    const dayName = WEEKDAY_NAMES[targetDay] || 'Pazartesi';
    if (period === 'thisWeek' || period === 'lastWeek') {
      const base = new Date(today + 'T00:00:00Z');
      const monOffset = (base.getUTCDay() + 6) % 7;
      const start = shiftDate(today, -monOffset - (period === 'lastWeek' ? 7 : 0));
      const end = period === 'lastWeek' ? shiftDate(today, -monOffset - 1) : today;
      return {
        start,
        end,
        label: `${dayName} (${period === 'lastWeek' ? 'Geçen hafta' : 'Bu hafta'})`,
        filterWeekday: targetDay
      };
    }
    const span = typeof options.lastDays === 'number' && options.lastDays >= 1 ? options.lastDays - 1 : 20;
    const start = shiftDate(today, -span);
    return {
      start,
      end: today,
      label: span <= 7 ? `Son ${dayName}` : `Son 3 ${dayName}`,
      filterWeekday: targetDay
    };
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
  const base = new Date(today + 'T00:00:00Z');
  if (period === 'today') return { start: today, end: today, label: today };
  if (period === 'yesterday') {
    const y = shiftDate(today, -1);
    return { start: y, end: y, label: y };
  }
  if (period === 'thisWeek') {
    const monOffset = (base.getUTCDay() + 6) % 7;
    const start = shiftDate(today, -monOffset);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'lastWeek') {
    const monOffset = (base.getUTCDay() + 6) % 7;
    const start = shiftDate(today, -monOffset - 7);
    const end = shiftDate(today, -monOffset - 1);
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
    const start = today.slice(0, 8) + '01';
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'lastMonth') {
    const [year, month] = today.split('-').map(Number);
    const end = new Date(Date.UTC(year!, month! - 1, 0)).toISOString().slice(0, 10);
    const start = end.slice(0, 8) + '01';
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'allTime') {
    return { start: '2000-01-01', end: '2099-12-31', label: 'Tüm dönem' };
  }
  const targetDay = typeof options.weekday === 'number' ? options.weekday : 1;
  const start = shiftDate(today, -20);
  return {
    start,
    end: today,
    label: `Son 3 ${WEEKDAY_NAMES[targetDay] || 'Pazartesi'}`,
    filterWeekday: targetDay
  };
}

export function resolvePreviousRange(period: AskPeriod, today: string, lastDays?: number): DateRange {
  if (typeof lastDays === 'number' && lastDays >= 1) {
    const end = shiftDate(today, -lastDays);
    const start = shiftDate(end, -(lastDays - 1));
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'today' || period === 'yesterday') {
    const prev = shiftDate(period === 'today' ? today : shiftDate(today, -1), -1);
    return { start: prev, end: prev, label: prev };
  }
  if (period === 'thisWeek' || period === 'lastWeek') {
    const base = new Date(today + 'T00:00:00Z');
    const monOffset = (base.getUTCDay() + 6) % 7;
    const shift = period === 'thisWeek' ? 7 : 14;
    const start = shiftDate(today, -monOffset - shift);
    const end = shiftDate(today, -monOffset - shift + 6);
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'thisMonth' || period === 'lastMonth') {
    const [year, month] = today.split('-').map(Number);
    const offset = period === 'lastMonth' ? 2 : 1;
    const prevMonthEnd = new Date(Date.UTC(year!, month! - offset, 0));
    const end = prevMonthEnd.toISOString().slice(0, 10);
    const start = end.slice(0, 8) + '01';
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
      const wd = new Date(day + 'T00:00:00Z').getUTCDay();
      if (wd !== range.filterWeekday) return false;
    }
    return true;
  });
}

export function matchGroup(queryGroup: string, groups: NotebookGroup[]): NotebookGroup | undefined {
  const target = normalizeTr(queryGroup).replaceAll(' ', '');
  if (!target) return undefined;
  return groups.find((g) => {
    const candidate = normalizeTr(g.name).replaceAll(' ', '');
    return candidate === target || candidate.includes(target) || target.includes(candidate);
  });
}

export function findStreaks(sessions: AttendanceRecord[]): { name: string; streak: number }[] {
  const sorted = [...sessions].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const current = new Map<string, { name: string; run: number; best: number }>();
  for (const session of sorted) {
    for (const entry of session.entries || []) {
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const item = current.get(entry.studentId) || { name, run: 0, best: 0 };
      if (entry.status === 'absent') {
        item.run += 1;
        item.best = Math.max(item.best, item.run);
      } else if (entry.status === 'present') {
        item.run = 0;
      }
      current.set(entry.studentId, item);
    }
  }
  return [...current.values()]
    .filter((item) => item.best >= 3)
    .sort((a, b) => b.best - a.best)
    .map(({ name, best }) => ({ name, streak: best }));
}

export function computeRate(sessions: AttendanceRecord[]): {
  present: number;
  absent: number;
  excused: number;
  rate: number | null;
} {
  const entries = sessions.flatMap((s) => s.entries || []);
  const absent = entries.filter((e) => e.status === 'absent').length;
  const excused = entries.filter((e) => e.status === 'excused').length;
  const present = entries.length - absent - excused;
  const denom = present + absent;
  return { present, absent, excused, rate: denom ? (100 * present) / denom : null };
}
