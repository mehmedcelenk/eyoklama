import { describe, expect, it } from 'vitest';
import type { AttendanceRecord } from '../../src/data/models/types';
import { buildParentNotifyMessage } from '../../src/features/history/parent-notify-view';

const sampleRecords: AttendanceRecord[] = [
  {
    id: 'r1',
    listId: 'g1',
    listName: 'E12',
    takenAt: '2026-12-10T09:00:00.000Z',
    takenByName: 'Hoca',
    entries: [{ studentId: '101', firstName: 'Ahmet', lastName: 'Yılmaz', status: 'absent' }]
  },
  {
    id: 'r2',
    listId: 'g1',
    listName: 'E12',
    takenAt: '2026-12-11T09:00:00.000Z',
    takenByName: 'Hoca',
    entries: [{ studentId: '101', firstName: 'Ahmet', lastName: 'Yılmaz', status: 'present' }]
  }
];

describe('buildParentNotifyMessage', () => {
  it('formats short summary count message', () => {
    const msg = buildParentNotifyMessage({
      fullName: 'Ahmet Yılmaz',
      studentNo: '101',
      period: 'all',
      style: 'summary',
      records: sampleRecords
    });
    expect(msg).toContain('Ahmet Yılmaz');
    expect(msg).toContain('2 dersten 1 derse katılmamıştır');
  });

  it('formats absent-details message with date and group', () => {
    const msg = buildParentNotifyMessage({
      fullName: 'Ahmet Yılmaz',
      studentNo: '101',
      period: 'all',
      style: 'absent-details',
      records: sampleRecords
    });
    expect(msg).toContain('Katılmadığı dersler (1)');
    expect(msg).toContain('E12');
  });

  it('formats full summary with present and absent marks', () => {
    const msg = buildParentNotifyMessage({
      fullName: 'Ahmet Yılmaz',
      studentNo: '101',
      period: 'all',
      style: 'full',
      records: sampleRecords
    });
    expect(msg).toContain('Katıldığı: 1 · Katılmadığı: 1');
    expect(msg).toContain('+ ');
    expect(msg).toContain('- ');
  });
});
