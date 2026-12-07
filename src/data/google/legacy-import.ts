/**
 * Legacy Attendance History Importer (`legacy-import.ts`)
 * Zero-schema-touch plugin (PLAN.md §8 Phase 2E):
 * Maps date/session columns and custom legacy symbols (e.g. `+ / Var / P` -> `+`, `- / Yok / A` -> `-`, `i / İzinli / R` -> `i`)
 * from a source sheet grid and appends them as standard attendance session columns to an eYoklama notebook.
 * Thin Operator & Reporting Architecture — Phase 2E
 */

import type { AttendanceSymbol, NotebookGroup } from '../models/types';
import { appendAttendanceSessionColumn } from './sheets-io';
import { columnIndexToLetter } from './sheets-matrix';

export interface LegacySymbolMapConfig {
  presentTokens: string[];
  absentTokens: string[];
  excusedTokens: string[];
  emptyDefault?: AttendanceSymbol | 'skip';
}

export interface LegacySessionColumnDraft {
  colIndex: number;
  columnLetter: string;
  rawHeader: string;
  normalizedHeader: string;
  marksByStudentNo: Record<string, AttendanceSymbol>;
}

export interface LegacyImportSummary {
  sessionsImported: number;
  totalExpandedColumns: number;
}

export const DEFAULT_LEGACY_SYMBOL_MAP: LegacySymbolMapConfig = {
  presentTokens: ['+', 'var', 'v', 'p', '1', 'evet', '✓', 'x'],
  absentTokens: ['-', 'yok', 'y', 'a', '0', 'hayır', 'hayir'],
  excusedTokens: ['i', 'izinli', 'izin', 'r', 'raporlu', 'm', 'mazeretli'],
  emptyDefault: 'skip'
};

/**
 * Parses comma-separated token strings into a normalized `LegacySymbolMapConfig`.
 */
export function buildLegacySymbolMapFromInputs(
  presentInput: string,
  absentInput: string,
  excusedInput: string,
  emptyDefault: AttendanceSymbol | 'skip' = 'skip'
): LegacySymbolMapConfig {
  const splitTokens = (raw: string, fallback: string[]): string[] => {
    const tokens = raw
      .split(',')
      .map((t) => t.trim().toLocaleLowerCase('tr-TR'))
      .filter(Boolean);
    return tokens.length ? tokens : fallback;
  };

  return {
    presentTokens: splitTokens(presentInput, DEFAULT_LEGACY_SYMBOL_MAP.presentTokens),
    absentTokens: splitTokens(absentInput, DEFAULT_LEGACY_SYMBOL_MAP.absentTokens),
    excusedTokens: splitTokens(excusedInput, DEFAULT_LEGACY_SYMBOL_MAP.excusedTokens),
    emptyDefault
  };
}

/**
 * Maps an arbitrary cell value from a legacy spreadsheet into `+`, `-`, `i`, or `null` (when unmapped/skipped).
 */
export function normalizeLegacyAttendanceCell(
  rawCell: string,
  symbolMap: LegacySymbolMapConfig = DEFAULT_LEGACY_SYMBOL_MAP
): AttendanceSymbol | null {
  const val = rawCell.trim().toLocaleLowerCase('tr-TR');
  if (!val) {
    return symbolMap.emptyDefault && symbolMap.emptyDefault !== 'skip'
      ? symbolMap.emptyDefault
      : null;
  }

  if (symbolMap.presentTokens.map((t) => t.toLocaleLowerCase('tr-TR')).includes(val)) {
    return '+';
  }
  if (symbolMap.excusedTokens.map((t) => t.toLocaleLowerCase('tr-TR')).includes(val)) {
    return 'i';
  }
  if (symbolMap.absentTokens.map((t) => t.toLocaleLowerCase('tr-TR')).includes(val)) {
    return '-';
  }
  return null;
}

/**
 * Normalizes a legacy date header (e.g. `22/11/2026`, `2026-11-22`, `22.11.2026`, `15.10.2026 Matematik`)
 * into the canonical year-inclusive eYoklama session header format (`22.11.2026 · 09:00`).
 */
