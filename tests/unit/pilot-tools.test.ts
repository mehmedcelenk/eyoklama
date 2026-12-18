import { expect, test } from 'vitest';
import { minuteLeave, isStudentExcusedOnDate } from '../../src/data/models/excused';
import { managerNumber } from '../../src/shared/plus';
import { managerSummary } from '../../src/features/classes/quick-attendance';
import type { NotebookMeta } from '../../src/data/models/types';

test('dakikalık izin gece yarısından geçer ve tam bitiş dakikasında biter', () => {
  const duration = minuteLeave(15, new Date('2026-10-01T23:50:00').getTime());
  const meta: NotebookMeta = {
    notebookName: 'Test', version: 4, createdAt: '', courseTags: [], sortMode: 'kaynak_sira',
    excusedSchedules: [{ studentNo: '1', fullName: 'Ali', groupId: 'a', dates: [], ...duration }]
  };
  expect(isStudentExcusedOnDate(meta, '1', 'a', '2026-10-01T23:49')).toBe(false);
  expect(isStudentExcusedOnDate(meta, '1', 'a', '2026-10-01T23:50')).toBe(true);
  expect(isStudentExcusedOnDate(meta, '1', 'a', '2026-10-02T00:04')).toBe(true);
  expect(isStudentExcusedOnDate(meta, '1', 'b', '2026-10-02T00:04')).toBe(false);
  expect(isStudentExcusedOnDate(meta, '1', 'a', '2026-10-02T00:05')).toBe(false);
});

test('idareci özetinde öğrenci adları ve notlar yoktur', () => {
  expect(managerNumber('0532 000 00 00')).toBe('905320000000');
  expect(managerNumber('123')).toBe('');
  const summary = managerSummary({
    id: '1', listId: 'a', listName: 'A', takenByName: '', takenAt: '2026-10-01T10:15',
    entries: [{ studentId: '123', firstName: 'Örnek', lastName: 'Öğrenci', status: 'excused', note: 'Özel' }]
  });
  expect(summary).toContain('Var: 0 · Yok: 0 · İzinli: 1');
  expect(summary).not.toMatch(/Örnek|Özel|123/);
});
