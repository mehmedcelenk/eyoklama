import { describe, it, expect } from 'vitest';
import type { AttendanceRecord } from '../../src/data/models/types';
import { buildWeeklyAdminReport } from '../../src/features/history/admin-weekly-report';

function makeRec(
  id: string,
  listName: string,
  takenAt: string,
  entries: AttendanceRecord['entries']
): AttendanceRecord {
  return {
    id,
    listId: listName,
    listName,
    takenAt,
    takenByName: 'Hoca',
    entries
  };
}

describe('buildWeeklyAdminReport', () => {
  it('summarizes attendance rate, peak day/group, absents, and excused with dates', () => {
    // 2026-12-14 is Monday; test with Friday 2026-12-18
    const now = new Date('2026-12-18T15:00:00Z');
    const records: AttendanceRecord[] = [
      makeRec('1', 'E12', '2026-12-14T09:00:00Z', [
        { studentId: '1', firstName: 'Ahmet', lastName: 'Yılmaz', status: 'absent' },
        { studentId: '2', firstName: 'Mehmet', lastName: 'Demir', status: 'excused' },
        { studentId: '3', firstName: 'Ali', lastName: 'Kaya', status: 'present' }
      ]),
      makeRec('2', 'E12', '2026-12-16T09:00:00Z', [
        { studentId: '1', firstName: 'Ahmet', lastName: 'Yılmaz', status: 'absent' },
        { studentId: '2', firstName: 'Mehmet', lastName: 'Demir', status: 'present' },
        { studentId: '3', firstName: 'Ali', lastName: 'Kaya', status: 'present' }
      ]),
      // Previous week record (should be excluded)
      makeRec('old', 'E12', '2026-12-07T09:00:00Z', [
        { studentId: '9', firstName: 'Eski', lastName: 'Kayıt', status: 'absent' }
      ])
    ];

    const report = buildWeeklyAdminReport(records, now);
    expect(report).toContain('Haftalık Yoklama Özeti (14.12 – 18.12.2026)');
    expect(report).toContain('Alınan Yoklama: 2 ders');
    expect(report).toContain('Genel Katılım: %50');
    expect(report).toContain('Ahmet Yılmaz (E12) — 2 ders gelmedi');
    expect(report).toContain('Mehmet Demir (E12) — 14.12');
    expect(report).not.toContain('Eski Kayıt');
  });

  it('handles empty week cleanly', () => {
    const report = buildWeeklyAdminReport([], new Date('2026-12-18T15:00:00Z'));
    expect(report).toContain('henüz kayıtlı yoklama bulunmuyor');
  });
});
