/**
 * Pure Weekly Admin Summary Formatter (`İdareye Haftalık Özet`)
 * Produces a balanced, WhatsApp-ready Turkish report for Monday -> Today:
 * overall attendance rate, peak absence day/group, absent students with counts,
 * and excused students with dates.
 */

import type { AttendanceRecord } from '../../data/models/types';
import { dayKey } from '../../shared/date';

const WEEKDAYS_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi'
] as const;

function formatShortDay(isoOrKey: string): string {
  const parts = isoOrKey.slice(0, 10).split('-');
  if (parts.length !== 3) return isoOrKey;
  return `${parts[2]}.${parts[1]}`;
}

export function buildWeeklyAdminReport(records: AttendanceRecord[], now = new Date()): string {
  const todayStr = dayKey(now.toISOString());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  startOfWeek.setHours(0, 0, 0, 0);
  const weekStartStr = dayKey(startOfWeek.toISOString());

  const weekRecords = records.filter((r) => {
    const d = dayKey(r.takenAt);
    return d >= weekStartStr && d <= todayStr;
  });

  const year = now.getFullYear();
  const header = `📊 Haftalık Yoklama Özeti (${formatShortDay(weekStartStr)} – ${formatShortDay(todayStr)}.${year})`;
  if (!weekRecords.length) {
    return `${header}\n• Bu hafta henüz kayıtlı yoklama bulunmuyor.`;
  }

  let totalMarks = 0;
  let presentMarks = 0;
  const dayAbsences = new Map<number, number>();
  const groupAbsences = new Map<string, number>();

  const absents = new Map<string, { name: string; group: string; count: number }>();
  const excused = new Map<string, { name: string; group: string; dates: Set<string> }>();

  for (const rec of weekRecords) {
    const ts = Date.parse(rec.takenAt || '');
    const weekday = Number.isFinite(ts) ? new Date(ts).getDay() : -1;
    const group = rec.courseName ? rec.listName.split(' · ')[0]! : rec.listName;
    const shortDate = formatShortDay(dayKey(rec.takenAt));

    for (const e of rec.entries || []) {
      totalMarks++;
      const name = `${e.firstName} ${e.lastName}`.trim();
      const key = `${rec.listId}::${e.studentId || name}`;

      if (e.status === 'present') {
        presentMarks++;
      } else if (e.status === 'absent') {
        if (weekday >= 0) dayAbsences.set(weekday, (dayAbsences.get(weekday) || 0) + 1);
        groupAbsences.set(group, (groupAbsences.get(group) || 0) + 1);
        const cur = absents.get(key) || { name, group, count: 0 };
        cur.count++;
        absents.set(key, cur);
      } else if (e.status === 'excused') {
        const cur = excused.get(key) || { name, group, dates: new Set<string>() };
        cur.dates.add(shortDate);
        excused.set(key, cur);
      }
    }
  }

  const rate = totalMarks > 0 ? Math.round((presentMarks / totalMarks) * 100) : 100;
  const topDay = [...dayAbsences.entries()].sort((a, b) => b[1] - a[1])[0];
  const topGroup = [...groupAbsences.entries()].sort((a, b) => b[1] - a[1])[0];
  const peakParts: string[] = [];
  if (topDay && topDay[1] > 0) peakParts.push(WEEKDAYS_TR[topDay[0]] || '');
  if (topGroup && topGroup[1] > 0) peakParts.push(topGroup[0]);
  const peakNote = peakParts.length ? ` (en yoğun devamsızlık: ${peakParts.join(' · ')})` : '';

  const lines: string[] = [
    header,
    `• Alınan Yoklama: ${weekRecords.length} ders`,
    `• Genel Katılım: %${rate}${peakNote}`
  ];

  const sortedAbsents = [...absents.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));
  if (sortedAbsents.length) {
    lines.push('', `❌ Devamsızlar (${sortedAbsents.length} kişi):`);
    sortedAbsents.forEach((a) => lines.push(`• ${a.name} (${a.group}) — ${a.count} ders gelmedi`));
  } else {
    lines.push('', '✅ Bu hafta devamsızlık yok.');
  }

  const sortedExcused = [...excused.values()].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (sortedExcused.length) {
    lines.push('', `🟡 İzinliler (${sortedExcused.length} kişi):`);
    sortedExcused.forEach((ex) => {
      const dateList = [...ex.dates].sort().join(', ');
      lines.push(`• ${ex.name} (${ex.group}) — ${dateList}`);
    });
  }

  return lines.join('\n');
}
