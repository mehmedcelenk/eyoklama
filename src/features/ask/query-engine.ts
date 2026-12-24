import type { AttendanceRecord, NotebookGroup } from '../../data/models/types';
import { dayKey, todayKey } from '../../shared/date';
import {
  executeDraftCommand,
  type DraftCommandInput
} from './draft-builder';
import {
  computeRate,
  filterSessions,
  findStreaks,
  maskQuestionForAi,
  matchGroup,
  resolveDateRange,
  resolvePreviousRange,
  sanitizeQuestionForAi,
  type AskPeriod,
  type StudentMaskMap
} from './query-helpers';
import { parseAskCommand, type AskAction, type AskCommand, type AskResult } from './query-parser';

export { maskQuestionForAi, parseAskCommand, sanitizeQuestionForAi };
export type { AskAction, AskCommand, AskResult };
export type { AskPeriod, MaskedStudent, StudentMaskMap } from './query-helpers';
export type { AskActionCard, AskExportFormat } from './draft-builder';

function formatPct(value: number): string {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
}

function executeListGroups(groups: NotebookGroup[]): AskResult {
  if (!groups.length) return { scope: '', title: 'Bu defterde kayıtlı sınıf yok.', lines: [] };
  const total = groups.reduce(
    (sum, g) => sum + (g.students || []).filter((s) => s.status !== 'pasif').length,
    0
  );
  return {
    scope: `${groups.length} sınıf · ${total} aktif öğrenci`,
    title: 'Kayıtlı sınıflar',
    lines: groups.map((g) => {
      const active = (g.students || []).filter((s) => s.status !== 'pasif').length;
      return `${g.name} — ${active} öğrenci`;
    })
  };
}

function executePerfectAttendance(sessions: AttendanceRecord[], scope: string): AskResult {
  const stats = new Map<string, { name: string; present: number; absent: number }>();
  for (const session of sessions) {
    for (const entry of session.entries || []) {
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const item = stats.get(entry.studentId) || { name, present: 0, absent: 0 };
      if (entry.status === 'present') item.present += 1;
      if (entry.status === 'absent') item.absent += 1;
      stats.set(entry.studentId, item);
    }
  }
  const perfect = [...stats.values()]
    .filter((item) => item.present > 0 && item.absent === 0)
    .sort((a, b) => b.present - a.present || a.name.localeCompare(b.name, 'tr'));
  if (!perfect.length) return { scope, title: 'Tam katılım gösteren öğrenci yok', lines: [] };
  return {
    scope,
    title: `Tam katılım · ${perfect.length} öğrenci`,
    lines: perfect.slice(0, 20).map(({ name, present }) => `${name} — ${present} ders var`)
  };
}

function executeComparePeriods(
  period: AskPeriod,
  records: AttendanceRecord[],
  today: string,
  matchedGroup?: NotebookGroup,
  lastDays?: number
): AskResult {
  const curRange = resolveDateRange(period, today, { lastDays });
  const prevRange = resolvePreviousRange(period, today, lastDays);
  const cur = computeRate(filterSessions(records, curRange, matchedGroup));
  const prev = computeRate(filterSessions(records, prevRange, matchedGroup));
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  const scope = `${curRange.label} vs ${prevRange.label} · ${groupLabel}`;
  if (cur.rate === null && prev.rate === null) return { scope, title: 'Kıyaslanacak kayıt yok', lines: [] };

  const curText = cur.rate !== null ? `%${formatPct(cur.rate)} (${cur.present} var, ${cur.absent} yok)` : 'Kayıt yok';
  const prevText = prev.rate !== null ? `%${formatPct(prev.rate)} (${prev.present} var, ${prev.absent} yok)` : 'Kayıt yok';
  let title = 'Dönem karşılaştırması';
  if (cur.rate !== null && prev.rate !== null) {
    const diff = cur.rate - prev.rate;
    const sign = diff > 0 ? '+' : '';
    title = Math.abs(diff) < 0.05 ? 'Katılım oranı aynı kaldı' : `Katılım ${sign}${formatPct(diff)} puan değişti`;
  }
  return { scope, title, lines: [`Güncel dönem: ${curText}`, `Önceki dönem: ${prevText}`] };
}

