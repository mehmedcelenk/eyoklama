import type { AttendanceRecord, AttendanceSymbol, NotebookGroup } from '../../data/models/types';
import {
  filterSessions,
  matchGroup,
  resolveDateRange,
  shiftDate,
  type StudentMaskMap
} from './query-helpers';
import {
  parseDraftFields,
  type AskActionCard,
  type AskExportFormat,
  type DraftCommandInput,
  type DraftResult
} from './draft-types';

export { parseDraftFields };
export type { AskActionCard, AskExportFormat, DraftCommandInput, DraftResult };

const FORMAT_LABELS: Record<AskExportFormat, string> = {
  pdf: 'Genel Çizelge PDF',
  'day-pdf': 'Günlük PDF',
  'class-pdf': 'Sınıf PDF',
  'blank-pdf': 'Boş Yedek Liste PDF',
  word: 'Word (.doc)',
  csv: 'Excel CSV',
  whatsapp: 'WhatsApp Metni Kopyala'
};

function nowTimeIstanbul(): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/Istanbul'
  }).format(new Date());
  return /^\d{2}:\d{2}$/.test(parts) ? parts : '09:00';
}

function formatTrDay(isoDay: string): string {
  const [y, m, d] = isoDay.split('-');
  return y && m && d ? `${d}.${m}.${y}` : isoDay;
}

function buildAttendanceDraft(
  cmd: DraftCommandInput,
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  const targetGroup = cmd.group
    ? matchGroup(cmd.group, groups)
    : groups.length === 1
      ? groups[0]
      : undefined;
  if (!targetGroup) {
    const names = groups.map((g) => g.name).slice(0, 8);
    return {
      title: cmd.group ? `“${cmd.group}” adlı sınıf bulunamadı.` : 'Hangi sınıf için yoklama hazırlayalım?',
      scope: names.length ? 'Aşağıdan sınıf seçebilirsin.' : 'Bu defterde kayıtlı sınıf yok.',
      lines: [],
      card: names.length ? { type: 'group-choice', groups: names, status: 'pending' } : undefined
    };
  }
  const active = (targetGroup.students || []).filter((s) => s.status !== 'pasif');
  if (!active.length) return { title: `${targetGroup.name} sınıfında aktif öğrenci yok.`, scope: '', lines: [] };

  const defSym: AttendanceSymbol = cmd.defaultStatus || '+';
  const marks: Record<string, AttendanceSymbol> = {};
  for (const s of active) marks[s.studentNo] = defSym;

  const exceptionIds = new Set<string>();
  const exceptionRows: { name: string; symbol: AttendanceSymbol }[] = [];
  const applyTokens = (tokens: string[] | undefined, sym: AttendanceSymbol) => {
    for (const token of tokens || []) {
      const info = studentMap[token];
      if (!info || !(info.studentId in marks)) continue;
      marks[info.studentId] = sym;
      exceptionIds.add(info.studentId);
      exceptionRows.push({ name: info.fullName, symbol: sym });
    }
  };
  applyTokens(cmd.absentTokens, '-');
  applyTokens(cmd.excusedTokens, 'i');
  applyTokens(cmd.presentTokens, '+');

  let present = 0;
  let absent = 0;
  let excused = 0;
  for (const sym of Object.values(marks)) {
    if (sym === '+') present += 1;
    else if (sym === '-') absent += 1;
    else excused += 1;
  }

  const otherRows = active
    .filter((s) => !exceptionIds.has(s.studentNo))
    .map((s) => ({ name: s.fullName, symbol: marks[s.studentNo] || defSym }));
  const allRows = [...exceptionRows, ...otherRows];
  const previewRows = exceptionRows.length ? exceptionRows.slice(0, 6) : allRows.slice(0, 3);
  const remainingCount = Math.max(0, allRows.length - previewRows.length);

  const day = cmd.date || (typeof cmd.daysAgo === 'number' ? shiftDate(today, -cmd.daysAgo) : today);
  const time = cmd.time || nowTimeIstanbul();
  const courseName = cmd.courseName || '';
  const displayDate = `${formatTrDay(day)} · ${time}`;
  const scope = [targetGroup.name, courseName, displayDate].filter(Boolean).join(' · ');

  return {
    title: 'Yoklama taslağı hazır',
    scope,
    lines: [],
    card: {
      type: 'attendance-draft',
      yoklamaId: targetGroup.yoklamaId,
      groupName: targetGroup.name,
      courseName,
      dateTimeLocal: `${day}T${time}`,
      displayDate,
      defaultSymbol: defSym,
      marks,
      counts: { present, absent, excused },
      previewRows,
      allRows,
      remainingCount,
      status: 'pending'
    }
  };
}

