import type { AttendanceSymbol } from '../../data/models/types';
import {
  parseDraftFields,
  type AskActionCard,
  type AskExportFormat
} from './draft-types';
import type { AskPeriod } from './query-helpers';

export type AskAction =
  | 'absent'
  | 'excused'
  | 'mostAbsent'
  | 'summary'
  | 'streak'
  | 'listGroups'
  | 'perfectAttendance'
  | 'comparePeriods'
  | 'studentStatus'
  | 'prepareAttendance'
  | 'prepareExcused'
  | 'prepareExport'
  | 'prepareNotify'
  | 'clarify'
  | 'unsupported';

export interface AskCommand {
  action: AskAction;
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
  clarify?: string;
}

export interface AskResult {
  scope: string;
  title: string;
  lines: string[];
  isChat?: boolean;
  card?: AskActionCard;
}

const VALID_ACTIONS = new Set<AskAction>([
  'absent', 'excused', 'mostAbsent', 'summary', 'streak',
  'listGroups', 'perfectAttendance', 'comparePeriods', 'studentStatus',
  'prepareAttendance', 'prepareExcused', 'prepareExport', 'prepareNotify',
  'clarify', 'unsupported'
]);
const VALID_PERIODS = new Set<AskPeriod>([
  'today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days',
  'thisMonth', 'lastMonth', 'allTime', 'last3Weekdays'
]);

export function parseAskCommand(raw: unknown): AskCommand | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.action !== 'string' || !VALID_ACTIONS.has(obj.action as AskAction)) return null;
  const cmd: AskCommand = { action: obj.action as AskAction };
  if (obj.period !== undefined && obj.period !== null && obj.period !== '') {
    if (typeof obj.period !== 'string' || !VALID_PERIODS.has(obj.period as AskPeriod)) return null;
    cmd.period = obj.period as AskPeriod;
  }
  if (obj.group !== undefined && obj.group !== null && obj.group !== '') {
    if (typeof obj.group !== 'string' || obj.group.trim().length > 60) return null;
    cmd.group = obj.group.trim();
  }
  if (obj.weekday !== undefined && obj.weekday !== null) {
    if (typeof obj.weekday !== 'number' || !Number.isInteger(obj.weekday) || obj.weekday < 0 || obj.weekday > 6) {
      return null;
    }
    cmd.weekday = obj.weekday;
  }
  if (obj.daysAgo !== undefined && obj.daysAgo !== null) {
    if (typeof obj.daysAgo !== 'number' || !Number.isInteger(obj.daysAgo) || obj.daysAgo < 0 || obj.daysAgo > 365) {
      return null;
    }
    cmd.daysAgo = obj.daysAgo;
  }
  if (obj.lastDays !== undefined && obj.lastDays !== null) {
    if (typeof obj.lastDays !== 'number' || !Number.isInteger(obj.lastDays) || obj.lastDays < 1 || obj.lastDays > 365) {
      return null;
    }
    cmd.lastDays = obj.lastDays;
  }
  if (obj.date !== undefined && obj.date !== null && obj.date !== '') {
    if (typeof obj.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(obj.date.trim())) return null;
    cmd.date = obj.date.trim();
  }
  if (obj.month !== undefined && obj.month !== null && obj.month !== '') {
    if (typeof obj.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(obj.month.trim())) return null;
    cmd.month = obj.month.trim();
  }
  if (obj.studentToken !== undefined && obj.studentToken !== null && obj.studentToken !== '') {
    if (typeof obj.studentToken !== 'string' || !/^OGRENCI_\d+$/.test(obj.studentToken.trim())) return null;
    cmd.studentToken = obj.studentToken.trim();
  }
  if (obj.clarify !== undefined && obj.clarify !== null && obj.clarify !== '') {
    if (typeof obj.clarify !== 'string') return null;
    cmd.clarify = obj.clarify.trim().slice(0, 1200);
  }
  if (!parseDraftFields(obj, cmd as unknown as Record<string, unknown>)) return null;
  return cmd;
}
