import type { AttendanceSymbol, NotebookGroup } from '../../data/models/types';
import { matchGroup, shiftDate, type StudentMaskMap } from './query-helpers';
import type { DraftCommandInput, DraftResult } from './draft-types';

function nowTimeIstanbul(): string {
  const formatted = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/Istanbul'
  }).format(new Date());
  return /^\d{2}:\d{2}$/.test(formatted) ? formatted : '09:00';
}

function formatTrDay(isoDay: string): string {
  const [year, month, day] = isoDay.split('-');
  return year && month && day ? `${day}.${month}.${year}` : isoDay;
}

function resolveTargetGroup(requestedGroup: string | undefined, groups: NotebookGroup[]): NotebookGroup | undefined {
  if (requestedGroup) return matchGroup(requestedGroup, groups);
  if (groups.length === 1) return groups[0];
  return undefined;
}

function countMarks(marks: Record<string, AttendanceSymbol>): { present: number; absent: number; excused: number } {
  let present = 0;
  let absent = 0;
  let excused = 0;
  for (const symbol of Object.values(marks)) {
    if (symbol === '+') present += 1;
    else if (symbol === '-') absent += 1;
    else excused += 1;
  }
  return { present, absent, excused };
}

export function buildAttendanceDraft(
  command: DraftCommandInput,
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  const targetGroup = resolveTargetGroup(command.group, groups);
  if (!targetGroup) {
    const groupNames = groups.map((group) => group.name).slice(0, 8);
    return {
      title: command.group ? `“${command.group}” adlı sınıf bulunamadı.` : 'Hangi sınıf için yoklama hazırlayalım?',
      scope: groupNames.length ? 'Aşağıdan sınıf seçebilirsin.' : 'Bu defterde kayıtlı sınıf yok.',
      lines: [],
      card: groupNames.length ? { type: 'group-choice', groups: groupNames, status: 'pending' } : undefined
    };
  }

  const activeStudents = (targetGroup.students || []).filter((student) => student.status !== 'pasif');
  if (!activeStudents.length) {
    return { title: `${targetGroup.name} sınıfında aktif öğrenci yok.`, scope: '', lines: [] };
  }

  const defaultSymbol: AttendanceSymbol = command.defaultStatus || '+';
  const marks: Record<string, AttendanceSymbol> = {};
  for (const student of activeStudents) marks[student.studentNo] = defaultSymbol;

  const exceptionIds = new Set<string>();
  const exceptionRows: { name: string; symbol: AttendanceSymbol }[] = [];
  const markExceptions = (tokens: string[] | undefined, symbol: AttendanceSymbol) => {
    for (const token of tokens || []) {
      const info = studentMap[token];
      if (!info || !(info.studentId in marks)) continue;
      marks[info.studentId] = symbol;
      exceptionIds.add(info.studentId);
      exceptionRows.push({ name: info.fullName, symbol });
    }
  };
  markExceptions(command.absentTokens, '-');
  markExceptions(command.excusedTokens, 'i');
  markExceptions(command.presentTokens, '+');

  const otherRows = activeStudents
    .filter((student) => !exceptionIds.has(student.studentNo))
    .map((student) => ({ name: student.fullName, symbol: marks[student.studentNo] || defaultSymbol }));
  const allRows = [...exceptionRows, ...otherRows];
  const previewRows = exceptionRows.length ? exceptionRows.slice(0, 6) : allRows.slice(0, 3);
  const remainingCount = Math.max(0, allRows.length - previewRows.length);

  const day = command.date || (typeof command.daysAgo === 'number' ? shiftDate(today, -command.daysAgo) : today);
  const time = command.time || nowTimeIstanbul();
  const courseName = command.courseName || '';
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
      defaultSymbol,
      marks,
      counts: countMarks(marks),
      previewRows,
      allRows,
      remainingCount,
      status: 'pending'
    }
  };
}

export function buildExcusedDraft(command: DraftCommandInput, today: string, studentMap: StudentMaskMap): DraftResult {
  let tokens: string[] = [];
  if (command.studentTokens?.length) tokens = command.studentTokens;
  else if (command.studentToken) tokens = [command.studentToken];

  const students = tokens
    .map((token) => studentMap[token])
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      studentNo: item.studentId,
      fullName: item.fullName,
      groupId: item.groupId,
      groupName: item.groupName
    }));

  if (!students.length) {
    return {
      title: 'Hangi öğrenci için izin kaydı hazırlayalım?',
      scope: 'Öğrencinin tam adını ve tarihini yazabilirsin (ör. “Şeyma Güneş yarın izinli”).',
      lines: []
    };
  }

  let day = today;
  if (command.date) day = command.date;
  else if (typeof command.daysAhead === 'number') day = shiftDate(today, command.daysAhead);

  const minutes = command.minutes || 0;
  return {
    title: 'İzin kaydı taslağı hazır',
    scope: `${day} · ${minutes ? `${minutes} dakika` : 'Tüm gün'}`,
    lines: students.map((student) => `${student.fullName} (${student.groupName})`),
    card: { type: 'excused-draft', students, dates: [day], minutes, status: 'pending' }
  };
}
