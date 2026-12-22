import { expect, test } from 'vitest';
import { listStudents } from '../../src/features/history/export-data';

test('çıktılarda aynı numara bir kez, aynı isimli farklı öğrenciler ayrı görünür', () => {
  const attendance = {
    id: '1', listId: 'a', listName: 'A', takenAt: '2026-12-01', takenByName: 'Test'
  };
  const student = { studentId: '1', firstName: 'Oya', lastName: 'Ay', status: 'present' as const };

  const students = listStudents([
    { attendance, entries: [student, { ...student, studentId: '2' }] },
    { attendance: { ...attendance, id: '2' }, entries: [
      { ...student, firstName: 'Oya Nur' },
      { ...student, studentId: '', firstName: 'Ada' }
    ] }
  ]);

  expect(students).toEqual([['Ada|Ay', 'Ada Ay'], ['1', 'Oya Ay'], ['2', 'Oya Ay']]);
});
