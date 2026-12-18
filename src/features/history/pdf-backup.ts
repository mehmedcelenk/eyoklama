/**
 * Blank Backup Attendance PDF Engine (Yedek Yoklama Çizelgesi)
 * Vibecoding-Safe Native DOM Architecture
 * Ultra-dense matrix layout with blank date headers & rows for physical handwriting
 */

import type { ClassList } from '../../data/models/types';
import {
  cleanListName,
  formatTitleCaseTR,
  safeFileName
} from '../../shared/formatters';
import { toast } from '../../shared/toast';
import { previewPdf } from './preview';

/**
 * Calculates optimal row height, font, and padding to fill page vertically and horizontally without overflow.
 */
function computeBlankLayout(studentCount: number) {
  const isLandscape = studentCount <= 30;
  const pageWidth = isLandscape ? 841.89 : 595.28;
  const pageHeight = isLandscape ? 595.28 : 841.89;
  const margin = 8;
  const headerHeight = 22;
  const dateHeaderHeight = 26;

  const printableHeight = pageHeight - margin * 2 - headerHeight;
  const tableAvailableHeight = printableHeight - dateHeaderHeight;

  const minRowH = 13.5;
  const maxSinglePageStudents = Math.floor(tableAvailableHeight / minRowH);
  const totalPages = Math.ceil(studentCount / maxSinglePageStudents);
  const studentsOnPage = Math.ceil(studentCount / totalPages);

  const maxRowH = 24.0;
  const targetRowH = Math.min(maxRowH, Math.max(minRowH, (tableAvailableHeight - 10) / studentsOnPage));

  const bodyFont = Math.min(9.5, Math.max(6.8, targetRowH * 0.42));
  const rowPad = Math.min(4.5, Math.max(0.5, (targetRowH - bodyFont) / 2.5));

  const printableWidth = pageWidth - margin * 2;
  const nameColWidth = Math.min(135, Math.max(110, bodyFont * 13.5));
  const colsWidth = printableWidth - nameColWidth;

  const targetColW = isLandscape ? 14.5 : 13.5;
  const totalCols = Math.floor(colsWidth / targetColW);
  const colWidth = Number((colsWidth / totalCols - 1.5).toFixed(2));

  return {
    isLandscape,
    pageWidth,
    pageHeight,
    margin,
    nameColWidth,
    totalCols,
    colWidth,
    bodyFont,
    rowPad
  };
}

export async function previewBlankLists(lists: ClassList[], title: string) {
  const groups = lists.filter(list => list.students.length);
  if (!groups.length) return toast('Öğrenci bulunamadı.');
  const largest = Math.max(...groups.map(list => list.students.length));
  const layout = computeBlankLayout(largest);
  const content = groups.map((group, index) => ({
    stack: blankSection(group, layout),
    pageBreak: index ? 'before' : undefined
  }));
  await previewPdf({
    pageSize: 'A4',
    pageOrientation: layout.isLandscape ? 'landscape' : 'portrait',
    pageMargins: [layout.margin, layout.margin, layout.margin, layout.margin],
    defaultStyle: { font: 'Roboto', fontSize: layout.bodyFont, color: '#0f172a' },
    content
  }, `yoklama-yedek-${safeFileName(title)}.pdf`);
}

function blankSection(classList: ClassList, layout: ReturnType<typeof computeBlankLayout>) {
  const sortedStudents = [...classList.students].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
  );
  const h1 = [
    { text: 'ÖĞRENCİ ADI SOYADI', bold: true, fontSize: layout.bodyFont, margin: [2, 6, 0, 6], color: '#090909', fillColor: '#f4f4f5' },
    ...Array.from({ length: layout.totalCols }, () => ({ text: '', fillColor: '#ffffff', margin: [0, 10, 0, 10] }))
  ];

  const rows = sortedStudents.map((s, idx) => [
    { text: `${idx + 1}. ${formatTitleCaseTR(`${s.firstName || ''} ${s.lastName || ''}`)}`, fontSize: layout.bodyFont, bold: true, margin: [2, layout.rowPad, 0, layout.rowPad], color: '#0f172a' },
    ...Array.from({ length: layout.totalCols }, () => ({ text: '', margin: [0, layout.rowPad, 0, layout.rowPad] }))
  ]);

  return [
      {
        columns: [
          { width: '*', text: cleanListName(classList.name), fontSize: 9.0, bold: true, color: '#334155', margin: [0, 2, 0, 0] },
          { width: 'auto', text: `Basım: ${new Date().toLocaleDateString('tr-TR')}`, fontSize: 6.8, alignment: 'right', color: '#71717a' }
        ],
        margin: [0, 0, 0, 4]
      },
      {
        table: {
          headerRows: 1,
          widths: [layout.nameColWidth, ...Array(layout.totalCols).fill(layout.colWidth)],
          body: [h1, ...rows],
          dontBreakRows: true
        },
        layout: {
          hLineWidth: (i: number, node: { table: { body: unknown[]; widths: unknown[] } }) => (i === 0 || i === 1 || i === node.table.body.length ? 0.8 : 0.3),
          vLineWidth: (i: number, node: { table: { body: unknown[]; widths: unknown[] } }) => (i === 0 || i === 1 || i === node.table.widths.length ? 1.0 : 0.3),
          hLineColor: () => '#cbd5e1',
          vLineColor: () => '#cbd5e1',
          paddingLeft: () => 0.5,
          paddingRight: () => 0.5,
          paddingTop: () => 0,
          paddingBottom: () => 0
        }
      }
  ];
}
