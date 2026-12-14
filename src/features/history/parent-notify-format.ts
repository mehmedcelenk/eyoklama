/**
 * Pure Message Formatter & Turkish Phone Normalizer for `Veli Bilgilendir`
 */

import type { AttendanceRecord } from '../../data/models/types';
import { dayKey } from '../../shared/date';

export type NotifyDatePreset = 'all' | 'today' | 'week' | 'month';
export type ParentMessageStyle = 'summary' | 'absent-details' | 'full';

const PERIOD_LABELS: Record<NotifyDatePreset, string> = {
  today: 'bugün',
  week: 'bu hafta',
  month: 'bu ay',
  all: 'bu dönem'
};

export function normalizeTrWaPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('0090') && d.length === 14) return d.slice(2);
  if (d.startsWith('90') && d.length === 12) return d;
  if (d.startsWith('0') && d.length === 11) return `90${d.slice(1)}`;
  if (d.length === 10 && d.startsWith('5')) return `90${d}`;
  return d.length >= 10 ? d : '';
}

function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

function filterByPreset(records: AttendanceRecord[], preset: NotifyDatePreset, now = new Date()): AttendanceRecord[] {
  if (preset === 'all') return records;
  const todayStr = dayKey(now.toISOString());
  if (preset === 'today') return records.filter((r) => dayKey(r.takenAt) === todayStr);
  if (preset === 'month') return records.filter((r) => dayKey(r.takenAt).startsWith(todayStr.slice(0, 7)));
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  startOfWeek.setHours(0, 0, 0, 0);
  const weekStartStr = dayKey(startOfWeek.toISOString());
  return records.filter((r) => { const d = dayKey(r.takenAt); return d >= weekStartStr && d <= todayStr; });
}

export function buildParentNotifyMessage(params: {
  fullName: string;
  studentNo: string;
  period: NotifyDatePreset;
  style: ParentMessageStyle;
  records: AttendanceRecord[];
}): string {
  const { fullName, studentNo, period, style, records } = params;
  const periodWord = PERIOD_LABELS[period] || 'bu dönem';
  const filtered = filterByPreset(records, period);
  const matched: Array<{ date: string; group: string; status: 'present' | 'absent' | 'excused' }> = [];
  const normName = fullName.trim().toLocaleLowerCase('tr-TR');

  for (const rec of filtered) {
    const entry = (rec.entries || []).find(
      (e) =>
        (studentNo && e.studentId === studentNo) ||
        `${e.firstName} ${e.lastName}`.trim().toLocaleLowerCase('tr-TR') === normName
    );
    if (entry) matched.push({ date: formatShortDate(rec.takenAt), group: rec.listName, status: entry.status });
  }

  const present = matched.filter((m) => m.status === 'present');
  const absent = matched.filter((m) => m.status === 'absent');
  const excused = matched.filter((m) => m.status === 'excused');

  if (!matched.length) return `Sayın veli, ${fullName} için ${periodWord} kayıtlı yoklama bulunmamaktadır.`;

  if (style === 'summary') {
    if (!absent.length && !excused.length) {
      return `Sayın veli, ${fullName} ${periodWord} yapılan ${present.length} dersin tamamına katılmıştır.`;
    }
    const excPart = excused.length ? ` (${excused.length} izinli)` : '';
    return `Sayın veli, ${fullName} ${periodWord} yapılan ${matched.length} dersten ${absent.length} derse katılmamıştır${excPart}.`;
  }

  if (style === 'absent-details') {
    if (!absent.length && !excused.length) {
      return `Sayın veli, ${fullName} ${periodWord} tüm derslere (${present.length} ders) eksiksiz katılmıştır.`;
    }
    const lines = [`Sayın veli, ${fullName} öğrencimizin ${periodWord} devamsızlık bilgisi:`];
    if (absent.length) {
      lines.push('', `Katılmadığı dersler (${absent.length}):`);
      absent.forEach((m) => lines.push(`- ${m.date} · ${m.group}`));
    }
    if (excused.length) {
      lines.push('', `İzinli olduğu dersler (${excused.length}):`);
      excused.forEach((m) => lines.push(`i ${m.date} · ${m.group}`));
    }
    return lines.join('\n');
  }

  const lines = [
    `Sayın veli, ${fullName} öğrencimizin ${periodWord} yoklama özeti:`,
    `Katıldığı: ${present.length} · Katılmadığı: ${absent.length}${excused.length ? ` · İzinli: ${excused.length}` : ''}`,
    ''
  ];
  matched.forEach((m) => {
    const sym = m.status === 'present' ? '+' : m.status === 'excused' ? 'i' : '-';
    lines.push(`${sym} ${m.date} · ${m.group}`);
  });
  return lines.join('\n');
}
