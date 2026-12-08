/**
 * Master Range PDF Generation Engine
 * Vibecoding-Safe Native DOM Architecture
 * Ultra-dense matrix layout for maximum column & row efficiency on A4 paper
 */

import type { FeatureContext, AttendanceRecord, AttendanceDetails } from '../../data/models/types';
import {
  cleanListName,
  formatTitleCaseTR,
  normalizeStudentKey,
  safeFileName
} from '../../shared/formatters';
import { pdfStackedDate } from '../../shared/date';
import { toast } from '../../shared/toast';
import { ensurePdfMake } from '../../shared/pdf-loader';

/**
 * Extracts a prominent, clean date/range label according to period scale:
 * - Daily: "3 EKİM ÇARŞAMBA 2026"
 * - Weekly: "EKİM 2026 2. HAFTASI"
 * - Monthly ongoing: "1-19 EKİM 2026"
 * - Monthly finished: "EKİM 2026"
 */
function extractProminentDateLabel(
  sessions: Array<{ h: AttendanceRecord }>,
  groupingMode: string,
  fallback: string
): string {
  if (!sessions.length || !sessions[0]) return fallback;
  const fD = new Date(sessions[0].h.takenAt);
  const lastSess = sessions[sessions.length - 1] || sessions[0];
  const lD = new Date(lastSess.h.takenAt);

  // Daily scale
  if (groupingMode === 'day' || fD.toDateString() === lD.toDateString()) {
    const weekday = fD.toLocaleDateString('tr-TR', { weekday: 'long' }).toLocaleUpperCase('tr-TR');
    return `${fD.getDate()} ${fD.toLocaleDateString('tr-TR', { month: 'long' }).toLocaleUpperCase('tr-TR')} ${weekday} ${fD.getFullYear()}`;
  }

  // Weekly scale (within 7 days)
  const diffDays = Math.ceil(Math.abs(lD.getTime() - fD.getTime()) / (1000 * 60 * 60 * 24));
  if (groupingMode === 'week' || diffDays <= 7) {
    const month = fD.toLocaleDateString('tr-TR', { month: 'long' }).toLocaleUpperCase('tr-TR');
    return `${month} ${fD.getFullYear()} ${Math.ceil(fD.getDate() / 7)}. HAFTASI`;
  }

  // Monthly / multi-day scale
  const now = new Date();
  const fMonth = fD.toLocaleDateString('tr-TR', { month: 'long' }).toLocaleUpperCase('tr-TR');
  const lMonth = lD.toLocaleDateString('tr-TR', { month: 'long' }).toLocaleUpperCase('tr-TR');
  const year = lD.getFullYear();

  if (fMonth === lMonth && fD.getFullYear() === lD.getFullYear()) {
    const isOngoing = now.getFullYear() === year && now.getMonth() === lD.getMonth();
    return isOngoing ? `1-${lD.getDate()} ${lMonth} ${year}` : `${lMonth} ${year}`;
  }

  return `${fD.getDate()} ${fMonth} – ${lD.getDate()} ${lMonth} ${year}`;
}

/**
 * Creates course header cell: all vertical if any exceeds width, else all horizontal.
 */
