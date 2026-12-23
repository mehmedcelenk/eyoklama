import { describe, expect, it } from 'vitest';
import { makeDemoBook } from '../../src/app/demo-book';
import {
  executeAskCommand,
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
});
