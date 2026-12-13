import { describe, expect, it } from 'vitest';
import {
  addDaysLocal,
  isStudentExcusedOnDate,
  pruneExpiredExcusedSchedules,
  upsertExcusedSchedule
} from '../../src/data/models/excused';
import type { NotebookMeta } from '../../src/data/models/types';

describe('excused schedule helpers', () => {
  it('prunes expired dates before todayStr', () => {
    const res = pruneExpiredExcusedSchedules(
      [
        { studentNo: '101', fullName: 'Ali', groupId: 'g1', dates: ['2026-12-10', '2026-12-13', '2026-12-14'] },
        { studentNo: '102', fullName: 'Veli', groupId: 'g1', dates: ['2026-12-11'] }
      ],
      '2026-12-13'
    );
    expect(res).toHaveLength(1);
    expect(res[0]?.dates).toEqual(['2026-12-13', '2026-12-14']);
  });

  it('upserts and merges multi-day excused dates for same student', () => {
    const first = upsertExcusedSchedule(
      [],
      { studentNo: '101', fullName: 'Ali', groupId: 'g1', dates: ['2026-12-13'] },
      '2026-12-13'
    );
    const second = upsertExcusedSchedule(
      first,
      { studentNo: '101', fullName: 'Ali', groupId: 'g1', dates: ['2026-12-14', '2026-12-13'] },
      '2026-12-13'
    );
    expect(second).toHaveLength(1);
    expect(second[0]?.dates).toEqual(['2026-12-13', '2026-12-14']);
  });

  it('matches student excused status from datetime-local string', () => {
    const meta: NotebookMeta = {
      notebookName: 'İBKK',
      version: 4,
      sortMode: 'alfabetik',
      courseTags: [],
      createdAt: '2026-01-01',
      excusedSchedules: [{ studentNo: '101', fullName: 'Ali', groupId: 'g1', dates: ['2026-12-14'] }]
    };
    expect(isStudentExcusedOnDate(meta, '101', 'g1', '2026-12-14T09:15')).toBe(true);
    expect(isStudentExcusedOnDate(meta, '101', 'g1', '2026-12-15T09:15')).toBe(false);
    expect(isStudentExcusedOnDate(meta, '102', 'g1', '2026-12-14T09:15')).toBe(false);
    expect(addDaysLocal(1, new Date(2026, 11, 13))).toBe('2026-12-14');
  });
});