function executeStudentStatus(
  token: string | undefined,
  sessions: AttendanceRecord[],
  scope: string,
  studentMap: StudentMaskMap
): AskResult {
  const student = token ? studentMap[token] : undefined;
  if (!student) {
    return {
      scope: '',
      title: 'Hangi öğrenciye bakalım?',
      lines: ['Öğrencinin tam adını ve dönemi yazabilirsin.']
    };
  }
  let present = 0;
  let absent = 0;
  let excused = 0;
  const notable: string[] = [];
  for (const session of sessions) {
    const entry = (session.entries || []).find((e) => e.studentId === student.studentId);
    if (!entry) continue;
    if (entry.status === 'present') present += 1;
    else if (entry.status === 'absent') {
      absent += 1;
      notable.push(`${dayKey(session.takenAt)} — Yok`);
    } else if (entry.status === 'excused') {
      excused += 1;
      notable.push(`${dayKey(session.takenAt)} — İzinli`);
    }
  }
  const total = present + absent + excused;
  if (!total) return { scope, title: `${student.fullName} için kayıt yok`, lines: [] };
  return {
    scope,
    title: `${student.fullName} · ${present} var · ${absent} yok · ${excused} izinli`,
    lines: notable.slice(0, 12)
  };
}

export function executeAskCommand(
  command: AskCommand,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  today = todayKey(),
  studentMap: StudentMaskMap = {}
): AskResult | undefined {
  if (command.action === 'unsupported') return undefined;
  if (command.action === 'clarify') {
    return { title: command.clarify || 'Nasıl yardımcı olabilirim?', scope: '', lines: [], isChat: true };
  }
  if (command.action === 'listGroups') return executeListGroups(groups);
  if (
    command.action === 'prepareAttendance' ||
    command.action === 'prepareExcused' ||
    command.action === 'prepareExport' ||
    command.action === 'prepareNotify'
  ) {
    return executeDraftCommand(command as DraftCommandInput, records, groups, today, studentMap);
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

  const defaultPeriod: AskPeriod =
    command.action === 'streak'
      ? 'last30Days'
      : command.action === 'comparePeriods' || command.action === 'mostAbsent'
        ? 'thisWeek'
        : 'today';
  const period = command.period || defaultPeriod;
  if (command.action === 'comparePeriods') {
    return executeComparePeriods(period, records, today, matchedGroup, command.lastDays);
  }

  const range = resolveDateRange(period, today, {
    weekday: command.weekday,
    daysAgo: command.daysAgo,
    lastDays: command.lastDays,
    date: command.date,
    month: command.month
  });
  const sessions = filterSessions(records, range, matchedGroup);
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  const scope = `${range.label} · ${groupLabel} · ${sessions.length} ders`;

  if (command.action === 'studentStatus') {
    return executeStudentStatus(command.studentToken, sessions, scope, studentMap);
  }

  const entries = sessions.flatMap((session) => session.entries || []);
  if (!entries.length) return { scope, title: 'Kayıt yok', lines: [] };

  if (command.action === 'summary') {
    const { present, absent, excused, rate } = computeRate(sessions);
    return {
      scope,
      title: rate !== null ? `Katılım %${formatPct(rate)} · İzinliler hariç` : 'Tüm kayıtlar izinli',
      lines: [`${present} var · ${absent} yok · ${excused} izinli`, 'Her ders ayrı sayıldı.']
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
  if (command.action === 'perfectAttendance') return executePerfectAttendance(sessions, scope);

  const absent = entries.filter((e) => e.status === 'absent');
  const excused = entries.filter((e) => e.status === 'excused');
  const counts = new Map<string, { name: string; count: number }>();
  for (const entry of command.action === 'excused' ? excused : absent) {
    const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
    const count = (counts.get(entry.studentId)?.count || 0) + 1;
    counts.set(entry.studentId, { name, count });
  }
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  if (!ranked.length) {
    return { scope, title: command.action === 'excused' ? 'İzinli öğrenci yok' : 'Devamsız öğrenci yok', lines: [] };
  }
  const selected = command.action === 'mostAbsent' ? ranked.filter(({ count }) => count === ranked[0]?.count) : ranked;
  const label = command.action === 'excused' ? 'İzinliler' : command.action === 'mostAbsent' ? 'En çok gelmeyenler' : 'Gelmeyenler';
  return {
    scope,
    title: `${label} · ${selected.length} öğrenci`,
    lines: selected.map(({ name, count }) => `${name} — ${count} ders`)
  };
}
