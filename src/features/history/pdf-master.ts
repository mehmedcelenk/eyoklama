/**
 * Master Range PDF Generation Engine
 * Vibecoding-Safe Native DOM Architecture
 * Ultra-dense matrix layout for maximum column & row efficiency on A4 paper
 */

import type { FeatureContext, AttendanceRecord, AttendanceDetails } from '../../data/models/types';
import { cleanListName, safeFileName } from '../../shared/formatters';
import { pdfStackedDate, dayKey, formatHistoryDay } from '../../shared/date';
import { toast } from '../../shared/toast';
import { previewPdf, type PdfBlock } from './preview';
import { listStudents, loadSessions } from './export-data';

function dateRange(records: AttendanceRecord[]) {
  const start = dayKey(records[0]!.takenAt);
  const end = dayKey(records.at(-1)!.takenAt);
  if (start === end) return formatHistoryDay(start);
  return [start, end].map(day => day.split('-').reverse().join('.')).join(' – ');
}

/**
 * Creates course header cell: all vertical if any exceeds width, else all horizontal.
 */
function makeCourseHeaderCell(name: string, spanCols: number, colWidth: number, allVertical: boolean) {
  const cellW = Math.max(6, spanCols * colWidth - 1);
  if (allVertical) {
    const fs = Math.min(6.8, Math.max(3.5, 85 / (name.length * 0.75)));
    const esc = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return {
      colSpan: spanCols,
      alignment: 'center',
      fillColor: '#ebebeb',
      svg: `<svg width="${cellW}" height="88"><text x="-44" y="${cellW / 2 + 2}" transform="rotate(-90)" font-family="Roboto" font-size="${fs.toFixed(1)}" font-weight="bold" fill="#090909" text-anchor="middle">${esc}</text></svg>`
    };
  }
  return {
    text: name,
    colSpan: spanCols,
    bold: true,
    fontSize: 7.2,
    alignment: 'center',
    fillColor: '#ebebeb',
    color: '#090909',
    margin: [0, 3, 0, 0]
  };
}

/**
 * Generates and downloads comprehensive multi-class master PDF schedule.
 */
export async function downloadMasterRangePdf(
  items: AttendanceRecord[],
  titleLabel: string,
  context: FeatureContext,
  classReport = false
): Promise<void> {
  const sorted = [...items].sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));
  const details = await loadSessions(sorted, context);
  if (!details.length) return toast('Yoklama verisi bulunamadı.');

  const groups = new Map<string, AttendanceDetails[]>();
  for (const session of details) {
    const id = classReport ? session.attendance.listId : 'all';
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id)!.push(session);
  }

  const content = [];
  const landscape = [...groups.values()].some(group => group.length > 22);
  for (const group of groups.values()) {
    const students = listStudents(group);
    const selected = classReport ? studentsWithAbsences(students, group) : students;
    const limit = landscape ? 40 : 22;
    for (let start = 0; start < group.length; start += limit) {
      const part = group.slice(start, start + limit);
      const stack = matrixSection(part, selected, landscape);
      content.push({ stack, pageBreak: content.length ? 'before' : undefined });
    }
  }
  const label = classReport ? 'Sınıf Raporu' : titleLabel;
  await previewPdf({
    pageSize: 'A4',
    pageOrientation: landscape ? 'landscape' : 'portrait',
    pageMargins: [12, 12, 12, 22],
    defaultStyle: { font: 'Roboto', fontSize: 8, color: '#0f172a' },
    footer: (page: number, count: number) => ({ text: page + ' / ' + count, alignment: 'center', fontSize: 7 }),
    content
  }, `${safeFileName(label)}-${safeFileName(dateRange(sorted))}.pdf`);
}

function studentsWithAbsences(students: [string, string][], group: AttendanceDetails[]) {
  const counts = new Map<string, number>();
  for (const session of group) {
    for (const entry of session.entries) {
      if (entry.status === 'present') continue;
      const id = entry.studentId || entry.firstName + '|' + entry.lastName;
      const count = counts.get(id) || 0;
      counts.set(id, entry.status === 'absent' ? count + 1 : count);
    }
  }
  return students.filter(([id]) => counts.has(id)).sort(([a], [b]) => counts.get(b)! - counts.get(a)!);
}

