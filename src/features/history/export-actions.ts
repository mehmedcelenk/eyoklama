import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { toast } from '../../shared/toast';
import { copyText } from './copy';

export function summaryText(records: AttendanceRecord[], context: FeatureContext, onlyAbsent = false) {
  const cache = context.getState().history.sessionDetailsCache;
  const date = new Intl.DateTimeFormat('tr-TR', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul'
  });
  const sections: string[] = [];
  for (const record of records) {
    const entries = cache[record.id]?.entries || record.entries;
    if (!entries?.length) return '';
    const lines = [record.listName + ' · ' + date.format(new Date(record.takenAt))];
    for (const entry of entries) {
      if (entry.status === 'present') continue;
      if (onlyAbsent && entry.status !== 'absent') continue;
      const symbol = entry.status === 'absent' ? '-' : 'i';
      lines.push([symbol, entry.firstName, entry.lastName].join(' ').trim());
    }
    if (lines.length === 1) lines.push(onlyAbsent ? 'Gelmeyen yok.' : '+');
    sections.push(lines.join('\n'));
  }
  return sections.join('\n\n');
}

export async function copyRecords(records: AttendanceRecord[], context: FeatureContext, button: HTMLElement, onlyAbsent = false) {
  const text = summaryText(records, context, onlyAbsent);
  if (!text) return toast('Kopyalanacak yoklama bilgisi bulunamadı.', 'err');
  await copyText(button, text);
}