function makeCourseHeaderCell(name: string, spanCols: number, colWidth: number, allVertical: boolean) {
  const cellW = Math.max(6, spanCols * colWidth - 1);
  if (allVertical) {
    const fs = Math.min(6.8, Math.max(5.0, 52 / (name.length * 0.75)));
    const esc = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return {
      colSpan: spanCols,
      alignment: 'center',
      fillColor: '#ebebeb',
      svg: `<svg width="${cellW}" height="54"><text x="-27" y="${cellW / 2 + 2}" transform="rotate(-90)" font-family="Roboto" font-size="${fs.toFixed(1)}" font-weight="bold" fill="#090909" text-anchor="middle">${esc}</text></svg>`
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

  // 1) Group classes cleanly by normalized list name
  const classMap = new Map<string, { groupKey: string; listName: string; items: typeof sessions }>();
  sessions.forEach((sess) => {
    const cleanName = cleanListName(sess.h.listName);
    const groupKey = cleanName.toLocaleUpperCase('tr-TR');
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

  // 2) Collect all students across matching lists and sessions
  const studentMap = new Map<
    string,
    { normKey: string; ids: Set<string>; name: string; listKeys: Set<string> }
  >();

  state.classes.lists.forEach((l) => {
    const cName = cleanListName(l.name).toLocaleUpperCase('tr-TR');
    if (classGroups.some((cg) => cg.groupKey === cName)) {
      l.students.forEach((s) => {
        const normKey = normalizeStudentKey(s.firstName, s.lastName, s.id);
        if (!studentMap.has(normKey)) {
          studentMap.set(normKey, {
            normKey,
            ids: new Set(s.id ? [s.id] : []),
            name: formatTitleCaseTR(`${s.firstName || ''} ${s.lastName || ''}`),
            listKeys: new Set([cName])
          });
        } else {
          if (s.id) studentMap.get(normKey)!.ids.add(s.id);
          studentMap.get(normKey)!.listKeys.add(cName);
        }
      });
    }
  });

  sessions.forEach(({ r, h }) => {
    const cName = cleanListName(h.listName).toLocaleUpperCase('tr-TR');
    r.entries.forEach((e) => {
      const normKey = normalizeStudentKey(e.firstName, e.lastName, e.studentId);
      if (!studentMap.has(normKey)) {
        studentMap.set(normKey, {
          normKey,
          ids: new Set(e.studentId ? [e.studentId] : []),
          name: formatTitleCaseTR(`${e.firstName || ''} ${e.lastName || ''}`),
          listKeys: new Set([cName])
        });
      } else {
        if (e.studentId) studentMap.get(normKey)!.ids.add(e.studentId);
        studentMap.get(normKey)!.listKeys.add(cName);
      }
    });
  });

  const allStudents = [...studentMap.values()].sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  if (!allStudents.length) {
    toast('Öğrenci bulunamadı.');
    return;
  }

  // 3) Adaptive orientation (fit portrait first) & ultra-dense column scaling
  const totalCols = sessions.length;
  const canFitPortrait = Math.floor((563.28 - 110) / totalCols) >= 11;
  const isLandscape = !canFitPortrait;
  const pageWidth = isLandscape ? 841.89 : 595.28;
  const printableWidth = pageWidth - 32; // 8 left margin + 24 right margin
  const nameColWidth = isLandscape ? (totalCols > 55 ? 105 : 120) : 110;
  const colWidth = Math.max(7.5, Math.min(totalCols > 15 ? 13 : 18, Number(((printableWidth - nameColWidth) / totalCols).toFixed(2))));

  const N = allStudents.length;
  let bodyFont = 7.2;
  let markFont = 8.0;
  let sessionFont = 5.5;
  let rowPad = 0.8;

  if (N <= 20) {
    bodyFont = 8.0; markFont = 8.8; sessionFont = 5.8; rowPad = 1.2;
  } else if (N <= 45) {
    bodyFont = 6.4; markFont = 7.2; sessionFont = 5.2; rowPad = 0.4;
  } else {
    bodyFont = 5.4; markFont = 6.2; sessionFont = 4.8; rowPad = 0.1;
  }
  if (colWidth < 10) {
    markFont = Math.min(markFont, Math.max(5.5, colWidth * 0.72));
    sessionFont = Math.min(sessionFont, Math.max(4.0, colWidth * 0.48));
  }

  // 4) Build table headers with vertical orientation check
  const anyVertical = classGroups.some((cg) => cg.listName.length * 4.8 > cg.items.length * colWidth - 4);
  const headerRow1: any[] = [
    { text: 'ÖĞRENCİ ADI SOYADI', rowSpan: 2, bold: true, fontSize: bodyFont, margin: anyVertical ? [2, 20, 0, 0] : [2, 4, 0, 0], color: '#090909', fillColor: '#f4f4f5' }
  ];
  const headerRow2: any[] = [{}];

  classGroups.forEach((cg) => {
    headerRow1.push(makeCourseHeaderCell(cg.listName, cg.items.length, colWidth, anyVertical));
    for (let k = 1; k < cg.items.length; k++) headerRow1.push({});

    cg.items.forEach((sess) => {
      headerRow2.push({
        text: pdfStackedDate(sess.h.takenAt),
        bold: true,
        fontSize: sessionFont,
        alignment: 'center',
        color: '#262626',
        fillColor: '#ffffff'
      });
    });
  });

  // 5) Build student rows
  const rows = allStudents.map((s, idx) => {
    const rowCells: any[] = [
      { text: `${idx + 1}. ${s.name}`, fontSize: bodyFont, bold: true, margin: [2, rowPad, 0, rowPad], color: '#0f172a' }
    ];

    classGroups.forEach((cg) => {
      cg.items.forEach(({ r }) => {
        const entry = r.entries.find((e) => {
          const ek = normalizeStudentKey(e.firstName, e.lastName, e.studentId);
          return ek === s.normKey || (e.studentId && s.ids.has(e.studentId));
        });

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

  // 6) Prominent Big Date Label in Top Right & Header Content
  const bigDateLabel = extractProminentDateLabel(sessions, state.history.groupingMode, titleLabel);

  const doc = {
    pageSize: 'A4',
    pageOrientation: isLandscape ? 'landscape' : 'portrait',
    pageMargins: [8, 8, 24, 8],
    defaultStyle: { font: 'Roboto', fontSize: bodyFont, color: '#0f172a' },
    header: (currentPage: number, pageCount: number) => {
      if (pageCount <= 1) return null;
      return {
        svg: `<svg width="24" height="110"><text x="12" y="55" transform="rotate(90 12,55)" font-family="Roboto" font-size="15" font-weight="bold" fill="#090909" text-anchor="middle">${currentPage}/${pageCount}. SAYFA</text></svg>`,
        absolutePosition: { x: pageWidth - 24, y: 38 }
      };
    },
    content: [
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                text: classGroups.map((cg) => cg.listName).join(' • '),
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
          hLineWidth: (i: number, node: any) => (i === 0 || i === 2 || i === node.table.body.length ? 0.8 : 0.2),
          vLineWidth: (i: number, node: any) => {
            if (i === 0 || i === 1 || i === node.table.widths.length || boundaryColIndices.has(i)) {
              return 1.2;
            }
            return 0.2;
          },
          hLineColor: () => '#cbd5e1',
          vLineColor: (i: number, node: any) => {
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
    ]
  };

  pdfMake.createPdf(doc).download(`yoklama-${safeFileName(bigDateLabel || titleLabel)}.pdf`);
  toast('PDF dosyası indirildi.');
}
