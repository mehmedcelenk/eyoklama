import type { AttendanceRecord, NotebookGroup } from '../../data/models/types';
import { dayKey, todayKey } from '../../shared/date';

export type AskAction =
  | 'absent'
  | 'excused'
  | 'mostAbsent'
  | 'summary'
  | 'streak'
  | 'clarify'
  | 'unsupported';

export type AskPeriod =
  | 'today'
  | 'yesterday'
  | 'thisWeek'
  | 'lastWeek'
  | 'last7Days'
  | 'last30Days'
  | 'thisMonth'
  | 'last3Weekdays';

export interface AskCommand {
  action: AskAction;
  period?: AskPeriod;
  group?: string;
  weekday?: number;
  clarify?: string;
}

export interface AskResult {
  scope: string;
  title: string;
  lines: string[];
}

const VALID_ACTIONS = new Set<AskAction>([
  'absent', 'excused', 'mostAbsent', 'summary', 'streak', 'clarify', 'unsupported'
]);
const VALID_PERIODS = new Set<AskPeriod>([
  'today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days', 'thisMonth', 'last3Weekdays'
]);
const WEEKDAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function normalizeTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function sanitizeQuestionForAi(
  question: string,
  groups: NotebookGroup[]
): { safe: boolean; text: string } {
  const trimmed = question.trim().slice(0, 160);
  if (!trimmed) return { safe: false, text: '' };
  if (/(?:\+?90|0)?\s*5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/.test(trimmed)) {
    return { safe: false, text: '' };
  }
  const normalizedQ = ' ' + normalizeTr(trimmed) + ' ';
  for (const group of groups) {
    for (const student of group.students || []) {
      const full = normalizeTr(student.fullName || '');
      if (full.length >= 5 && normalizedQ.includes(' ' + full + ' ')) {
        return { safe: false, text: '' };
      }
      const no = (student.studentNo || '').trim();
      if (no.length >= 4 && normalizedQ.includes(' ' + normalizeTr(no) + ' ')) {
        return { safe: false, text: '' };
      }
    }
  }
  return { safe: true, text: trimmed };
}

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
  if (obj.clarify !== undefined && obj.clarify !== null && obj.clarify !== '') {
    if (typeof obj.clarify !== 'string') return null;
    cmd.clarify = obj.clarify.trim().slice(0, 160);
  }
  return cmd;
}

function resolveDateRange(
  period: AskPeriod,
  today: string,
  weekday?: number
): { start: string; end: string; label: string; filterWeekday?: number } {
  const base = new Date(today + 'T00:00:00Z');
  const shift = (days: number): string => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };
  if (period === 'today') return { start: today, end: today, label: today };
  if (period === 'yesterday') {
    const y = shift(-1);
    return { start: y, end: y, label: y };
  }
  if (period === 'thisWeek') {
    const monOffset = (base.getUTCDay() + 6) % 7;
    const start = shift(-monOffset);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'lastWeek') {
    const monOffset = (base.getUTCDay() + 6) % 7;
    const start = shift(-monOffset - 7);
    const end = shift(-monOffset - 1);
    return { start, end, label: `${start} – ${end}` };
  }
  if (period === 'last7Days') {
    const start = shift(-6);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'last30Days') {
    const start = shift(-29);
    return { start, end: today, label: `${start} – ${today}` };
  }
  if (period === 'thisMonth') {
    const start = today.slice(0, 8) + '01';
    return { start, end: today, label: `${start} – ${today}` };
  }
  const targetDay = typeof weekday === 'number' ? weekday : 1;
  const start = shift(-20);
  return {
    start,
    end: today,
    label: `Son 3 ${WEEKDAY_NAMES[targetDay] || 'Pazartesi'}`,
    filterWeekday: targetDay
  };
}

function matchGroup(queryGroup: string, groups: NotebookGroup[]): NotebookGroup | undefined {
  const target = normalizeTr(queryGroup).replaceAll(' ', '');
  if (!target) return undefined;
  return groups.find((g) => {
    const candidate = normalizeTr(g.name).replaceAll(' ', '');
    return candidate === target || candidate.includes(target) || target.includes(candidate);
  });
}