function buildExcusedDraft(cmd: DraftCommandInput, today: string, studentMap: StudentMaskMap): DraftResult {
  const tokens = cmd.studentTokens?.length ? cmd.studentTokens : cmd.studentToken ? [cmd.studentToken] : [];
  const students = tokens
    .map((t) => studentMap[t])
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => ({ studentNo: s.studentId, fullName: s.fullName, groupId: s.groupId, groupName: s.groupName }));

  if (!students.length) {
    return {
      title: 'Hangi öğrenci için izin kaydı hazırlayalım?',
      scope: 'Öğrencinin tam adını ve tarihini yazabilirsin (ör. “Şeyma Güneş yarın izinli”).',
      lines: []
    };
  }
  const day = cmd.date ? cmd.date : typeof cmd.daysAhead === 'number' ? shiftDate(today, cmd.daysAhead) : today;
  const minutes = cmd.minutes || 0;
  return {
    title: 'İzin kaydı taslağı hazır',
    scope: `${day} · ${minutes ? `${minutes} dakika` : 'Tüm gün'}`,
    lines: students.map((s) => `${s.fullName} (${s.groupName})`),
    card: { type: 'excused-draft', students, dates: [day], minutes, status: 'pending' }
  };
}

function buildExportDraft(
  cmd: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string
): DraftResult {
  const format: AskExportFormat = cmd.exportFormat || 'pdf';
  const matchedGroup = cmd.group ? matchGroup(cmd.group, groups) : undefined;
  if (cmd.group && !matchedGroup) return { title: `“${cmd.group}” adlı sınıf bulunamadı.`, scope: '', lines: [] };

  const period = cmd.period || 'today';
  const range = resolveDateRange(period, today, {
    weekday: cmd.weekday,
    daysAgo: cmd.daysAgo,
    lastDays: cmd.lastDays,
    date: cmd.date,
    month: cmd.month
  });
  const sessions = filterSessions(records, range, matchedGroup);
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  if (format !== 'blank-pdf' && !sessions.length) {
    return { title: 'Bu seçimde çıktı alınacak yoklama yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  }
  const formatLabel = FORMAT_LABELS[format];
  return {
    title: `${formatLabel} hazır`,
    scope: format === 'blank-pdf' ? groupLabel : `${range.label} · ${groupLabel} · ${sessions.length} ders`,
    lines: [],
    card: {
      type: 'export-trigger',
      format,
      formatLabel,
      groupId: matchedGroup ? matchedGroup.yoklamaId : 'all',
      groupLabel,
      recordIds: sessions.map((s) => s.id)
    }
  };
}

function buildNotifyDraft(
  cmd: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  const target = cmd.notifyTarget || 'parent';
  const matchedGroup = cmd.group ? matchGroup(cmd.group, groups) : undefined;
  if (cmd.group && !matchedGroup) return { title: `“${cmd.group}” adlı sınıf bulunamadı.`, scope: '', lines: [] };

  const period = cmd.period || 'today';
  const range = resolveDateRange(period, today, {
    weekday: cmd.weekday,
    daysAgo: cmd.daysAgo,
    lastDays: cmd.lastDays,
    date: cmd.date,
    month: cmd.month
  });
  const sessions = filterSessions(records, range, matchedGroup);
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  if (!sessions.length) {
    return { title: 'Mesaj hazırlanacak yoklama kaydı yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  }

  const preset: 'today' | 'week' | 'month' | 'all' =
    period === 'today' ? 'today' : period === 'thisWeek' || period === 'last7Days' ? 'week' : period === 'thisMonth' ? 'month' : 'all';

  if (target === 'manager') {
    return {
      title: 'İdareci özeti hazır',
      scope: `${range.label} · ${groupLabel} · ${sessions.length} ders`,
      lines: ['WhatsApp taslağı açılacak; göndermeyi sen onaylarsın.'],
      card: { type: 'notify-trigger', target: 'manager', period: preset, recordIds: sessions.map((s) => s.id), students: [] }
    };
  }

  const single = cmd.studentToken ? studentMap[cmd.studentToken] : undefined;
  let students: { studentNo: string; fullName: string; groupName: string }[] = [];
  if (single) {
    students = [{ studentNo: single.studentId, fullName: single.fullName, groupName: single.groupName }];
  } else {
    const seen = new Map<string, { studentNo: string; fullName: string; groupName: string }>();
    for (const s of sessions) {
      for (const e of s.entries || []) {
        if (e.status !== 'absent' || seen.has(e.studentId)) continue;
        const name = [e.firstName, e.lastName].filter(Boolean).join(' ');
        seen.set(e.studentId, { studentNo: e.studentId, fullName: name, groupName: s.listName });
      }
    }
    students = [...seen.values()].slice(0, 10);
  }
  if (!students.length) return { title: 'Devamsız öğrenci yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  return {
    title: `Veli mesaj taslağı · ${students.length} öğrenci`,
    scope: `${range.label} · ${groupLabel}`,
    lines: ['Her veli için tek tık WhatsApp taslağı açılır; göndermeyi sen tamamlarsın.'],
    card: { type: 'notify-trigger', target: 'parent', period: preset, recordIds: sessions.map((s) => s.id), students }
  };
}

export function executeDraftCommand(
  cmd: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  if (cmd.action === 'prepareAttendance') return buildAttendanceDraft(cmd, groups, today, studentMap);
  if (cmd.action === 'prepareExcused') return buildExcusedDraft(cmd, today, studentMap);
  if (cmd.action === 'prepareExport') return buildExportDraft(cmd, records, groups, today);
  return buildNotifyDraft(cmd, records, groups, today, studentMap);
}
