import type { AttendanceSymbol } from '../../data/models/types';
import type { AskPeriod } from './query-helpers';

export type AskExportFormat = 'pdf' | 'day-pdf' | 'class-pdf' | 'blank-pdf' | 'word' | 'csv' | 'whatsapp';

export type AskActionCard =
  | {
      type: 'group-choice';
      groups: string[];
      status: 'pending' | 'picked' | 'cancelled';
    }
  | {
      type: 'attendance-draft';
      yoklamaId: string;
      groupName: string;
      courseName: string;
      dateTimeLocal: string;
      displayDate: string;
      defaultSymbol: AttendanceSymbol;
      marks: Record<string, AttendanceSymbol>;
      counts: { present: number; absent: number; excused: number };
      previewRows: { name: string; symbol: AttendanceSymbol }[];
      allRows: { name: string; symbol: AttendanceSymbol }[];
      remainingCount: number;
      expanded?: boolean;
      status: 'pending' | 'saved' | 'cancelled';
    }
  | {
      type: 'excused-draft';
      students: { studentNo: string; fullName: string; groupId: string; groupName: string }[];
      dates: string[];
      minutes: number;
      status: 'pending' | 'saved' | 'cancelled';
    }
  | {
      type: 'export-trigger';
      format: AskExportFormat;
      formatLabel: string;
      groupId: string;
      groupLabel: string;
      recordIds: string[];
    }
  | {
      type: 'notify-trigger';
      target: 'parent' | 'manager';
      period: 'today' | 'week' | 'month' | 'all';
      recordIds: string[];
      students: { studentNo: string; fullName: string; groupName: string }[];
    };

export interface DraftCommandInput {
  action: 'prepareAttendance' | 'prepareExcused' | 'prepareExport' | 'prepareNotify';
  period?: AskPeriod;
  group?: string;
  weekday?: number;
  daysAgo?: number;
  daysAhead?: number;
  lastDays?: number;
  date?: string;
  month?: string;
  time?: string;
  courseName?: string;
  defaultStatus?: AttendanceSymbol;
  absentTokens?: string[];
  excusedTokens?: string[];
  presentTokens?: string[];
  studentToken?: string;
  studentTokens?: string[];
  minutes?: number;
  exportFormat?: AskExportFormat;
  notifyTarget?: 'parent' | 'manager';
}

export interface DraftResult {
  scope: string;
  title: string;
  lines: string[];
  card?: AskActionCard;
}

const VALID_FORMATS = new Set<AskExportFormat>([
  'pdf', 'day-pdf', 'class-pdf', 'blank-pdf', 'word', 'csv', 'whatsapp'
]);

function parseTokenArray(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const clean = raw
    .filter((v): v is string => typeof v === 'string' && /^OGRENCI_\d+$/.test(v.trim()))
    .map((v) => v.trim());
  return clean.length ? clean : undefined;
}

export function parseDraftFields(obj: Record<string, unknown>, target: Record<string, unknown>): boolean {
  if (obj.daysAhead !== undefined && obj.daysAhead !== null) {
    if (typeof obj.daysAhead !== 'number' || !Number.isInteger(obj.daysAhead) || obj.daysAhead < 0 || obj.daysAhead > 60) {
      return false;
    }
    target.daysAhead = obj.daysAhead;
  }
  if (obj.defaultStatus !== undefined && obj.defaultStatus !== null) {
    if (obj.defaultStatus !== '+' && obj.defaultStatus !== '-' && obj.defaultStatus !== 'i') return false;
    target.defaultStatus = obj.defaultStatus;
  }
  if (obj.courseName !== undefined && obj.courseName !== null && obj.courseName !== '') {
    if (typeof obj.courseName !== 'string') return false;
    const cn = obj.courseName.trim();
    if (cn && !/^(null|undefined|none|yok|-)$/i.test(cn)) {
      target.courseName = cn.slice(0, 60);
    }
  }
  if (obj.time !== undefined && obj.time !== null && obj.time !== '') {
    if (typeof obj.time !== 'string' || !/^\d{2}:\d{2}$/.test(obj.time.trim())) return false;
    target.time = obj.time.trim();
  }
  if (obj.minutes !== undefined && obj.minutes !== null) {
    if (typeof obj.minutes !== 'number' || !Number.isInteger(obj.minutes) || obj.minutes < 1 || obj.minutes > 480) {
      return false;
    }
    target.minutes = obj.minutes;
  }
  if (obj.exportFormat !== undefined && obj.exportFormat !== null) {
    if (typeof obj.exportFormat !== 'string' || !VALID_FORMATS.has(obj.exportFormat as AskExportFormat)) return false;
    target.exportFormat = obj.exportFormat;
  }
  if (obj.notifyTarget !== undefined && obj.notifyTarget !== null) {
    if (obj.notifyTarget !== 'parent' && obj.notifyTarget !== 'manager') return false;
    target.notifyTarget = obj.notifyTarget;
  }
  const absentTokens = parseTokenArray(obj.absentTokens);
  const excusedTokens = parseTokenArray(obj.excusedTokens);
  const presentTokens = parseTokenArray(obj.presentTokens);
  const studentTokens = parseTokenArray(obj.studentTokens);
  if (absentTokens) target.absentTokens = absentTokens;
  if (excusedTokens) target.excusedTokens = excusedTokens;
  if (presentTokens) target.presentTokens = presentTokens;
  if (studentTokens) target.studentTokens = studentTokens;
  return true;
}
