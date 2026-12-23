import { expect, test } from 'vitest';
import { answerWeeklyQuery, demoAnswer } from '../../src/features/ask/demo-questions';
import { makeDemoBook } from '../../src/app/demo-book';

const records = makeDemoBook(new Date(2027, 0, 5, 12)).history.records;
const ask = (q: string) => demoAnswer(q, records, '2027-01-05');

test('örnek soruları yerel olarak sınıflandırır, izin ve devamsızlığı ayırır', () => {
  const result = ask('Bugün kimler gelmedi?');
  expect(result?.scope).toContain('18 ders');
  expect(result?.lines.some(line => line.startsWith('1002 ·') && line.endsWith('2 ders'))).toBe(true);
  expect(result?.lines.some(line => line.startsWith('1004 ·'))).toBe(false);
  expect(ask('Dün kim izinli?')?.scope).toContain('2027-01-04');
  expect(ask('Bugün izinliler kim?')?.lines.some(line => line.startsWith('1004 ·'))).toBe(true);
  expect(ask('Bu hafta en çok kim gelmedi?')?.title).toContain('En çok gelmeyenler');
  expect(ask('Son 7 gün katılım oranı kaç?')?.scope).toContain('2026-12-30');
  expect(ask('Bugün katılım oranı kaç?')?.title).toContain('Katılım %');
  expect(ask('Bugünki yoklama nedir?')?.title).toContain('Katılım %');
  expect(ask('Bugünkü yoklama durumu?')?.title).toContain('Katılım %');
  expect(ask('Dünkü katılım oranı kaç?')?.scope).toContain('2027-01-04');
  expect(ask('Bu haftaki yoklama özeti')?.title).toContain('Katılım %');
});

test('desteksiz sınıf, dönem ve işlemleri çalıştırmaz', () => {
  for (const q of ['Dün 2-A kim gelmedi?', 'Geçen ay kim yok?', 'Bugün sil', 'Bugün hava nasıl?']) expect(ask(q)).toBeUndefined();
});

test('haftalık komutu doğrular, iki öğrenciyi ada göre birleştirmez', () => {
  const command = { action: 'mostAbsent', period: 'thisWeek' };
  const example = [{
    id: 'a', listId: 'class', listName: 'Örnek', takenByName: 'Öğretmen', takenAt: '2027-01-03T21:00:00Z',
    entries: [
      { studentId: '1', firstName: 'Deniz', lastName: 'Örnek', status: 'absent' as const },
      { studentId: '2', firstName: 'Deniz', lastName: 'Örnek', status: 'absent' as const },
      { studentId: '3', firstName: 'Deniz', lastName: 'Örnek', status: 'excused' as const }
    ]
  }];
  expect(answerWeeklyQuery(command, example, '2027-01-05')?.lines).toEqual([
    'Deniz Örnek — 1 ders', 'Deniz Örnek — 1 ders'
  ]);
  expect(answerWeeklyQuery(command, example, '2027-01-12')?.title).toBe('Kayıt yok');
  expect(answerWeeklyQuery(command, [{ ...example[0]!, entries: example[0]!.entries.slice(2) }], '2027-01-05')?.title)
    .toBe('Devamsız öğrenci yok');
  for (const invalid of ['mostAbsent', { ...command, extra: true }, { ...command, action: 'delete' }]) {
    expect(answerWeeklyQuery(invalid, example, '2027-01-05')).toBeUndefined();
  }
});
