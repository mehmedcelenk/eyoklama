/**
 * Class-Level and Single-Session PDF Generators
 * Vibecoding-Safe Native DOM Architecture
 */

import type { FeatureContext, AttendanceRecord, AttendanceDetails } from '../../data/models/types';
import { safeFileName } from '../../shared/formatters';
import { dayKey, formatHistoryDay } from '../../shared/date';
import { toast } from '../../shared/toast';
import { previewPdf, type PdfBlock } from './preview';

export interface PdfClassSectionResult {
  listName: string;
  day: string;
  content: PdfBlock[];
}

/**
 * Builds table content and summary section for a single class session or series.
 */
export async function buildPdfClassSection(
  items: AttendanceRecord[],
  context: FeatureContext
): Promise<PdfClassSectionResult | null> {
  const state = context.getState();
  const sessions: Array<{ h: AttendanceRecord; r: AttendanceDetails }> = [];
  const cacheCopy = { ...state.history.sessionDetailsCache };

  for (const h of items) {
    let r = cacheCopy[h.id];
    if (!r && h.entries) {
      r = { attendance: h, entries: h.entries };
      cacheCopy[h.id] = r;
    }
    if (r) sessions.push({ h, r });
  }
  context.setState({ history: { sessionDetailsCache: cacheCopy } });
  if (!sessions.length || !sessions[0]) return null;

  const first = sessions[0];
  const listName = sessions.length === 1 ? first.h.listName : state.classes.lists.find(list => list.id === first.h.listId)?.name || first.h.listName;
  const n = sessions.length;

  const studentMap = new Map<string, { key: string; name: string }>();
  sessions.forEach(({ r }) =>
    r.entries.forEach((e) => {
      const k = e.studentId || `${e.firstName}|${e.lastName}`;
      if (!studentMap.has(k)) {
        studentMap.set(k, { key: k, name: `${e.firstName} ${e.lastName}` });
      }
    })
  );

  const statusMaps = sessions.map(({ r }) => {
    const m = new Map<string, string>();
    r.entries.forEach((e) => m.set(e.studentId || `${e.firstName}|${e.lastName}`, e.status));
    return m;
  });

  const students = [...studentMap.values()]
    .map((s) => {
      const absentCount = statusMaps.filter((m) => m.get(s.key) === 'absent').length;
      const excusedCount = statusMaps.filter((m) => m.get(s.key) === 'excused').length;
      return { ...s, absentCount, excusedCount };
    })
    .filter((s) => s.absentCount > 0 || s.excusedCount > 0)
    .sort(
      (a, b) =>
        b.absentCount - a.absentCount ||
        b.excusedCount - a.excusedCount ||
        a.name.localeCompare(b.name, 'tr')
    );

  const headerRow: PdfBlock[] = [{ text: 'Öğrenci', bold: true, fontSize: 8.5, margin: [0, 2, 0, 2] }];
  sessions.forEach((_, i) => {
    headerRow.push({
      text: n > 1 ? `${i + 1}/${n}` : '1/1', bold: true, fontSize: 8, alignment: 'center', margin: [0, 2, 0, 2]
    });
  });

  const rows = students.map((s) => [
    { text: s.name, fontSize: 8.5, margin: [0, 2, 0, 2] },
    ...statusMaps.map((m) => {
      if (!m.has(s.key)) return { text: '·', color: '#aaaaaa', alignment: 'center', margin: [0, 2, 0, 2] };
      const st = m.get(s.key);
      if (st === 'excused') return { text: 'i', color: '#d97706', bold: true, fontSize: 9, alignment: 'center', margin: [0, 2, 0, 2] };
      if (st === 'absent') return { text: '-', color: '#dc2626', bold: true, fontSize: 9, alignment: 'center', margin: [0, 2, 0, 2] };
      return { text: '+', color: '#16a34a', bold: true, fontSize: 9, alignment: 'center', margin: [0, 2, 0, 2] };
    })
  ]);

  const teachers = sessions
    .map(({ h }, i) => {
      const time = new Date(h.takenAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      const label = n > 1 ? (i + 1) + '. ' + (h.courseName || '') : '';
      return [label, time, h.takenByName].filter(Boolean).join(' · ');
    })
    .join('  •  ');

  return {
    listName,
    day: dayKey(first.h.takenAt),
    content: [
      { text: listName, fontSize: 11.5, bold: true, color: '#0f172a', margin: [0, 0, 0, 2] },
      { text: teachers, fontSize: 7.5, color: '#64748b', margin: [0, 0, 0, 5] },
      rows.length
        ? {
            table: {
              headerRows: 1,
              widths: ['*', ...sessions.map(() => 18)],
              body: [headerRow, ...rows],
              dontBreakRows: true
            },
            layout: {
              hLineWidth: (i: number, node: { table: { body: unknown[] } }) => (i === 0 || i === 1 || i === node.table.body.length ? 0.65 : 0.2),
              vLineWidth: () => 0,
              hLineColor: () => '#cbd5e1',
              paddingLeft: (i: number) => (i === 0 ? 4 : 2),
              paddingRight: (i: number) => (i === 0 ? 8 : 2),
              paddingTop: () => 2,
              paddingBottom: () => 2,
              fillColor: (rowIndex: number) => (rowIndex === 0 ? '#f1f5f9' : rowIndex % 2 === 0 ? '#f8fafc' : null)
            }
          }
        : {
            text: 'Tüm öğrenciler mevcuttur (Devamsızlık/izin yok).',
            italics: true,
            fontSize: 8,
            color: '#16a34a',
            margin: [0, 4, 0, 8]
          }
    ]
  };
}

/**
 * Downloads single session PDF (*-ders.pdf).
 */
export async function downloadSingleAttendancePdf(
  attendanceId: string,
  context: FeatureContext
): Promise<void> {
  try {
    const state = context.getState();
    const h = state.history.records.find((x) => x.id === attendanceId);
    if (!h) throw new Error('Yoklama bulunamadı.');
    const section = await buildPdfClassSection([h], context);
    if (!section) return;
    const dt = new Date(h.takenAt);
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const fileName = `${safeFileName(section.listName)}_${section.day}_${hh}-${mm}.pdf`;
    const doc = {
      pageSize: 'A4',
      pageMargins: [28, 26, 28, 34],
      defaultStyle: { font: 'Roboto', fontSize: 9, color: '#0f172a' },
      content: [
        {
          columns: [
            { text: formatHistoryDay(section.day), fontSize: 12, bold: true, color: '#0f172a' },
            { text: `Basım: ${new Date().toLocaleDateString('tr-TR')}`, alignment: 'right', fontSize: 7, color: '#64748b', margin: [0, 3, 0, 0] }
          ],
          margin: [0, 0, 0, 8]
        },
        ...section.content
      ]
    };
    await previewPdf(doc, fileName);
  } catch (e: unknown) {
    const err = e as { message?: string };
    toast(err.message || 'PDF oluşturulamadı.', 'err');
  }
}