function findStreaks(sessions: AttendanceRecord[]): { name: string; streak: number }[] {
  const sorted = [...sessions].sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  const current = new Map<string, { name: string; run: number; best: number }>();
  for (const session of sorted) {
    for (const entry of session.entries || []) {
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const item = current.get(entry.studentId) || { name, run: 0, best: 0 };
      if (entry.status === 'absent') {
        item.run += 1;
        item.best = Math.max(item.best, item.run);
      } else if (entry.status === 'present') {
        item.run = 0;
      }
      current.set(entry.studentId, item);
    }
  }
  return [...current.values()]
    .filter((item) => item.best >= 3)
    .sort((a, b) => b.best - a.best)
    .map(({ name, best }) => ({ name, streak: best }));
}

export function executeAskCommand(
  command: AskCommand,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today = todayKey()
): AskResult | undefined {
  if (command.action === 'unsupported') return undefined;
  if (command.action === 'clarify') {
    return {
      title: command.clarify || 'Soruyu biraz daha netleştirebilir misin?',
      scope: 'Dönem (bugün, dün, bu hafta, son 7 gün) ve istersen sınıf adı belirtebilirsin.',
      lines: []
    };
  }

  let matchedGroup: NotebookGroup | undefined;
  if (command.group) {
    matchedGroup = matchGroup(command.group, groups);
    if (!matchedGroup) {
      const names = groups.map((g) => g.name).slice(0, 6).join(', ');
      return {
        title: `“${command.group}” adlı sınıf bulunamadı.`,
        scope: names ? `Mevcut sınıflar: ${names}` : 'Bu defterde kayıtlı sınıf yok.',
        lines: []
      };
    }
  }

  const period = command.period || 'today';
  const range = resolveDateRange(period, today, command.weekday);
  const sessions = records.filter((record) => {
    if (record.archivedAt) return false;
    if (matchedGroup && record.listId !== matchedGroup.yoklamaId) return false;
    const day = dayKey(record.takenAt);
    if (day < range.start || day > range.end) return false;
    if (range.filterWeekday !== undefined) {
      const wd = new Date(day + 'T00:00:00Z').getUTCDay();
      if (wd !== range.filterWeekday) return false;
    }
    return true;
  });

  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  const scope = `${range.label} · ${groupLabel} · ${sessions.length} ders`;
  const entries = sessions.flatMap((session) => session.entries || []);
  if (!entries.length) return { scope, title: 'Kayıt yok', lines: [] };

  const absent = entries.filter((e) => e.status === 'absent');
  const excused = entries.filter((e) => e.status === 'excused');

  if (command.action === 'summary') {
    const present = entries.length - absent.length - excused.length;
    const denom = present + absent.length;
    const rate = denom
      ? ((100 * present) / denom).toLocaleString('tr-TR', { maximumFractionDigits: 1 })
      : '';
    return {
      scope,
      title: denom ? `Katılım %${rate} · İzinliler hariç` : 'Tüm kayıtlar izinli',
      lines: [`${present} var · ${absent.length} yok · ${excused.length} izinli`, 'Her ders ayrı sayıldı.']
    };
  }

  if (command.action === 'streak') {
    const streaks = findStreaks(sessions);
    if (!streaks.length) return { scope, title: 'Art arda 3+ devamsızlık yok', lines: [] };
    return {
      scope,
      title: `Art arda devamsızlık · ${streaks.length} öğrenci`,
      lines: streaks.map(({ name, streak }) => `${name} — art arda ${streak} ders`)
    };
  }

  const counts = new Map<string, { name: string; count: number }>();
  for (const entry of command.action === 'excused' ? excused : absent) {
    const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
    const count = (counts.get(entry.studentId)?.count || 0) + 1;
    counts.set(entry.studentId, { name, count });
  }
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  if (!ranked.length) {
    return {
      scope,
      title: command.action === 'excused' ? 'İzinli öğrenci yok' : 'Devamsız öğrenci yok',
      lines: []
    };
  }
  const selected =
    command.action === 'mostAbsent' ? ranked.filter(({ count }) => count === ranked[0]?.count) : ranked;
  const label =
    command.action === 'excused'
      ? 'İzinliler'
      : command.action === 'mostAbsent'
        ? 'En çok gelmeyenler'
        : 'Gelmeyenler';
  return {
    scope,
    title: `${label} · ${selected.length} öğrenci`,
    lines: selected.map(({ name, count }) => `${name} — ${count} ders`)
  };
}
