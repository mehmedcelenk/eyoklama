import { ATTENDANCE_TOOLS, PERIOD_ENUM, SYSTEM_PROMPT, type ToolSpec } from './tool-schemas';

export { ATTENDANCE_TOOLS, SYSTEM_PROMPT };
export type { ToolSpec };

const VALID_REPORT_ACTIONS = new Set([
  'absent', 'excused', 'mostAbsent', 'summary', 'streak', 'perfectAttendance', 'comparePeriods'
]);
const VALID_PERIODS = new Set(PERIOD_ENUM);
const VALID_FORMATS = new Set(['pdf', 'day-pdf', 'class-pdf', 'blank-pdf', 'word', 'csv', 'whatsapp']);
const VALID_SYMBOLS = new Set(['+', '-', 'i']);
const PLACEHOLDER_COURSE_PATTERN = /^(null|undefined|none|yok|-)$/i;
const WEEKDAY_BY_NAME: Record<string, number> = {
  pazar: 0, pazartesi: 1, sali: 2, carsamba: 3, persembe: 4, cuma: 5, cumartesi: 6
};

function compactTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function toInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

function parseTokens(raw: unknown): string[] {
  let source = '';
  if (Array.isArray(raw)) source = raw.filter((item): item is string => typeof item === 'string').join(' ');
  else if (typeof raw === 'string') source = raw;
  const matches = source.match(/OGRENCI_\d+/g) || [];
  return [...new Set(matches)].slice(0, 15);
}

function parseWeekday(value: unknown): number | null {
  const numeric = toInt(value);
  if (numeric !== null && numeric >= 0 && numeric <= 6) return numeric;
  if (typeof value === 'string') {
    const key = compactTr(value);
    if (key in WEEKDAY_BY_NAME) return WEEKDAY_BY_NAME[key]!;
  }
  return null;
}

function applyTimeArgs(clean: Record<string, unknown>, args: Record<string, unknown>): void {
  if (typeof args.period === 'string' && VALID_PERIODS.has(args.period)) clean.period = args.period;
  const daysAgo = toInt(args.daysAgo);
  if (daysAgo !== null && daysAgo >= 0 && daysAgo <= 365) clean.daysAgo = daysAgo;
  const daysAhead = toInt(args.daysAhead);
  if (daysAhead !== null && daysAhead >= 0 && daysAhead <= 60) clean.daysAhead = daysAhead;
  const lastDays = toInt(args.lastDays);
  if (lastDays !== null && lastDays >= 1 && lastDays <= 365) clean.lastDays = lastDays;
  if (typeof args.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(args.date.trim())) {
    clean.date = args.date.trim();
  }
  if (typeof args.month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(args.month.trim())) {
    clean.month = args.month.trim();
  }
  const weekday = parseWeekday(args.weekday);
  if (weekday !== null) clean.weekday = weekday;
}

function applyGroupArg(clean: Record<string, unknown>, args: Record<string, unknown>, userContextText: string): void {
  if (typeof args.group !== 'string') return;
  const groupName = args.group.trim();
  if (!groupName || groupName.length > 60) return;
  const compactGroup = compactTr(groupName);
  if (compactGroup && compactTr(userContextText).includes(compactGroup)) {
    clean.group = groupName;
  }
}

function mapAttendanceDraft(args: Record<string, unknown>, userContextText: string): Record<string, unknown> | null {
  const defaultSymbol = typeof args.defaultStatus === 'string' ? args.defaultStatus.trim() : '+';
  if (!VALID_SYMBOLS.has(defaultSymbol)) return null;

  const clean: Record<string, unknown> = { action: 'prepareAttendance', defaultStatus: defaultSymbol };
  applyGroupArg(clean, args, userContextText);
  applyTimeArgs(clean, args);

  for (const field of ['absentTokens', 'excusedTokens', 'presentTokens'] as const) {
    const tokens = parseTokens(args[field]);
    if (tokens.length) clean[field] = tokens;
  }
  if (typeof args.courseName === 'string') {
    const courseName = args.courseName.trim();
    if (courseName && !PLACEHOLDER_COURSE_PATTERN.test(courseName)) {
      clean.courseName = courseName.slice(0, 60);
    }
  }
  if (typeof args.time === 'string' && /^\d{2}:\d{2}$/.test(args.time.trim())) {
    clean.time = args.time.trim();
  }
  return clean;
}

function mapExcusedDraft(args: Record<string, unknown>, currentQuestion?: string): Record<string, unknown> {
  let tokens = parseTokens(args.studentTokens ?? args.studentToken);
  if (!tokens.length && currentQuestion) tokens = parseTokens(currentQuestion);

  const clean: Record<string, unknown> = { action: 'prepareExcused', studentTokens: tokens };
  applyTimeArgs(clean, args);
  const minutes = toInt(args.minutes);
  if (minutes !== null && minutes >= 1 && minutes <= 480) clean.minutes = minutes;
  return clean;
}

function mapExportCommand(args: Record<string, unknown>, userContextText: string): Record<string, unknown> | null {
  const format = typeof args.format === 'string' ? args.format.trim() : 'pdf';
  if (!VALID_FORMATS.has(format)) return null;
  const clean: Record<string, unknown> = { action: 'prepareExport', exportFormat: format };
  applyTimeArgs(clean, args);
  applyGroupArg(clean, args, userContextText);
  return clean;
}

function mapNotifyCommand(args: Record<string, unknown>, userContextText: string): Record<string, unknown> | null {
  if (args.target !== 'manager' && args.target !== 'parent') return null;
  const clean: Record<string, unknown> = { action: 'prepareNotify', notifyTarget: args.target };
  if (typeof args.studentToken === 'string' && /^OGRENCI_\d+$/.test(args.studentToken.trim())) {
    clean.studentToken = args.studentToken.trim();
  }
  applyTimeArgs(clean, args);
  applyGroupArg(clean, args, userContextText);
  return clean;
}

export function mapToolCallToCommand(
  toolName: string,
  rawArgs: unknown,
  userContextText: string,
  currentQuestion?: string
): Record<string, unknown> | null {
  const args =
    rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {};

  if (toolName === 'reject_unsupported') return { action: 'unsupported' };
  if (toolName === 'list_groups') return { action: 'listGroups' };
  if (toolName === 'prepare_attendance') return mapAttendanceDraft(args, userContextText);
  if (toolName === 'prepare_excused') return mapExcusedDraft(args, currentQuestion);
  if (toolName === 'prepare_export') return mapExportCommand(args, userContextText);
  if (toolName === 'prepare_notify') return mapNotifyCommand(args, userContextText);

  if (toolName === 'get_student_attendance') {
    const token = typeof args.studentToken === 'string' ? args.studentToken.trim() : '';
    if (!/^OGRENCI_\d+$/.test(token)) return null;
    const clean: Record<string, unknown> = { action: 'studentStatus', studentToken: token };
    applyTimeArgs(clean, args);
    return clean;
  }

  if (toolName !== 'get_attendance_report') return null;
  if (typeof args.action !== 'string' || !VALID_REPORT_ACTIONS.has(args.action)) return null;
  const clean: Record<string, unknown> = { action: args.action };
  applyTimeArgs(clean, args);
  applyGroupArg(clean, args, userContextText);
  return clean;
}
