import type { AttendanceRecord, NotebookGroup } from '../../data/models/types';
import { dayKey, todayKey } from '../../shared/date';
import { executeDraftCommand, type DraftCommandInput } from './draft-builder';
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

function formatPercent(value: number): string {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
}

function getDefaultPeriod(action: AskAction): AskPeriod {
  if (action === 'streak') return 'last30Days';
  if (action === 'comparePeriods' || action === 'mostAbsent') return 'thisWeek';
  return 'today';
}

function isDraftAction(action: AskAction): action is DraftCommandInput['action'] {
  return (
    action === 'prepareAttendance' ||
    action === 'prepareExcused' ||
    action === 'prepareExport' ||
    action === 'prepareNotify'
  );
}

function buildGroupListResult(groups: NotebookGroup[]): AskResult {
  if (!groups.length) return { scope: '', title: 'Bu defterde kayıtlı sınıf yok.', lines: [] };
  const totalActive = groups.reduce(
    (sum, group) => sum + (group.students || []).filter((student) => student.status !== 'pasif').length,
    0
  );
  const lines = groups.map((group) => {
    const activeCount = (group.students || []).filter((student) => student.status !== 'pasif').length;
    return `${group.name} — ${activeCount} öğrenci`;
  });
  return { scope: `${groups.length} sınıf · ${totalActive} aktif öğrenci`, title: 'Kayıtlı sınıflar', lines };
}

function buildPerfectAttendanceResult(sessions: AttendanceRecord[], scope: string): AskResult {
  const statsByStudent = new Map<string, { name: string; present: number; absent: number }>();
  for (const session of sessions) {
    for (const entry of session.entries || []) {
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const stats = statsByStudent.get(entry.studentId) || { name, present: 0, absent: 0 };
      if (entry.status === 'present') stats.present += 1;
      if (entry.status === 'absent') stats.absent += 1;
      statsByStudent.set(entry.studentId, stats);
    }
  }
  const perfectStudents = [...statsByStudent.values()]
    .filter((item) => item.present > 0 && item.absent === 0)
    .sort((a, b) => b.present - a.present || a.name.localeCompare(b.name, 'tr'));

  if (!perfectStudents.length) return { scope, title: 'Tam katılım gösteren öğrenci yok', lines: [] };
  return {
    scope,
    title: `Tam katılım · ${perfectStudents.length} öğrenci`,
    lines: perfectStudents.slice(0, 20).map(({ name, present }) => `${name} — ${present} ders var`)
  };
}

function buildComparePeriodsResult(
  period: AskPeriod,
  records: AttendanceRecord[],
  today: string,
  matchedGroup?: NotebookGroup,
  lastDays?: number
): AskResult {
  const currentRange = resolveDateRange(period, today, { lastDays });
  const previousRange = resolvePreviousRange(period, today, lastDays);
  const current = computeRate(filterSessions(records, currentRange, matchedGroup));
  const previous = computeRate(filterSessions(records, previousRange, matchedGroup));
  const groupLabel = matchedGroup ? matchedGroup.name : 'Tüm sınıflar';
  const scope = `${currentRange.label} vs ${previousRange.label} · ${groupLabel}`;

  if (current.rate === null && previous.rate === null) {
    return { scope, title: 'Kıyaslanacak kayıt yok', lines: [] };
  }

  const formatSummary = (stats: typeof current) =>
    stats.rate !== null ? `%${formatPercent(stats.rate)} (${stats.present} var, ${stats.absent} yok)` : 'Kayıt yok';

  let title = 'Dönem karşılaştırması';
  if (current.rate !== null && previous.rate !== null) {
    const diff = current.rate - previous.rate;
    const sign = diff > 0 ? '+' : '';
    title = Math.abs(diff) < 0.05 ? 'Katılım oranı aynı kaldı' : `Katılım ${sign}${formatPercent(diff)} puan değişti`;
  }
  return { scope, title, lines: [`Güncel dönem: ${formatSummary(current)}`, `Önceki dönem: ${formatSummary(previous)}`] };
}

