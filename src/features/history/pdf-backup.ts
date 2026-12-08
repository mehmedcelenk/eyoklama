/**
 * Blank Backup Attendance PDF Engine (Yedek Yoklama Çizelgesi)
 * Vibecoding-Safe Native DOM Architecture
 * Ultra-dense matrix layout with blank date headers & rows for physical handwriting
 */

import type { FeatureContext, AttendanceRecord, AttendanceDetails, ClassList } from '../../data/models/types';
import {
  cleanListName,
  formatTitleCaseTR,
  normalizeStudentKey,
  safeFileName
} from '../../shared/formatters';
import { toast } from '../../shared/toast';
import { ensurePdfMake } from '../../shared/pdf-loader';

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
  const colWidth = Number((colsWidth / totalCols).toFixed(2));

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

/**
 * Generates and downloads blank master backup PDF with empty date slots and rows.
 */
export async function downloadMasterBlankPdf(
  items: AttendanceRecord[],
  titleLabel: string,
  context: FeatureContext
): Promise<void> {
  const pdfMake = await ensurePdfMake();
  const state = context.getState();
  const sortedItems = [...items].sort(
    (a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime()
  );

  const sessions: Array<{ h: AttendanceRecord; r: AttendanceDetails }> = [];
  const cacheCopy = { ...state.history.sessionDetailsCache };

  for (const h of sortedItems) {
    let r = cacheCopy[h.id];
    if (!r && h.entries) {
      r = { attendance: h, entries: h.entries };
      cacheCopy[h.id] = r;
    }
    if (r) sessions.push({ h, r });
  }
  context.setState({ history: { sessionDetailsCache: cacheCopy } });

  if (!sessions.length) {
    toast('Yoklama verisi bulunamadı.');
    return;
  }

  // Course names for top header label
  const classNamesSet = new Set<string>();
  sessions.forEach((sess) => {
    classNamesSet.add(cleanListName(sess.h.listName));
  });
  const courseNames = [...classNamesSet].sort((a, b) => a.localeCompare(b, 'tr'));

  // Collect all students across matching lists and sessions
  const studentMap = new Map<string, { normKey: string; name: string }>();

  state.classes.lists.forEach((l) => {
    const cName = cleanListName(l.name);
    if (classNamesSet.has(cName)) {
      l.students.forEach((s) => {
        const normKey = normalizeStudentKey(s.firstName, s.lastName, s.id);
        if (!studentMap.has(normKey)) {
          studentMap.set(normKey, {
            normKey,
            name: formatTitleCaseTR(`${s.firstName || ''} ${s.lastName || ''}`)
          });
        }
      });
    }
  });

  // Blank Backup PDF Rule (PLAN.md §6.3): ONLY `aktif` students appear on blank handwriting sheets.
  // (`state.classes.lists` contains only `aktif` students; fall back to `sessions` only if `lists` is empty)
  if (studentMap.size === 0) {
    sessions.forEach(({ r }) => {
      r.entries.forEach((e) => {
        const normKey = normalizeStudentKey(e.firstName, e.lastName, e.studentId);
        if (!studentMap.has(normKey)) {
          studentMap.set(normKey, {
            normKey,
            name: formatTitleCaseTR(`${e.firstName || ''} ${e.lastName || ''}`)
          });
        }
      });
    });
  }

  const allStudents = [...studentMap.values()].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (!allStudents.length) {
    toast('Öğrenci bulunamadı.');
    return;
  }

  const layout = computeBlankLayout(allStudents.length);

  // Single header row with Student Title and empty date writing cells
  const h1 = [
    { text: 'ÖĞRENCİ ADI SOYADI', bold: true, fontSize: layout.bodyFont, margin: [2, 6, 0, 6], color: '#090909', fillColor: '#f4f4f5' },
    ...Array(layout.totalCols).fill({ text: '', fillColor: '#ffffff', margin: [0, 10, 0, 10] })
  ];

  // Student rows with empty handwriting grid cells
  const rows = allStudents.map((s, idx) => [
    { text: `${idx + 1}. ${s.name}`, fontSize: layout.bodyFont, bold: true, margin: [2, layout.rowPad, 0, layout.rowPad], color: '#0f172a' },
    ...Array(layout.totalCols).fill({ text: '', margin: [0, layout.rowPad, 0, layout.rowPad] })
  ]);

  const doc = {
    pageSize: 'A4',
    pageOrientation: layout.isLandscape ? 'landscape' : 'portrait',
    pageMargins: [layout.margin, layout.margin, layout.margin, layout.margin],
    defaultStyle: { font: 'Roboto', fontSize: layout.bodyFont, color: '#0f172a' },
    header: (currentPage: number, pageCount: number) => {
      if (pageCount <= 1) return null;
      return {
        svg: `<svg width="24" height="110"><text x="12" y="55" transform="rotate(90 12,55)" font-family="Roboto" font-size="15" font-weight="bold" fill="#090909" text-anchor="middle">${currentPage}/${pageCount}. SAYFA</text></svg>`,
        absolutePosition: { x: layout.pageWidth - 24, y: 38 }
      };
    },
    content: [
      {
        columns: [
          {
            width: '*',
            text: courseNames.join(' • '),
            fontSize: 9.0,
            bold: true,
            color: '#334155',
            lineHeight: 1.25,
            margin: [0, 2, 8, 0]
          },
          {
            width: 'auto',
            text: `Basım: ${new Date().toLocaleDateString('tr-TR')}`,
            fontSize: 6.8,
            alignment: 'right',
            color: '#71717a',
            margin: [0, 2, 0, 0]
          }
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
          hLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? 0.8 : 0.3),
          vLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.widths.length ? 1.0 : 0.3),
          hLineColor: () => '#cbd5e1',
          vLineColor: () => '#cbd5e1',
          paddingLeft: () => 0.5,
          paddingRight: () => 0.5,
          paddingTop: () => 0,
          paddingBottom: () => 0
        }
      }
    ]
  };

  pdfMake.createPdf(doc).download(`yoklama-yedek-${safeFileName(titleLabel)}.pdf`);
  toast('Yedek yoklama çizelgesi indirildi.');
}