export function normalizeLegacyDateHeader(rawHeader: string, fallbackIndex = 1): string {
  const clean = rawHeader.trim();
  if (!clean) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${dd}.${mm}.${now.getFullYear()} · 09:00 · Eski Ders ${fallbackIndex}`;
  }

  // Already in eYoklama `DD.MM.YYYY · HH:mm` format
  if (/^\d{1,2}\.\d{1,2}\.\d{4}\s*·/.test(clean)) {
    return clean;
  }

  // Match DD.MM.YYYY or DD/MM/YYYY or DD-MM-YYYY with optional trailing course/time
  const dmyMatch = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:\s+(.+))?$/.exec(clean);
  if (dmyMatch) {
    const dd = String(dmyMatch[1]).padStart(2, '0');
    const mm = String(dmyMatch[2]).padStart(2, '0');
    const yyyy = dmyMatch[3];
    const extra = (dmyMatch[4] || '').trim();
    return extra ? `${dd}.${mm}.${yyyy} · 09:00 · ${extra}` : `${dd}.${mm}.${yyyy} · 09:00`;
  }

  // Match ISO YYYY-MM-DD
  const ymdMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(.+))?$/.exec(clean);
  if (ymdMatch) {
    const yyyy = ymdMatch[1];
    const mm = String(ymdMatch[2]).padStart(2, '0');
    const dd = String(ymdMatch[3]).padStart(2, '0');
    const extra = (ymdMatch[4] || '').trim();
    return extra ? `${dd}.${mm}.${yyyy} · 09:00 · ${extra}` : `${dd}.${mm}.${yyyy} · 09:00`;
  }

  // Fallback: keep raw label appended to today's year so year filter never breaks
  const year = new Date().getFullYear();
  return `01.09.${year} · 09:00 · ${clean}`;
}

/**
 * Extracts legacy attendance sessions per group from a 2D source sheet grid
 * given the selected history column indices and symbol mapping configuration.
 */
export function extractLegacySessionsFromGrid(params: {
  grid: string[][];
  headerRowIndex: number;
  dataStartRowIndex: number;
  dataEndRowIndex: number;
  studentNoCol: number;
  groupCol?: number;
  fixedGroupName?: string;
  historyColIndices: number[];
  symbolMap?: LegacySymbolMapConfig;
  excludedRowKeys?: Set<string>;
  selectedRows?: ReadonlySet<number>;
  selectionEndRowIndex?: number;
}): Map<string, LegacySessionColumnDraft[]> {
  const {
    grid,
    headerRowIndex,
    dataStartRowIndex,
    dataEndRowIndex,
    studentNoCol,
    groupCol,
    fixedGroupName,
    historyColIndices,
    symbolMap = DEFAULT_LEGACY_SYMBOL_MAP,
    excludedRowKeys = new Set<string>()
  } = params;

  const headerRow = grid[headerRowIndex] || [];
  const sessionsByGroup = new Map<string, LegacySessionColumnDraft[]>();
  const fallbackGroup = (fixedGroupName || '').trim() || 'Genel Grup';

  for (let r = dataStartRowIndex; r <= Math.min(dataEndRowIndex, grid.length - 1); r++) {
    const rowKey = `row_${r + 1}`;
    if (excludedRowKeys.has(rowKey)) continue;
    if (params.selectedRows?.size && r <= (params.selectionEndRowIndex ?? dataEndRowIndex) && !params.selectedRows.has(r)) continue;

    const row = grid[r] || [];
    const studentNo = String(row[studentNoCol] ?? '').trim();
    if (!studentNo) continue;

    const groupName =
      (groupCol !== undefined && groupCol >= 0 ? String(row[groupCol] ?? '').trim() : '') ||
      fallbackGroup;

    let groupDrafts = sessionsByGroup.get(groupName);
    if (!groupDrafts) {
      groupDrafts = historyColIndices.map((colIdx, idx) => {
        const rawHeader = String(headerRow[colIdx] ?? '').trim();
        return {
          colIndex: colIdx,
          columnLetter: columnIndexToLetter(colIdx),
          rawHeader,
          normalizedHeader: normalizeLegacyDateHeader(rawHeader, idx + 1),
          marksByStudentNo: {}
        };
      });
      sessionsByGroup.set(groupName, groupDrafts);
    }

    historyColIndices.forEach((colIdx, draftIdx) => {
      const rawCell = String(row[colIdx] ?? '');
      const normalizedMark = normalizeLegacyAttendanceCell(rawCell, symbolMap);
      if (normalizedMark) {
        groupDrafts![draftIdx]!.marksByStudentNo[studentNo] = normalizedMark;
      }
    });
  }

  // Filter out completely empty session columns for each group
  for (const [grpName, drafts] of sessionsByGroup.entries()) {
    sessionsByGroup.set(
      grpName,
      drafts.filter((d) => Object.keys(d.marksByStudentNo).length > 0)
    );
  }

  return sessionsByGroup;
}

/**
 * Appends extracted legacy attendance sessions into an existing eYoklama spreadsheet
 * using the standard `appendAttendanceSessionColumn` engine (including `+50` auto column expansion).
 */
export async function importLegacySessionsIntoNotebook(
  accessToken: string,
  spreadsheetId: string,
  groups: NotebookGroup[],
  sessionsByGroup: Map<string, LegacySessionColumnDraft[]>
): Promise<LegacyImportSummary> {
  let sessionsImported = 0;
  let totalExpandedColumns = 0;

  for (const grp of groups) {
    const drafts = sessionsByGroup.get(grp.name) || [];
    let runningHeaders = [...(grp.sessionHeaders || [])];
    let runningCols = [...(grp.sessionColumns || [])];
    let runningTotalCols = grp.totalColumns ?? 26;

    for (const draft of drafts) {
      const res = await appendAttendanceSessionColumn(accessToken, {
        spreadsheetId,
        group: {
          ...grp,
          sessionHeaders: runningHeaders,
          sessionColumns: runningCols,
          totalColumns: runningTotalCols
        },
        headerTitle: draft.normalizedHeader,
        teacherNote: 'Eski Yoklama Aktarımı',
        marksByStudentNo: draft.marksByStudentNo,
        missingMark: ''
      });

      runningHeaders = [...runningHeaders, draft.normalizedHeader];
      runningCols = [...runningCols, { ...draft.marksByStudentNo }];
      runningTotalCols += res.expandedColumnsBy;
      totalExpandedColumns += res.expandedColumnsBy;
      sessionsImported++;
    }

    grp.sessionHeaders = runningHeaders;
    grp.sessionColumns = runningCols;
    grp.totalColumns = runningTotalCols;
  }

  return { sessionsImported, totalExpandedColumns };
}
