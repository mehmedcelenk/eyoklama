/**
 * Pure Excused Schedule Helpers (`İzinli Ver`)
 * Manages future/today excused dates (`YYYY-MM-DD`) stored in `_eYoklamaMeta`.
 */

import { dayKey, weekStartDay } from '../../shared/date';
import type { ExcusedSchedule, NotebookMeta } from './types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toLocalDateStr(d = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function addDaysLocal(offsetDays: number, base = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  return toLocalDateStr(d);
}

export function pruneExpiredExcusedSchedules(
  schedules: ExcusedSchedule[] | undefined,
  todayStr = toLocalDateStr()
): ExcusedSchedule[] {
  if (!schedules?.length) return [];
  const out: ExcusedSchedule[] = [];
  for (const item of schedules) {
    if (item.endsAt !== undefined) {
      if (Number.isFinite(item.endsAt) && dayKey(new Date(item.endsAt).toISOString()) >= todayStr) out.push(item);
      continue;
    }
    const validDates = [...new Set(item.dates.filter((dt) => dt >= todayStr))].sort();
    if (validDates.length > 0) {
      out.push({ ...item, dates: validDates });
    }
  }
  return out;
}

export function upsertExcusedSchedule(
  existing: ExcusedSchedule[] | undefined,
  entry: ExcusedSchedule,
  todayStr = toLocalDateStr()
): ExcusedSchedule[] {
  const cleaned = pruneExpiredExcusedSchedules(existing, weekStartDay(todayStr));
  if (entry.endsAt !== undefined) return [...cleaned, entry];
  const newDates = entry.dates.filter((dt) => dt >= todayStr);
  if (!newDates.length) return cleaned;

  const idx = cleaned.findIndex(
    (s) => s.endsAt === undefined && s.studentNo === entry.studentNo && s.groupId === entry.groupId
  );
  if (idx >= 0) {
    const merged = [...new Set([...cleaned[idx]!.dates, ...newDates])].sort();
    cleaned[idx] = { ...cleaned[idx]!, fullName: entry.fullName, dates: merged };
    return cleaned;
  }
  return [...cleaned, { ...entry, dates: [...new Set(newDates)].sort() }];
}

export function isStudentExcusedOnDate(
  meta: NotebookMeta | undefined,
  studentNo: string,
  groupId: string,
  dateTimeOrDateStr: string
): boolean {
  if (!meta?.excusedSchedules?.length || !dateTimeOrDateStr) return false;
  const time = new Date(dateTimeOrDateStr).getTime();
  return meta.excusedSchedules.some(
    (s) => s.studentNo === studentNo && s.groupId === groupId && coversTime(s, time, dateTimeOrDateStr.slice(0, 10))
  );
}

export function coversTime(schedule: ExcusedSchedule, time: number, day: string): boolean {
  if (schedule.endsAt === undefined) return schedule.dates.includes(day);
  return schedule.startsAt !== undefined && schedule.startsAt <= time && time < schedule.endsAt;
}

export function minuteLeave(minutes: number, now = Date.now()) {
  const start = Math.floor(now / 60000) * 60000;
  return { startsAt: start, endsAt: start + minutes * 60000 };
}