/**
 * Downloads a single class blank attendance sheet maximized for printing.
 */
export async function downloadClassBlankPdf(classList: ClassList): Promise<void> {
  const pdfMake = await ensurePdfMake();
  const sortedStudents = [...classList.students].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
  );
  if (!sortedStudents.length) {
    toast('Öğrenci bulunamadı.');
    return;
  }

  const layout = computeBlankLayout(sortedStudents.length);

  const h1 = [
    { text: 'ÖĞRENCİ ADI SOYADI', bold: true, fontSize: layout.bodyFont, margin: [2, 6, 0, 6], color: '#090909', fillColor: '#f4f4f5' },
    ...Array(layout.totalCols).fill({ text: '', fillColor: '#ffffff', margin: [0, 10, 0, 10] })
  ];

  const rows = sortedStudents.map((s, idx) => [
    { text: `${idx + 1}. ${formatTitleCaseTR(`${s.firstName || ''} ${s.lastName || ''}`)}`, fontSize: layout.bodyFont, bold: true, margin: [2, layout.rowPad, 0, layout.rowPad], color: '#0f172a' },
    ...Array(layout.totalCols).fill({ text: '', margin: [0, layout.rowPad, 0, layout.rowPad] })
  ]);

  const doc = {
    pageSize: 'A4',
    pageOrientation: layout.isLandscape ? 'landscape' : 'portrait',
    pageMargins: [layout.margin, layout.margin, layout.margin, layout.margin],
    defaultStyle: { font: 'Roboto', fontSize: layout.bodyFont, color: '#0f172a' },
    header: (currentPage: number, pageCount: number) => {
      if (pageCount <= 1) return null;
      return {
        svg: `<svg width="24" height="110"><text x="12" y="55" transform="rotate(90 12,55)" font-family="Roboto" font-size="15" font-weight="bold" fill="#090909" text-anchor="middle">${currentPage}/${pageCount}. SAYFA</text></svg>`,
        absolutePosition: { x: layout.pageWidth - 24, y: 38 }
      };
    },
    content: [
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
          hLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? 0.8 : 0.3),
          vLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.widths.length ? 1.0 : 0.3),
          hLineColor: () => '#cbd5e1',
          vLineColor: () => '#cbd5e1',
          paddingLeft: () => 0.5,
          paddingRight: () => 0.5,
          paddingTop: () => 0,
          paddingBottom: () => 0
        }
      }
    ]
  };

  pdfMake.createPdf(doc).download(`yoklama-yedek-${safeFileName(classList.name)}.pdf`);
  toast('Yedek yoklama çizelgesi indirildi.');
}