function buildStudentStatusResult(
  token: string | undefined,
  sessions: AttendanceRecord[],
  scope: string,
  studentMap: StudentMaskMap
): AskResult {
  const student = token ? studentMap[token] : undefined;
  if (!student) {
    return { scope: '', title: 'Hangi öğrenciye bakalım?', lines: ['Öğrencinin tam adını ve dönemi yazabilirsin.'] };
  }

  let present = 0;
  let absent = 0;
  let excused = 0;
  const notableLines: string[] = [];

  for (const session of sessions) {
    const entry = (session.entries || []).find((item) => item.studentId === student.studentId);
    if (!entry) continue;
    if (entry.status === 'present') {
      present += 1;
    } else if (entry.status === 'absent') {
      absent += 1;
      notableLines.push(`${dayKey(session.takenAt)} — Yok`);
    } else if (entry.status === 'excused') {
      excused += 1;
      notableLines.push(`${dayKey(session.takenAt)} — İzinli`);
    }
  }

  if (present + absent + excused === 0) {
    return { scope, title: `${student.fullName} için kayıt yok`, lines: [] };
  }
  return {
    scope,
    title: `${student.fullName} · ${present} var · ${absent} yok · ${excused} izinli`,
    lines: notableLines.slice(0, 12)
  };
}

function buildRankedListResult(
  sessions: AttendanceRecord[],
  action: 'absent' | 'excused' | 'mostAbsent',
  scope: string
): AskResult {
  const targetStatus = action === 'excused' ? 'excused' : 'absent';
  const countByStudent = new Map<string, { name: string; count: number }>();

  for (const session of sessions) {
    for (const entry of session.entries || []) {
      if (entry.status !== targetStatus) continue;
      const name = [entry.firstName, entry.lastName].filter(Boolean).join(' ');
      const count = (countByStudent.get(entry.studentId)?.count || 0) + 1;
      countByStudent.set(entry.studentId, { name, count });
    }
  }

  const ranked = [...countByStudent.values()].sort((a, b) => b.count - a.count);
  if (!ranked.length) {
    return { scope, title: action === 'excused' ? 'İzinli öğrenci yok' : 'Devamsız öğrenci yok', lines: [] };
  }

  const topCount = ranked[0]!.count;
  const selected = action === 'mostAbsent' ? ranked.filter((item) => item.count === topCount) : ranked;
  const label = action === 'excused' ? 'İzinliler' : action === 'mostAbsent' ? 'En çok gelmeyenler' : 'Gelmeyenler';
  return {
    scope,
    title: `${label} · ${selected.length} öğrenci`,
    lines: selected.map(({ name, count }) => `${name} — ${count} ders`)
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
  if (command.action === 'listGroups') return buildGroupListResult(groups);
  if (isDraftAction(command.action)) {
    return executeDraftCommand(command as DraftCommandInput, records, groups, today, studentMap);
  }

  let matchedGroup: NotebookGroup | undefined;
  if (command.group) {
    matchedGroup = matchGroup(command.group, groups);
    if (!matchedGroup) {
      const names = groups.map((group) => group.name).slice(0, 6).join(', ');
      return {
        title: `“${command.group}” adlı sınıf bulunamadı.`,
        scope: names ? `Mevcut sınıflar: ${names}` : 'Bu defterde kayıtlı sınıf yok.',
        lines: []
      };
    }
  }

  const period = command.period || getDefaultPeriod(command.action);
  if (command.action === 'comparePeriods') {
    return buildComparePeriodsResult(period, records, today, matchedGroup, command.lastDays);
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
    return buildStudentStatusResult(command.studentToken, sessions, scope, studentMap);
  }

  const hasEntries = sessions.some((session) => (session.entries || []).length > 0);
  if (!hasEntries) return { scope, title: 'Kayıt yok', lines: [] };

  if (command.action === 'summary') {
    const { present, absent, excused, rate } = computeRate(sessions);
    return {
      scope,
      title: rate !== null ? `Katılım %${formatPercent(rate)} · İzinliler hariç` : 'Tüm kayıtlar izinli',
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
  if (command.action === 'perfectAttendance') return buildPerfectAttendanceResult(sessions, scope);

  return buildRankedListResult(sessions, command.action, scope);
}
