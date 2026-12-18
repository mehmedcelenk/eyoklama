import { markLastAttendance } from './last-attendance';
import type { AttendanceSymbol, NotebookGroup } from '../models/types';
import { buildAttendanceColumnRules, columnIndexToLetter, escapeSheetTabForFormula, SHEETS_API_BASE } from './sheets-matrix';
import { UnauthorizedSheetError } from './sheets-errors';

export const AUTO_EXPAND_COLUMN_CHUNK = 50;

export interface AppendAttendanceSessionInput {
  spreadsheetId: string;
  group: NotebookGroup;
  headerTitle: string;
  teacherNote?: string;
  teacherEmail?: string;
  marksByStudentNo: Record<string, AttendanceSymbol>;
  missingMark?: '' | '-';
}

export interface AppendAttendanceSessionResult {
  columnIndex: number;
  columnLetter: string;
  expandedColumnsBy: number;
}

/**
 * Automatically expands a group tab by `+50` columns (`appendDimension`) when the next session column
 * reaches or exceeds `totalColumns`, and reapplies strict `+ / - / i` validation + conditional colors.
 */
export async function expandGroupColumnsIfNeeded(
  accessToken: string,
  spreadsheetId: string,
  sheetId: number,
  currentTotalColumns: number,
  targetColumnIndex: number,
  maxRowCount = 1000
): Promise<number> {
  if (targetColumnIndex < currentTotalColumns) return 0;

  const newEndColumn = currentTotalColumns + AUTO_EXPAND_COLUMN_CHUNK;
  const requests: Record<string, unknown>[] = [
    { appendDimension: { sheetId, dimension: 'COLUMNS', length: AUTO_EXPAND_COLUMN_CHUNK } },
    ...buildAttendanceColumnRules(sheetId, currentTotalColumns, newEndColumn, maxRowCount)
  ];

  const response = await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests })
  });
  if (response.status === 401) {
    throw new UnauthorizedSheetError();
  }
  if (!response.ok) {
    throw new Error('Yoklama sekmesi için yeni sütunlar (+50) genişletilemedi.');
  }
  return AUTO_EXPAND_COLUMN_CHUNK;
}

/**
 * Appends a new attendance session column (`Cols D+`) to a group tab:
 * - Auto-expands by `+50` columns if hitting the column limit.
 * - Writes year-inclusive header (`22.11.2026 · 09:15 · Matematik`) in Row 1.
 * - Writes `+`, `-`, or `i` for `aktif` students, leaves `pasif` students blank (`""`).
 */
export async function appendAttendanceSessionColumn(
  accessToken: string,
  input: AppendAttendanceSessionInput
): Promise<AppendAttendanceSessionResult> {
  const { spreadsheetId, group, headerTitle, teacherNote, marksByStudentNo } = input;
  const targetColumnIndex = 3 + (group.sessionHeaders?.length ?? 0);
  const currentTotalColumns = group.totalColumns ?? 26;

  const expandedColumnsBy = await expandGroupColumnsIfNeeded(
    accessToken,
    spreadsheetId,
    group.sheetId,
    currentTotalColumns,
    targetColumnIndex,
    Math.max(group.students.length + 200, 1000)
  );

  const colLetter = columnIndexToLetter(targetColumnIndex);
  const columnValues: string[][] = [
    [headerTitle.trim()],
    ...group.students.map((stu) => [stu.status === 'pasif' ? '' : (marksByStudentNo[stu.studentNo] ?? input.missingMark ?? '-')])
  ];

  if (input.teacherEmail?.trim()) {
    // İşaretler, öğretmen notu ve son kayıt kimliği aynı işlemde yazılır.
    const rows = columnValues.map(([value], index) => ({
      values: [{
        userEnteredValue: { stringValue: value || '' },
        ...(index === 0 ? { note: 'Yoklamayı Alan: ' + (teacherNote || input.teacherEmail) } : {})
      }]
    }));
    const updateCells = {
      start: { sheetId: group.sheetId, rowIndex: 0, columnIndex: targetColumnIndex },
      rows, fields: 'userEnteredValue,note'
    };
    const response = await fetch(SHEETS_API_BASE + '/' + encodeURIComponent(spreadsheetId) + ':batchUpdate', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + accessToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({requests: [
        { updateCells }, ...markLastAttendance(input.teacherEmail, group.sheetId, targetColumnIndex)
      ]})
    });
    if (response.status === 401) throw new UnauthorizedSheetError();
    if (!response.ok) throw new Error('Yoklama kaydedilemedi.');
    return { columnIndex: targetColumnIndex, columnLetter: colLetter, expandedColumnsBy };
  }

  const range = `'${escapeSheetTabForFormula(group.name)}'!${colLetter}1:${colLetter}${columnValues.length}`;
  const writeUrl = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`);
  writeUrl.searchParams.set('valueInputOption', 'RAW');

  const writeResp = await fetch(writeUrl.toString(), {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ range, majorDimension: 'ROWS', values: columnValues })
  });
  if (writeResp.status === 401) {
    throw new UnauthorizedSheetError();
  }
  if (!writeResp.ok) {
    throw new Error('Yoklama kaydı Google Sheets sütununa yazılamadı.');
  }

  if (teacherNote?.trim()) {
    await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            updateCells: {
              range: {
                sheetId: group.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: targetColumnIndex,
                endColumnIndex: targetColumnIndex + 1
              },
              rows: [{ values: [{ note: `Yoklamayı Alan: ${teacherNote.trim()}` }] }],
              fields: 'note'
            }
          }
        ]
      })
    });
  }

  return { columnIndex: targetColumnIndex, columnLetter: colLetter, expandedColumnsBy };
}
