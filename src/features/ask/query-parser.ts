import type { AttendanceSymbol } from '../../data/models/types';
import {
  isEmptyField,
  isValidIntInRange,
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

function readRegexField(raw: Record<string, unknown>, key: string, pattern: RegExp): string | null | undefined {
  if (isEmptyField(raw[key])) return undefined;
  if (typeof raw[key] !== 'string') return null;
  const trimmed = raw[key].trim();
  return pattern.test(trimmed) ? trimmed : null;
}

export function parseAskCommand(raw: unknown): AskCommand | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.action !== 'string' || !VALID_ACTIONS.has(obj.action as AskAction)) return null;

  const command: AskCommand = { action: obj.action as AskAction };

  if (!isEmptyField(obj.period)) {
    if (typeof obj.period !== 'string' || !VALID_PERIODS.has(obj.period as AskPeriod)) return null;
    command.period = obj.period as AskPeriod;
  }
  if (!isEmptyField(obj.group)) {
    if (typeof obj.group !== 'string' || obj.group.trim().length > 60) return null;
    command.group = obj.group.trim();
  }
  if (obj.weekday !== undefined && obj.weekday !== null) {
    if (!isValidIntInRange(obj.weekday, 0, 6)) return null;
    command.weekday = obj.weekday;
  }
  if (obj.daysAgo !== undefined && obj.daysAgo !== null) {
    if (!isValidIntInRange(obj.daysAgo, 0, 365)) return null;
    command.daysAgo = obj.daysAgo;
  }
  if (obj.lastDays !== undefined && obj.lastDays !== null) {
    if (!isValidIntInRange(obj.lastDays, 1, 365)) return null;
    command.lastDays = obj.lastDays;
  }

  const date = readRegexField(obj, 'date', /^\d{4}-\d{2}-\d{2}$/);
  if (date === null) return null;
  if (date) command.date = date;

  const month = readRegexField(obj, 'month', /^\d{4}-(0[1-9]|1[0-2])$/);
  if (month === null) return null;
  if (month) command.month = month;

  const studentToken = readRegexField(obj, 'studentToken', /^OGRENCI_\d+$/);
  if (studentToken === null) return null;
  if (studentToken) command.studentToken = studentToken;

  if (!isEmptyField(obj.clarify)) {
    if (typeof obj.clarify !== 'string') return null;
    command.clarify = obj.clarify.trim().slice(0, 1200);
  }
  if (!parseDraftFields(obj, command as unknown as Record<string, unknown>)) return null;
  return command;
}
