import { safeFileName } from '../../shared/formatters';
import { csvFile } from './export-csv';
import { previewWord } from './export-word';
import { toast } from '../../shared/toast';
import type { FeatureContext, AttendanceRecord } from '../../data/models/types';
import { listStudents, loadSessions } from './export-data';
import { previewFile } from './preview';

export async function previewTable(records: AttendanceRecord[], title: string, context: FeatureContext, format: 'word' | 'csv') {
  const details = await loadSessions(records, context);
  if (!details.length) return toast('Yoklama verisi bulunamadı.');
  const dates = new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul'
  });
  const headers = details.map(({ attendance }) => attendance.listName + ' · ' + dates.format(new Date(attendance.takenAt)));
  const rows = [['Öğrenci Adı Soyadı', ...headers]];
  const marks = { present: '+', absent: '-', excused: 'i' };
  for (const [id, name] of listStudents(details)) {
    const values = details.map(session => {
      const entry = session.entries.find(item => (item.studentId || item.firstName + '|' + item.lastName) === id);
      return entry ? marks[entry.status] : '';
    });
    rows.push([name, ...values]);
  }

  const table = document.createElement('table');
  const head = table.createTHead();
  const body = table.createTBody();
  rows.forEach((values, index) => {
    const row = (index === 0 ? head : body).insertRow();
    for (const value of values) row.insertCell().textContent = value;
  });

  const name = 'yoklama-' + safeFileName(title);
  if (format === 'csv') {
    previewFile(csvFile(rows, name), table);
  } else {
    previewWord(table, title, name);
  }
}
