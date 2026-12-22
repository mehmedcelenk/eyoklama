import { expect, test } from 'vitest';
import { makeDemoBook } from '../../src/app/demo-book';
import { buildWeeklyAdminReport } from '../../src/features/history/admin-weekly-report';
import { upsertExcusedSchedule } from '../../src/data/models/excused';
import { dayKey } from '../../src/shared/date';
import { analyzeStudentAbsences } from '../../src/features/history/absence-patterns';
import { summaryText } from '../../src/features/history/export-actions';
import { getState, setState } from '../../src/app/store';
import { csvFile } from '../../src/features/history/export-csv';

const date = new Date(2027, 0, 5, 13, 15);
const demo = makeDemoBook(date);
const { records } = demo.history;

test('2. sınıfların her birinde altı ders ve 30 günlük yoklama bulunur', () => {
  for (const name of ['2-A', '2-B', '2-C']) {
    const group = demo.classes.groups.find(item => item.name === name)!;
    const sessions = records.filter(record => record.listId === group.yoklamaId);
    expect(new Set(sessions.map(record => dayKey(record.takenAt))).size).toBe(30);
    expect(new Set(sessions.map(record => record.courseName))).toEqual(new Set(['Usulü Hadis', 'Kudûrî', 'Tefsir', 'Meal', 'Tufe', "Kur'an"]));
  }
});

test('30 gün, dersler, düzenli devamsızlıklar ve iki izin türü tekrar üretilebilir', () => {
  expect(new Set(records.map(record => dayKey(record.takenAt))).size).toBe(30);
  expect(new Set(records.map(record => record.takenByName)).size).toBe(3);
  expect(makeDemoBook(date).classes.groups).toEqual(demo.classes.groups);
  const schedules = demo.classes.notebooks[0]!.meta!.excusedSchedules!;
  expect(schedules[0]!.dates).toEqual(['2027-01-05']);
  expect(schedules[1]!.endsAt! - schedules[1]!.startsAt!).toBe(45 * 60000);
  const patterns = analyzeStudentAbsences(records);
  expect(patterns.find(item => item.studentNo === '1002')?.patterns.some(p => p.type === 'streak')).toBe(true);
  expect(patterns.find(item => item.studentNo === '1003')?.patterns.some(p => p.type === 'weekday')).toBe(true);
  expect(patterns.some(item => item.studentNo === '1001')).toBe(false);
});

test('pasif öğrenci yalnız eski yoklamalarda yer alır ve kopya 15 derste kesilmez', () => {
  const group = demo.classes.groups[0]!;
  const id = group.students.at(-1)!.studentNo;
  const past = records.filter(record => record.listId === group.yoklamaId);
  expect(past.at(-1)!.entries!.some(entry => entry.studentId === id)).toBe(true);
  expect(past[0]!.entries!.some(entry => entry.studentId === id)).toBe(false);
  expect(demo.classes.lists[0]!.students.some(student => student.id === id)).toBe(false);
  setState(demo);
  const context = { getState, setState, navigate() {}, async refresh() {}, updateTopBar() {} };
  expect(summaryText(records, context).split('\n\n')).toHaveLength(records.length);
});

test('Excel formül gibi başlayan isimleri metin olarak kaydeder', async () => {
  const csv = await csvFile([['=2+2', '+', '-', 'İpek "Şen"']], 'örnek').text();
  expect(csv).toContain(`"'=2+2";"+";"-";"İpek ""Şen"""`);
});

test('haftalık özet yalnız eşleşen izin saatini gösterir ve yeni izin önceki zamanı korur', () => {
  const allNames = demo.classes.groups.flatMap(group => group.students.map(student => student.fullName));
  expect(new Set(allNames).size).toBe(allNames.length);
  const schedules = demo.classes.notebooks[0]!.meta!.excusedSchedules!;
  const timed = schedules[1]!;
  const prior = { ...timed, dates: [], startsAt: Date.parse('2027-01-04T06:00:00Z'), endsAt: Date.parse('2027-01-04T07:30:00Z') };
  expect(upsertExcusedSchedule([prior], timed, '2027-01-05')).toContainEqual(prior);
  const text = buildWeeklyAdminReport(records, date, schedules);
  expect(text).toContain('(45 dk)');
  const otherGroup = [{ ...timed, groupId: 'sample-2' }];
  expect(buildWeeklyAdminReport(records, date, otherGroup)).not.toContain('(45 dk)');
});
