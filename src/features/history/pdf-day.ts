/**
 * Daily Multi-Class Summary PDF Generator
 * Vibecoding-Safe Native DOM Architecture
 */

import type { FeatureContext, AttendanceRecord } from '../../data/models/types';
import { dayKey, formatHistoryDay } from '../../shared/date';
import { toast } from '../../shared/toast';
import { previewPdf } from './preview';
import { buildPdfClassSection } from './pdf-class';

/**
 * Downloads day summary PDF report (gunun-yoklamasi-YYYY-MM-DD.pdf).
 */
export async function downloadDayPdf(day: string, context: FeatureContext): Promise<void> {
  const matching = context.getState().history.records.filter(record => !record.archivedAt && dayKey(record.takenAt) === day);
  await previewDays(matching, day, context);
}

export async function previewDays(records: AttendanceRecord[], title: string, context: FeatureContext) {
  const days = new Map<string, AttendanceRecord[]>();
  for (const record of records) {
    const day = dayKey(record.takenAt);
    if (!days.has(day)) days.set(day, []);
    days.get(day)!.push(record);
  }
  if (!days.size) return toast('Yoklama bulunamadı.');
  const content = [];
  for (const [day, items] of days) {
    const stack = await daySection(day, items, context);
    content.push({ stack, pageBreak: content.length ? 'before' : undefined });
  }
  await previewPdf({
    pageSize: 'A4',
    pageMargins: [24, 22, 24, 26],
    defaultStyle: { font: 'Roboto', fontSize: 8.5, color: '#0f172a' },
    footer: (page: number, count: number) => ({ text: page + ' / ' + count, alignment: 'center', fontSize: 7 }),
    content
  }, 'gunun-yoklamasi-' + title + '.pdf');
}

async function daySection(day: string, sameDay: AttendanceRecord[], context: FeatureContext) {
  const byClass = new Map<string, AttendanceRecord[]>();
  sameDay.forEach((h) => {
    const k = h.listId || h.listName;
    if (!byClass.has(k)) byClass.set(k, []);
    byClass.get(k)!.push(h);
  });

  const groups = [...byClass.values()]
    .map((items) =>
      items.sort(
        (a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime()
      )
    )
    .sort((a, b) => {
      const at = new Date(a[0]?.takenAt || 0).getTime();
      const bt = new Date(b[0]?.takenAt || 0).getTime();
      return at - bt || (a[0]?.listName || '').localeCompare(b[0]?.listName || '', 'tr');
    });

  const sections = [];
  for (const items of groups) {
    const section = await buildPdfClassSection(items, context);
    if (section) sections.push(section);
  }
  const pairedRows = [];
  for (let i = 0; i < sections.length; i += 2) {
    const pair = sections.slice(i, i + 2);
    pairedRows.push({
      columns: pair.map((sec) => ({ width: '*', stack: sec.content })),
      columnGap: 18,
      margin: [0, 0, 0, 6]
    });
  }

  return [
      {
        columns: [
          { text: formatHistoryDay(day), fontSize: 13, bold: true, color: '#0f172a' },
          { text: '- Yok   i İzinli', alignment: 'right', fontSize: 8, color: '#64748b', margin: [0, 2, 0, 0] }
        ],
        margin: [0, 0, 0, 10]
      },
      ...pairedRows,
      { text: 'İmza   ________________________', alignment: 'right', fontSize: 8, color: '#64748b' }
  ];
}
