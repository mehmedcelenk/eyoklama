import { describe, expect, it } from 'vitest';
import { makeDemoBook } from '../../src/app/demo-book';
import {
  executeAskCommand,
  maskQuestionForAi,
  parseAskCommand,
  sanitizeQuestionForAi
} from '../../src/features/ask/query-engine';

const demo = makeDemoBook(new Date(2027, 0, 5, 12));
const records = demo.history.records;
const groups = demo.classes.groups;

describe('Stage 1 AI query engine & PII guard', () => {
  it('validates strict command schema and rejects unknown actions or invalid fields', () => {
    expect(parseAskCommand({ action: 'summary', period: 'today' })).toEqual({
      action: 'summary',
      period: 'today'
    });
    expect(parseAskCommand({ action: 'mostAbsent', period: 'lastWeek', group: '2-A' })).toEqual({
      action: 'mostAbsent',
      period: 'lastWeek',
      group: '2-A'
    });
    expect(parseAskCommand({ action: 'absent', period: 'last3Weekdays', weekday: 1 })).toEqual({
      action: 'absent',
      period: 'last3Weekdays',
      weekday: 1
    });
    expect(parseAskCommand({ action: 'deleteAll', period: 'today' })).toBeNull();
    expect(parseAskCommand({ action: 'summary', period: 'nextYear' })).toBeNull();
    expect(parseAskCommand({ action: 'absent', weekday: 9 })).toBeNull();
    expect(parseAskCommand('summary')).toBeNull();
  });

  it('blocks student PII and phone numbers before sending to external AI', () => {
    expect(sanitizeQuestionForAi('2-A sınıfında geçen hafta katılım oranı kaç?', groups).safe).toBe(true);
    expect(sanitizeQuestionForAi('0532 111 22 33 numarasını ara', groups).safe).toBe(false);
    const firstStudent = groups[0]!.students[0]!;
    expect(sanitizeQuestionForAi(`${firstStudent.fullName} bugün geldi mi?`, groups).safe).toBe(false);
    expect(sanitizeQuestionForAi(`${firstStudent.studentNo} numaralı öğrenci nerede?`, groups).safe).toBe(false);
  });

  it('executes summary, group-filtered absences, streaks, and last3Weekdays deterministically', () => {
    const summary = executeAskCommand({ action: 'summary', period: 'last7Days' }, records, groups, '2027-01-05');
    expect(summary?.title).toContain('Katılım %');
    expect(summary?.scope).toContain('Tüm sınıflar');

    const groupAbsent = executeAskCommand(
      { action: 'absent', period: 'thisWeek', group: '2-A' },
      records,
      groups,
      '2027-01-05'
    );
    expect(groupAbsent?.scope).toContain('2-A');
    expect(groupAbsent?.title).toContain('Gelmeyenler');

    const missingGroup = executeAskCommand(
      { action: 'summary', period: 'today', group: '99-Z' },
      records,
      groups,
      '2027-01-05'
    );
    expect(missingGroup?.title).toContain('bulunamadı');

    const mondays = executeAskCommand(
      { action: 'absent', period: 'last3Weekdays', weekday: 1 },
      records,
      groups,
      '2027-01-05'
    );
    expect(mondays?.scope).toContain('Son 3 Pazartesi');

    const streak = executeAskCommand({ action: 'streak', period: 'last30Days' }, records, groups, '2027-01-05');
    expect(streak?.title).toContain('Art arda devamsızlık');

    const clarify = executeAskCommand(
      { action: 'clarify', clarify: 'Hangi dönem için bakalım?' },
      records,
      groups,
      '2027-01-05'
    );
    expect(clarify?.title).toBe('Hangi dönem için bakalım?');
    expect(executeAskCommand({ action: 'unsupported' }, records, groups, '2027-01-05')).toBeUndefined();
  });

  it('masks student names/numbers for Zero-PII queries and executes new built-in functions', () => {
    const s1 = groups[0]!.students[0]!;
    const s2 = groups[0]!.students[1]!;
    const masked1 = maskQuestionForAi(`${s1.fullName} son 7 gün nasıl?`, groups);
    expect(masked1.safe).toBe(true);
    expect(masked1.text).toBe('OGRENCI_1 son 7 gün nasıl?');
    expect(masked1.text).not.toContain(s1.fullName);

    // Reuses OGRENCI_1 and assigns OGRENCI_2 for a second student in the same session
    const masked2 = maskQuestionForAi(`${s2.fullName} bugün geldi mi?`, groups, masked1.studentMap);
    expect(masked2.text).toBe('OGRENCI_2 bugün geldi mi?');
    expect(maskQuestionForAi('0532 111 22 33 ara', groups).safe).toBe(false);

    const studentRes = executeAskCommand(
      { action: 'studentStatus', studentToken: 'OGRENCI_1', period: 'last30Days' },
      records,
      groups,
      '2027-01-05',
      masked1.studentMap
    );
    expect(studentRes?.title).toContain(s1.fullName);

    const groupsRes = executeAskCommand({ action: 'listGroups' }, records, groups, '2027-01-05');
    expect(groupsRes?.title).toBe('Kayıtlı sınıflar');
    expect(groupsRes?.lines.length).toBe(groups.length);

    const perfectRes = executeAskCommand(
      { action: 'perfectAttendance', period: 'last7Days' },
      records,
      groups,
      '2027-01-05'
    );
    expect(perfectRes?.title).toContain('Tam katılım');

    const compareRes = executeAskCommand(
      { action: 'comparePeriods', period: 'thisWeek' },
      records,
      groups,
      '2027-01-05'
    );
    expect(compareRes?.scope).toContain('vs');
    expect(compareRes?.lines.length).toBe(2);

    expect(parseAskCommand({ action: 'studentStatus', studentToken: 'OGRENCI_1', period: 'thisWeek' })).toEqual({
      action: 'studentStatus',
      studentToken: 'OGRENCI_1',
      period: 'thisWeek'
    });
    expect(parseAskCommand({ action: 'studentStatus', studentToken: 'INVALID' })).toBeNull();

    expect(parseAskCommand({ action: 'absent', daysAgo: 2 })).toEqual({ action: 'absent', daysAgo: 2 });
    expect(parseAskCommand({ action: 'summary', lastDays: 10 })).toEqual({ action: 'summary', lastDays: 10 });
    expect(parseAskCommand({ action: 'absent', date: '2027-01-03' })).toEqual({ action: 'absent', date: '2027-01-03' });
    expect(parseAskCommand({ action: 'absent', date: '03.01.2027' })).toBeNull();

    const twoDaysAgo = executeAskCommand({ action: 'absent', daysAgo: 2 }, records, groups, '2027-01-05');
    expect(twoDaysAgo?.scope).toContain('2027-01-03');
    const last10 = executeAskCommand({ action: 'summary', lastDays: 10 }, records, groups, '2027-01-05');
    expect(last10?.scope).toContain('2026-12-27 – 2027-01-05');
    const exactDate = executeAskCommand({ action: 'absent', date: '2027-01-04' }, records, groups, '2027-01-05');
    expect(exactDate?.scope).toContain('2027-01-04');
    const last3WithDays = executeAskCommand(
      { action: 'absent', period: 'last3Weekdays', lastDays: 21, weekday: 1 },
      records,
      groups,
      '2027-01-05'
    );
    expect(last3WithDays?.scope).toContain('Son 3 Pazartesi');
    const weekdayOnly = executeAskCommand(
      { action: 'absent', lastDays: 21, weekday: 5 },
      records,
      groups,
      '2027-01-05'
    );
    expect(weekdayOnly?.scope).toContain('Son 3 Cuma');
    const streakDefault = executeAskCommand({ action: 'streak' }, records, groups, '2027-01-05');
    expect(streakDefault?.scope).toContain('2026-12-07 – 2027-01-05');

    const thisWeekMonday = executeAskCommand(
      { action: 'absent', period: 'thisWeek', weekday: 1 },
      records,
      groups,
      '2027-01-05'
    );
    expect(thisWeekMonday?.scope).toContain('Pazartesi (Bu hafta)');

    const compareLast7 = executeAskCommand(
      { action: 'comparePeriods', lastDays: 7 },
      records,
      groups,
      '2027-01-05'
    );
    expect(compareLast7?.scope).toContain('2026-12-30 – 2027-01-05 vs 2026-12-23 – 2026-12-29');

    const suffixed = maskQuestionForAi(`${s1.fullName}'in bu hafta devamsızlığı var mı?`, groups);
    expect(suffixed.safe).toBe(true);
    expect(suffixed.text).toBe('OGRENCI_1 bu hafta devamsızlığı var mı?');
  });

  it('masks unique first names for Zero-PII queries and leaves ambiguous first names unmasked', () => {
    const customGroups = [
      {
        yoklamaId: 'g1',
        name: '1-A',
        sheetId: 1,
        students: [
          { studentNo: '101', fullName: 'Şeyma Kaya', status: 'aktif' as const },
          { studentNo: '102', fullName: 'Ahmet Yılmaz', status: 'aktif' as const }
        ]
      },
      {
        yoklamaId: 'g2',
        name: '2-A',
        sheetId: 2,
        students: [{ studentNo: '201', fullName: 'Ahmet Demir', status: 'aktif' as const }]
      }
    ];

    const unique = maskQuestionForAi('Şeyma bugün izinli', customGroups);
    expect(unique.safe).toBe(true);
    expect(unique.text).toBe('OGRENCI_1 bugün izinli');
    expect(unique.studentMap.OGRENCI_1?.studentId).toBe('101');

    const uniqueSuffixed = maskQuestionForAi("Şeyma'nın bu hafta devamsızlığı var mı?", customGroups, unique.studentMap);
    expect(uniqueSuffixed.text).toBe('OGRENCI_1 bu hafta devamsızlığı var mı?');

    const ambiguous = maskQuestionForAi('Ahmet bugün izinli', customGroups);
    expect(ambiguous.safe).toBe(true);
    expect(ambiguous.text).toBe('Ahmet bugün izinli');
    expect(Object.keys(ambiguous.studentMap)).toHaveLength(0);
  });

  it('supports lastMonth across year boundary, allTime, and explicit YYYY-MM month queries', () => {
    expect(parseAskCommand({ action: 'summary', period: 'lastMonth' })).toEqual({
      action: 'summary',
      period: 'lastMonth'
    });
    expect(parseAskCommand({ action: 'summary', period: 'allTime' })).toEqual({
      action: 'summary',
      period: 'allTime'
    });
    expect(parseAskCommand({ action: 'summary', month: '2026-11' })).toEqual({
      action: 'summary',
      month: '2026-11'
    });
    expect(parseAskCommand({ action: 'summary', month: '2026-13' })).toBeNull();
    expect(parseAskCommand({ action: 'summary', month: '2026-00' })).toBeNull();

    const lastMonth = executeAskCommand(
      { action: 'summary', period: 'lastMonth' },
      records,
      groups,
      '2027-01-05'
    );
    expect(lastMonth?.scope).toContain('2026-12-01 – 2026-12-31');

    const allTime = executeAskCommand(
      { action: 'summary', period: 'allTime' },
      records,
      groups,
      '2027-01-05'
    );
    expect(allTime?.scope).toContain('Tüm dönem');

    const novMonth = executeAskCommand(
      { action: 'summary', month: '2026-11' },
      records,
      groups,
      '2027-01-05'
    );
    expect(novMonth?.scope).toContain('2026-11-01 – 2026-11-30');
  });
});
