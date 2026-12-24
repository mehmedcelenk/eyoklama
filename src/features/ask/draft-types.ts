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
const PLACEHOLDER_COURSE_PATTERN = /^(null|undefined|none|yok|-)$/i;

export function isEmptyField(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

export function isValidIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function parseTokenList(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const tokens = raw
    .filter((item): item is string => typeof item === 'string' && /^OGRENCI_\d+$/.test(item.trim()))
    .map((item) => item.trim());
  return tokens.length ? tokens : undefined;
}

export function parseDraftFields(raw: Record<string, unknown>, target: Record<string, unknown>): boolean {
  if (raw.daysAhead !== undefined && raw.daysAhead !== null) {
    if (!isValidIntInRange(raw.daysAhead, 0, 60)) return false;
    target.daysAhead = raw.daysAhead;
  }
  if (raw.defaultStatus !== undefined && raw.defaultStatus !== null) {
    if (raw.defaultStatus !== '+' && raw.defaultStatus !== '-' && raw.defaultStatus !== 'i') return false;
    target.defaultStatus = raw.defaultStatus;
  }
  if (!isEmptyField(raw.courseName)) {
    if (typeof raw.courseName !== 'string') return false;
    const courseName = raw.courseName.trim();
    if (courseName && !PLACEHOLDER_COURSE_PATTERN.test(courseName)) {
      target.courseName = courseName.slice(0, 60);
    }
  }
  if (!isEmptyField(raw.time)) {
    if (typeof raw.time !== 'string' || !/^\d{2}:\d{2}$/.test(raw.time.trim())) return false;
    target.time = raw.time.trim();
  }
  if (raw.minutes !== undefined && raw.minutes !== null) {
    if (!isValidIntInRange(raw.minutes, 1, 480)) return false;
    target.minutes = raw.minutes;
  }
  if (raw.exportFormat !== undefined && raw.exportFormat !== null) {
    if (typeof raw.exportFormat !== 'string' || !VALID_FORMATS.has(raw.exportFormat as AskExportFormat)) return false;
    target.exportFormat = raw.exportFormat;
  }
  if (raw.notifyTarget !== undefined && raw.notifyTarget !== null) {
    if (raw.notifyTarget !== 'parent' && raw.notifyTarget !== 'manager') return false;
    target.notifyTarget = raw.notifyTarget;
  }

  for (const field of ['absentTokens', 'excusedTokens', 'presentTokens', 'studentTokens'] as const) {
    const tokens = parseTokenList(raw[field]);
    if (tokens) target[field] = tokens;
  }
  return true;
}
