import { describe, expect, it } from 'vitest';
import { makeDemoBook } from '../../src/app/demo-book';
import {
  executeAskCommand,
  maskQuestionForAi,
  parseAskCommand
} from '../../src/features/ask/query-engine';

const demo = makeDemoBook(new Date(2027, 0, 5, 12));
const records = demo.history.records;
const groups = demo.classes.groups;

describe('AI write & trigger draft builders', () => {
  it('prepares attendance draft with all-present and masked exceptions', () => {
    const group = groups[0]!;
    const s1 = group.students[0]!;
    const s2 = group.students[1]!;
    const masked = maskQuestionForAi(`${group.name} matematik herkes var, ${s1.fullName} yok, ${s2.fullName} izinli`, groups);
    expect(masked.safe).toBe(true);

    const parsed = parseAskCommand({
      action: 'prepareAttendance',
      group: group.name,
      defaultStatus: '+',
      absentTokens: ['OGRENCI_1'],
      excusedTokens: ['OGRENCI_2'],
      courseName: 'Matematik',
      date: '2027-01-05',
      time: '10:30'
    });
    expect(parsed?.action).toBe('prepareAttendance');

    const res = executeAskCommand(parsed!, records, groups, '2027-01-05', masked.studentMap);
    expect(res?.title).toBe('Yoklama taslağı hazır');
    expect(res?.scope).toContain(group.name);
    expect(res?.scope).toContain('Matematik');
    expect(res?.card?.type).toBe('attendance-draft');
    if (res?.card?.type === 'attendance-draft') {
      expect(res.card.marks[s1.studentNo]).toBe('-');
      expect(res.card.marks[s2.studentNo]).toBe('i');
      expect(res.card.counts.absent).toBe(1);
      expect(res.card.counts.excused).toBe(1);
      expect(res.card.counts.present).toBe(group.students.filter((s) => s.status !== 'pasif').length - 2);
      expect(res.card.status).toBe('pending');
    }

    // Missing group returns group-choice card for bottom dock
    const missing = executeAskCommand({ action: 'prepareAttendance', defaultStatus: '+' }, records, groups, '2027-01-05');
    expect(missing?.title).toContain('Hangi sınıf');
    expect(missing?.card?.type).toBe('group-choice');

    // Literal "null" courseName from LLM is stripped cleanly
    const nullCourse = parseAskCommand({
      action: 'prepareAttendance',
      group: group.name,
      defaultStatus: '+',
      courseName: 'null'
    });
    expect(nullCourse?.courseName).toBeUndefined();
  });

  it('prepares excused leave draft for tomorrow and minute-based leave', () => {
    const s1 = groups[0]!.students[0]!;
    const masked = maskQuestionForAi(`${s1.fullName} yarın izinli`, groups);

    const parsed = parseAskCommand({
      action: 'prepareExcused',
      studentTokens: ['OGRENCI_1'],
      daysAhead: 1
    });
    const res = executeAskCommand(parsed!, records, groups, '2027-01-05', masked.studentMap);
    expect(res?.title).toBe('İzin kaydı taslağı hazır');
    expect(res?.card?.type).toBe('excused-draft');
    if (res?.card?.type === 'excused-draft') {
      expect(res.card.dates).toEqual(['2027-01-06']);
      expect(res.card.minutes).toBe(0);
      expect(res.card.students[0]?.studentNo).toBe(s1.studentNo);
    }

    const timed = executeAskCommand(
      { action: 'prepareExcused', studentTokens: ['OGRENCI_1'], minutes: 30 },
      records,
      groups,
      '2027-01-05',
      masked.studentMap
    );
    expect(timed?.scope).toContain('30 dakika');
  });

  it('prepares export and WhatsApp notification trigger cards', () => {
    const exp = executeAskCommand(
      { action: 'prepareExport', exportFormat: 'day-pdf', period: 'today' },
      records,
      groups,
      '2027-01-05'
    );
    expect(exp?.card?.type).toBe('export-trigger');
    if (exp?.card?.type === 'export-trigger') {
      expect(exp.card.format).toBe('day-pdf');
      expect(exp.card.recordIds.length).toBeGreaterThan(0);
    }

    const blank = executeAskCommand(
      { action: 'prepareExport', exportFormat: 'blank-pdf', group: groups[0]!.name },
      records,
      groups,
      '2027-01-05'
    );
    expect(blank?.card?.type).toBe('export-trigger');

    const parentNotify = executeAskCommand(
      { action: 'prepareNotify', notifyTarget: 'parent', period: 'today' },
      records,
      groups,
      '2027-01-05'
    );
    expect(parentNotify?.card?.type).toBe('notify-trigger');
    if (parentNotify?.card?.type === 'notify-trigger') {
      expect(parentNotify.card.target).toBe('parent');
      expect(parentNotify.card.students.length).toBeGreaterThan(0);
    }

    const managerNotify = executeAskCommand(
      { action: 'prepareNotify', notifyTarget: 'manager', period: 'today' },
      records,
      groups,
      '2027-01-05'
    );
    expect(managerNotify?.card?.type).toBe('notify-trigger');
    if (managerNotify?.card?.type === 'notify-trigger') {
      expect(managerNotify.card.target).toBe('manager');
    }
  });
});
