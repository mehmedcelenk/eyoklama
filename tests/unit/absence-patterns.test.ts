import { describe, it, expect } from 'vitest';
import type { AttendanceRecord } from '../../src/data/models/types';
import { analyzeStudentAbsences } from '../../src/features/history/absence-patterns';

function makeRecord(
  id: string,
  isoDate: string,
  status: 'present' | 'absent' | 'excused'
): AttendanceRecord {
  return {
    id,
    listId: 'g1',
    listName: 'E12',
    takenAt: isoDate,
    takenByName: 'Hoca',
    entries: [
      {
        studentId: 's1',
        firstName: 'Ahmet',
        lastName: 'Yılmaz',
        status
      }
    ]
  };
}

describe('analyzeStudentAbsences', () => {
  it('detects consecutive absence streak of 3 or more', () => {
    const records = [
      makeRecord('1', '2026-12-01T09:00:00Z', 'present'),
      makeRecord('2', '2026-12-02T09:00:00Z', 'absent'),
      makeRecord('3', '2026-12-03T09:00:00Z', 'absent'),
      makeRecord('4', '2026-12-04T09:00:00Z', 'absent')
    ];
    const [summary] = analyzeStudentAbsences(records);
    expect(summary?.patterns.some((p) => p.type === 'streak' && p.label === 'Son 3 derstir üst üste gelmiyor')).toBe(
      true
    );
  });

  it('breaks streak when the latest session is excused or present', () => {
    const records = [
      makeRecord('1', '2026-12-01T09:00:00Z', 'absent'),
      makeRecord('2', '2026-12-02T09:00:00Z', 'absent'),
      makeRecord('3', '2026-12-03T09:00:00Z', 'absent'),
      makeRecord('4', '2026-12-04T09:00:00Z', 'excused')
    ];
    const [summary] = analyzeStudentAbsences(records);
    expect(summary?.patterns.some((p) => p.type === 'streak')).toBe(false);
  });

  it('detects weekday habit when missed >= 3 times and >= 75%', () => {
    // 2026-12-07, 14, 21 are Mondays
    const records = [
      makeRecord('1', '2026-12-07T09:00:00Z', 'absent'),
      makeRecord('2', '2026-12-08T09:00:00Z', 'present'),
      makeRecord('3', '2026-12-14T09:00:00Z', 'absent'),
      makeRecord('4', '2026-12-15T09:00:00Z', 'present'),
      makeRecord('5', '2026-12-21T09:00:00Z', 'absent')
    ];
    const [summary] = analyzeStudentAbsences(records);
    expect(
      summary?.patterns.some((p) => p.type === 'weekday' && p.label === 'Pazartesi günleri sık gelmiyor (3/3)')
    ).toBe(true);
  });

  it('detects high recent absence ratio in last 5-10 sessions', () => {
    const records = [
      makeRecord('1', '2026-12-01T09:00:00Z', 'absent'),
      makeRecord('2', '2026-12-02T09:00:00Z', 'present'),
      makeRecord('3', '2026-12-03T09:00:00Z', 'absent'),
      makeRecord('4', '2026-12-04T09:00:00Z', 'present'),
      makeRecord('5', '2026-12-05T09:00:00Z', 'absent'),
      makeRecord('6', '2026-12-06T09:00:00Z', 'present')
    ];
    const [summary] = analyzeStudentAbsences(records);
    expect(summary?.patterns.some((p) => p.type === 'ratio' && p.label === 'Son 6 derste 3 kez gelmedi')).toBe(true);
  });
});