function matrixSection(part: AttendanceDetails[], students: [string, string][], isLandscape: boolean) {
  const sessions = part.map(detail => ({ h: detail.attendance, r: detail }));
  // 1) Group classes cleanly by normalized list name
  const classMap = new Map<string, { groupKey: string; listName: string; items: typeof sessions }>();
  sessions.forEach((sess) => {
    const cleanName = cleanListName(sess.h.listName);
    const groupKey = sess.h.listId + '|' + cleanName;
    if (!classMap.has(groupKey)) {
      classMap.set(groupKey, { groupKey, listName: cleanName, items: [] });
    }
    classMap.get(groupKey)!.items.push(sess);
  });
  const classGroups = [...classMap.values()].sort((a, b) =>
    a.listName.localeCompare(b.listName, 'tr')
  );

  // Mark group boundaries for distinct border styling
  const boundaryColIndices = new Set<number>();
  let runningCol = 1;
  classGroups.forEach((cg) => {
    runningCol += cg.items.length;
    boundaryColIndices.add(runningCol);
  });

  const bigDateLabel = dateRange(part.map(item => item.attendance));
  const totalCols = sessions.length;
  const pageWidth = isLandscape ? 841.89 : 595.28;
  const nameColWidth = 135;
  const colWidth = Math.min(24, (pageWidth - 32 - nameColWidth) / totalCols - 2.5);
  const bodyFont = 7.5;
  const markFont = 8;
  const sessionFont = 5.4;
  const rowPad = 0.6;

  // 4) Build table headers with vertical orientation check
  const anyVertical = classGroups.some((cg) => cg.listName.length * 4.8 > cg.items.length * colWidth - 4);
  const headerRow1: PdfBlock[] = [
    { text: 'ÖĞRENCİ ADI SOYADI', rowSpan: 2, bold: true, fontSize: bodyFont, margin: anyVertical ? [2, 20, 0, 0] : [2, 4, 0, 0], color: '#090909', fillColor: '#f4f4f5' }
  ];
  const headerRow2: PdfBlock[] = [{}];

  classGroups.forEach((cg) => {
    headerRow1.push(makeCourseHeaderCell(cg.listName, cg.items.length, colWidth, anyVertical));
    for (let k = 1; k < cg.items.length; k++) headerRow1.push({});

    cg.items.forEach((sess) => {
      headerRow2.push({
        text: pdfStackedDate(sess.h.takenAt) + '\n' + new Date(sess.h.takenAt).toLocaleTimeString('tr-TR', {
          timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit'
        }),
        bold: true,
        fontSize: sessionFont,
        alignment: 'center',
        color: '#262626',
        fillColor: '#ffffff'
      });
    });
  });

  // 5) Build student rows
  const rows = students.map(([id, name], idx) => {
    const rowCells: PdfBlock[] = [
      { text: `${idx + 1}. ${name}`, fontSize: bodyFont, bold: true, margin: [2, rowPad, 0, rowPad], color: '#0f172a' }
    ];

    classGroups.forEach((cg) => {
      cg.items.forEach(({ r }) => {
        const entry = r.entries.find(item => (item.studentId || item.firstName + '|' + item.lastName) === id);

        if (!entry) {
          rowCells.push({ text: '·', color: '#94a3b8', fontSize: markFont, alignment: 'center', margin: [0, rowPad, 0, rowPad] });
        } else {
          const sym = entry.status === 'present' ? '+' : entry.status === 'excused' ? 'i' : entry.status === 'absent' ? '-' : '·';
          const col = entry.status === 'present' ? '#16a34a' : entry.status === 'excused' ? '#d97706' : entry.status === 'absent' ? '#dc2626' : '#94a3b8';
          rowCells.push({ text: sym, color: col, bold: sym !== '·', fontSize: markFont, alignment: 'center', margin: [0, rowPad, 0, rowPad] });
        }
      });
    });

    return rowCells;
  });

  const title = classGroups.map(group => group.listName).join(' • ');
  if (!rows.length) return [{ text: title }, { text: bigDateLabel }, { text: 'Devamsız veya izinli öğrenci yok.' }];
  return [
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                text: title,
                fontSize: 8.0,
                bold: true,
                color: '#334155',
                lineHeight: 1.25
              }
            ],
            margin: [0, 2, 12, 0]
          },
          {
            width: 'auto',
            stack: [
              { text: bigDateLabel, fontSize: 16, bold: true, alignment: 'right', color: '#090909' },
              { text: `Basım: ${new Date().toLocaleDateString('tr-TR')}`, fontSize: 6.5, alignment: 'right', color: '#71717a' }
            ]
          }
        ],
        margin: [0, 0, 0, 4]
      },
      {
        table: {
          headerRows: 2,
          widths: [nameColWidth, ...sessions.map(() => colWidth)],
          body: [headerRow1, headerRow2, ...rows],
          dontBreakRows: true
        },
        layout: {
          hLineWidth: (i: number, node: { table: { body: unknown[]; widths: unknown[] } }) => (i === 0 || i === 2 || i === node.table.body.length ? 0.8 : 0.2),
          vLineWidth: (i: number, node: { table: { body: unknown[]; widths: unknown[] } }) => {
            if (i === 0 || i === 1 || i === node.table.widths.length || boundaryColIndices.has(i)) {
              return 1.2;
            }
            return 0.2;
          },
          hLineColor: () => '#cbd5e1',
          vLineColor: (i: number, node: { table: { body: unknown[]; widths: unknown[] } }) => {
            if (i === 0 || i === 1 || i === node.table.widths.length || boundaryColIndices.has(i)) {
              return '#1e293b';
            }
            return '#e2e8f0';
          },
          paddingLeft: () => 0.5,
          paddingRight: () => 0.5,
          paddingTop: () => 0,
          paddingBottom: () => 0,
          fillColor: (rowIndex: number) => (rowIndex < 2 ? null : rowIndex % 2 === 0 ? '#f8fafc' : null)
        }
      }
  ];
}
