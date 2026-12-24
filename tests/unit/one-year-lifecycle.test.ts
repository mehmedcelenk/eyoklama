import { describe, expect, it } from 'vitest';
import type { AttendanceRecord, NotebookGroup } from '../../src/data/models/types';
import {
  executeAskCommand,
  maskQuestionForAi,
  parseAskCommand
} from '../../src/features/ask/query-engine';

const groups: NotebookGroup[] = [
  {
    yoklamaId: 'g-1a',
    sheetId: 1,
    name: 'Sınıf 1',
    students: [
      { studentNo: '1001', fullName: 'Şeyma Güneş', status: 'aktif' },
      { studentNo: '1002', fullName: 'Ömer Üçışık', status: 'aktif' },
      { studentNo: '1003', fullName: 'Tuğçe Dağlı', status: 'pasif' }
    ]
  },
  {
    yoklamaId: 'g-2a',
    sheetId: 2,
    name: 'Sınıf 2',
    students: [
      { studentNo: '1003', fullName: 'Tuğçe Dağlı', status: 'aktif' },
      { studentNo: '2001', fullName: 'Çınar Şahin', status: 'aktif' }
    ]
  }
];

function makeSession(id: string, iso: string, listId: string, listName: string, statuses: [string, string, 'present' | 'absent' | 'excused'][]): AttendanceRecord {
  return {
    id,
    listId,
    listName,
    takenAt: iso,
    takenByName: 'Test Hoca',
    entries: statuses.map(([studentId, firstName, status]) => ({
      studentId,
      firstName,
      lastName: '',
      status
    }))
  };
}

// 12-month academic year records: Sep 2026 -> Aug 2027
const yearRecords: AttendanceRecord[] = [
  makeSession('r-sep', '2026-09-14T09:00:00+03:00', 'g-1a', 'Sınıf 1', [['1001', 'Şeyma Güneş', 'present'], ['1002', 'Ömer Üçışık', 'present'], ['1003', 'Tuğçe Dağlı', 'absent']]),
  makeSession('r-oct', '2026-10-12T09:00:00+03:00', 'g-1a', 'Sınıf 1', [['1001', 'Şeyma Güneş', 'absent'], ['1002', 'Ömer Üçışık', 'present'], ['1003', 'Tuğçe Dağlı', 'absent']]),
  makeSession('r-nov', '2026-11-16T09:00:00+03:00', 'g-1a', 'Sınıf 1', [['1001', 'Şeyma Güneş', 'excused'], ['1002', 'Ömer Üçışık', 'present']]),
  makeSession('r-dec', '2026-12-21T09:00:00+03:00', 'g-1a', 'Sınıf 1', [['1001', 'Şeyma Güneş', 'absent'], ['1002', 'Ömer Üçışık', 'present']]),
  makeSession('r-jan', '2027-01-11T09:00:00+03:00', 'g-2a', 'Sınıf 2', [['1003', 'Tuğçe Dağlı', 'present'], ['2001', 'Çınar Şahin', 'absent']]),
  makeSession('r-mar', '2027-03-15T09:00:00+03:00', 'g-2a', 'Sınıf 2', [['1003', 'Tuğçe Dağlı', 'present'], ['2001', 'Çınar Şahin', 'absent']]),
  makeSession('r-jun', '2027-06-07T09:00:00+03:00', 'g-2a', 'Sınıf 2', [['1003', 'Tuğçe Dağlı', 'present'], ['2001', 'Çınar Şahin', 'absent']])
];

describe('12-month academic year lifecycle (Sep 2026 -> Aug 2027)', () => {
  it('handles explicit months, year-boundary lastMonth, allTime, and pasif history preservation', () => {
    // October explicit month includes transferred (now pasif) student's historical absence
    const oct = executeAskCommand(parseAskCommand({ action: 'absent', month: '2026-10' })!, yearRecords, groups, '2027-01-15');
    expect(oct?.scope).toContain('2026-10-01 – 2026-10-31');
    expect(oct?.lines.some((l) => l.includes('Tuğçe Dağlı'))).toBe(true);

    // January -> lastMonth crosses year boundary cleanly to December 2026
    const decViaLastMonth = executeAskCommand(parseAskCommand({ action: 'absent', period: 'lastMonth' })!, yearRecords, groups, '2027-01-15');
    expect(decViaLastMonth?.scope).toContain('2026-12-01 – 2026-12-31');
    expect(decViaLastMonth?.lines[0]).toContain('Şeyma Güneş');

    // June -> allTime perfect attendance finds Ömer Üçışık (never absent all year)
    const perfect = executeAskCommand(parseAskCommand({ action: 'perfectAttendance', period: 'allTime' })!, yearRecords, groups, '2027-06-15');
    expect(perfect?.scope).toContain('Tüm dönem');
    expect(perfect?.lines.some((l) => l.includes('Ömer Üçışık'))).toBe(true);
    expect(perfect?.lines.some((l) => l.includes('Çınar Şahin'))).toBe(false);

    // Streak across 3 consecutive absences for Çınar Şahin in Sınıf 2
    const streak = executeAskCommand(parseAskCommand({ action: 'streak', period: 'allTime', group: 'Sınıf 2' })!, yearRecords, groups, '2027-06-15');
    expect(streak?.lines[0]).toContain('Çınar Şahin — art arda 3 ders');

    // Holiday week (Feb) with no records returns clean empty message
    const holiday = executeAskCommand(parseAskCommand({ action: 'summary', month: '2027-02' })!, yearRecords, groups, '2027-02-15');
    expect(holiday?.title).toBe('Kayıt yok');
  });

  it('excludes pasif students from new attendance drafts while supporting unique first-name masking & exports', () => {
    const masked = maskQuestionForAi("Sınıf 1 matematik herkes var, Şeyma yok", groups);
    expect(masked.safe).toBe(true);
    expect(masked.text).toContain('OGRENCI_1');

    const draft = executeAskCommand(
      parseAskCommand({
        action: 'prepareAttendance',
        group: 'Sınıf 1',
        defaultStatus: '+',
        absentTokens: ['OGRENCI_1'],
        courseName: 'Matematik',
        date: '2027-03-15',
        time: '10:00'
      })!,
      yearRecords,
      groups,
      '2027-03-15',
      masked.studentMap
    );
    expect(draft?.card?.type).toBe('attendance-draft');
    if (draft?.card?.type === 'attendance-draft') {
      // Only 2 aktif students (1001, 1002); pasif student 1003 excluded
      expect(Object.keys(draft.card.marks)).toEqual(['1001', '1002']);
      expect(draft.card.counts).toEqual({ present: 1, absent: 1, excused: 0 });
    }

    // All-time PDF export & parent notify trigger cards
    const exp = executeAskCommand(parseAskCommand({ action: 'prepareExport', exportFormat: 'pdf', period: 'allTime' })!, yearRecords, groups, '2027-06-15');
    expect(exp?.card?.type).toBe('export-trigger');
    if (exp?.card?.type === 'export-trigger') expect(exp.card.recordIds.length).toBe(7);

    const notify = executeAskCommand(parseAskCommand({ action: 'prepareNotify', notifyTarget: 'parent', period: 'allTime' })!, yearRecords, groups, '2027-06-15');
    expect(notify?.card?.type).toBe('notify-trigger');
  });
});
