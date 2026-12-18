/**
 * Deterministic Absence Pattern Detector (Zero AI, <1ms)
 * Detects consecutive absence streaks, weekday habits, and high recent absence ratios.
 */

import type { AttendanceRecord } from '../../data/models/types';

export interface AbsencePattern {
  type: 'streak' | 'weekday' | 'ratio';
  label: string;
  severity: number;
}

export interface StudentAbsenceSummary {
  key: string;
  studentNo: string;
  name: string;
  group: string;
  absent: number;
  excused: number;
  totalSessions: number;
  patterns: AbsencePattern[];
}

const WEEKDAYS_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi'
] as const;

interface SessionPoint {
  ts: number;
  weekday: number;
  status: 'present' | 'absent' | 'excused';
}

function resolveSessionTimestamp(rec: AttendanceRecord): number {
  const parsed = Date.parse(rec.takenAt || '');
  return Number.isFinite(parsed) ? parsed : 0;
}

function detectPatterns(points: SessionPoint[]): AbsencePattern[] {
  const sorted = [...points].sort((a, b) => a.ts - b.ts);
  const patterns: AbsencePattern[] = [];

  // 1. Consecutive absence streak from most recent session backwards
  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const item = sorted[i];
    if (item && item.status === 'absent') streak++;
    else break;
  }
  if (streak >= 3) {
    patterns.push({
      type: 'streak',
      label: `Son ${streak} derstir üst üste gelmiyor`,
      severity: 300 + streak
    });
  }

  // 2. Weekday habit (same weekday missed >= 3 times and >= 75%)
  const byDay = new Map<number, { absent: number; total: number }>();
  for (const p of sorted) {
    if (p.weekday < 0 || p.weekday > 6) continue;
    const cur = byDay.get(p.weekday) || { absent: 0, total: 0 };
    cur.total++;
    if (p.status === 'absent') cur.absent++;
    byDay.set(p.weekday, cur);
  }
  let bestDay: { day: number; absent: number; total: number; ratio: number } | null = null;
  for (const [day, stats] of byDay.entries()) {
    const ratio = stats.absent / stats.total;
    if (stats.total >= 3 && stats.absent >= 3 && ratio >= 0.75) {
      if (!bestDay || stats.absent > bestDay.absent || (stats.absent === bestDay.absent && ratio > bestDay.ratio)) {
        bestDay = { day, absent: stats.absent, total: stats.total, ratio };
      }
    }
  }
  if (bestDay) {
    patterns.push({
      type: 'weekday',
      label: `${WEEKDAYS_TR[bestDay.day]} günleri sık gelmiyor (${bestDay.absent}/${bestDay.total})`,
      severity: 200 + bestDay.absent
    });
  }

  // 3. High recent absence ratio (last up to 10 sessions, min 5 sessions, >= 50% absent)
  const windowSize = Math.min(10, sorted.length);
  if (windowSize >= 5) {
    const recent = sorted.slice(-windowSize);
    const recentAbsent = recent.filter((p) => p.status === 'absent').length;
    if (recentAbsent >= 3 && recentAbsent / windowSize >= 0.5) {
      patterns.push({
        type: 'ratio',
        label: `Son ${windowSize} derste ${recentAbsent} kez gelmedi`,
        severity: 100 + recentAbsent
      });
    }
  }

  return patterns.sort((a, b) => b.severity - a.severity);
}

/**
 * Analyzes all recorded sessions and returns students ranked by absence count,
 * enriched with deterministic absence patterns.
 */
export function analyzeStudentAbsences(records: AttendanceRecord[]): StudentAbsenceSummary[] {
  const map = new Map<
    string,
    { studentNo: string; name: string; group: string; absent: number; excused: number; points: SessionPoint[] }
  >();

  for (const rec of records) {
    const ts = resolveSessionTimestamp(rec);
    const weekday = ts > 0 ? new Date(ts).getDay() : -1;
    for (const e of rec.entries || []) {
      const key = `${rec.listId}::${e.studentId || `${e.firstName} ${e.lastName}`}`;
      const cur = map.get(key) || {
        studentNo: e.studentId || '',
        name: `${e.firstName} ${e.lastName}`.trim(),
        group: rec.courseName ? rec.listName.split(' · ')[0]! : rec.listName,
        absent: 0,
        excused: 0,
        points: []
      };
      const status = e.status === 'present' ? 'present' : e.status === 'excused' ? 'excused' : 'absent';
      if (status === 'absent') cur.absent++;
      else if (status === 'excused') cur.excused++;
      cur.points.push({ ts, weekday, status });
      map.set(key, cur);
    }
  }

  const summaries: StudentAbsenceSummary[] = [];
  for (const [key, item] of map.entries()) {
    if (item.absent === 0 && item.excused === 0) continue;
    summaries.push({
      key,
      studentNo: item.studentNo,
      name: item.name,
      group: item.group,
      absent: item.absent,
      excused: item.excused,
      totalSessions: item.points.length,
      patterns: detectPatterns(item.points)
    });
  }

  return summaries.sort((a, b) => b.absent - a.absent || b.excused - a.excused);
}
