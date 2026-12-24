import type { AttendanceRecord, NotebookGroup } from '../../data/models/types';
import {
  filterSessions,
  matchGroup,
  resolveDateRange,
  type AskPeriod,
  type StudentMaskMap
} from './query-helpers';
import {
  parseDraftFields,
  type AskActionCard,
  type AskExportFormat,
  type DraftCommandInput,
  type DraftResult
} from './draft-types';
import { buildAttendanceDraft, buildExcusedDraft } from './draft-write';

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

function resolveNotifyPreset(period: AskPeriod): 'today' | 'week' | 'month' | 'all' {
  if (period === 'today') return 'today';
  if (period === 'thisWeek' || period === 'last7Days') return 'week';
  if (period === 'thisMonth') return 'month';
  return 'all';
}

function collectAbsentStudents(
  sessions: AttendanceRecord[]
): { studentNo: string; fullName: string; groupName: string }[] {
  const seen = new Map<string, { studentNo: string; fullName: string; groupName: string }>();
  for (const session of sessions) {
    for (const entry of session.entries || []) {
      if (entry.status !== 'absent' || seen.has(entry.studentId)) continue;
      const fullName = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      seen.set(entry.studentId, { studentNo: entry.studentId, fullName, groupName: session.listName });
    }
  }
  return [...seen.values()].slice(0, 10);
}

function buildExportDraft(
  command: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string
): DraftResult {
  const format: AskExportFormat = command.exportFormat || 'pdf';
  const matchedGroup = command.group ? matchGroup(command.group, groups) : undefined;
  if (command.group && !matchedGroup) {
    return { title: `“${command.group}” adlı sınıf bulunamadı.`, scope: '', lines: [] };
  }

  const period = command.period || 'today';
  const range = resolveDateRange(period, today, {
    weekday: command.weekday,
    daysAgo: command.daysAgo,
    lastDays: command.lastDays,
    date: command.date,
    month: command.month
  });
  const sessions = filterSessions(records, range, matchedGroup);
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  if (format !== 'blank-pdf' && !sessions.length) {
    return { title: 'Bu seçimde çıktı alınacak yoklama yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  }

  const formatLabel = FORMAT_LABELS[format];
  const scope = format === 'blank-pdf' ? groupLabel : `${range.label} · ${groupLabel} · ${sessions.length} ders`;
  return {
    title: `${formatLabel} hazır`,
    scope,
    lines: [],
    card: {
      type: 'export-trigger',
      format,
      formatLabel,
      groupId: matchedGroup ? matchedGroup.yoklamaId : 'all',
      groupLabel,
      recordIds: sessions.map((session) => session.id)
    }
  };
}

function buildNotifyDraft(
  command: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  const target = command.notifyTarget || 'parent';
  const matchedGroup = command.group ? matchGroup(command.group, groups) : undefined;
  if (command.group && !matchedGroup) {
    return { title: `“${command.group}” adlı sınıf bulunamadı.`, scope: '', lines: [] };
  }

  const period = command.period || 'today';
  const range = resolveDateRange(period, today, {
    weekday: command.weekday,
    daysAgo: command.daysAgo,
    lastDays: command.lastDays,
    date: command.date,
    month: command.month
  });
  const sessions = filterSessions(records, range, matchedGroup);
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  if (!sessions.length) {
    return { title: 'Mesaj hazırlanacak yoklama kaydı yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  }

  const preset = resolveNotifyPreset(period);
  if (target === 'manager') {
    return {
      title: 'İdareci özeti hazır',
      scope: `${range.label} · ${groupLabel} · ${sessions.length} ders`,
      lines: ['WhatsApp taslağı açılacak; göndermeyi sen onaylarsın.'],
      card: {
        type: 'notify-trigger',
        target: 'manager',
        period: preset,
        recordIds: sessions.map((session) => session.id),
        students: []
      }
    };
  }

  const singleStudent = command.studentToken ? studentMap[command.studentToken] : undefined;
  const students = singleStudent
    ? [{ studentNo: singleStudent.studentId, fullName: singleStudent.fullName, groupName: singleStudent.groupName }]
    : collectAbsentStudents(sessions);

  if (!students.length) return { title: 'Devamsız öğrenci yok', scope: `${range.label} · ${groupLabel}`, lines: [] };
  return {
    title: `Veli mesaj taslağı · ${students.length} öğrenci`,
    scope: `${range.label} · ${groupLabel}`,
    lines: ['Her veli için tek tık WhatsApp taslağı açılır; göndermeyi sen tamamlarsın.'],
    card: {
      type: 'notify-trigger',
      target: 'parent',
      period: preset,
      recordIds: sessions.map((session) => session.id),
      students
    }
  };
}

export function executeDraftCommand(
  command: DraftCommandInput,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today: string,
  studentMap: StudentMaskMap
): DraftResult {
  if (command.action === 'prepareAttendance') return buildAttendanceDraft(command, groups, today, studentMap);
  if (command.action === 'prepareExcused') return buildExcusedDraft(command, today, studentMap);
  if (command.action === 'prepareExport') return buildExportDraft(command, records, groups, today);
  return buildNotifyDraft(command, records, groups, today, studentMap);
}
