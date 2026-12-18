import { cancelledHeader } from './last-attendance';
/**
 * Google Sheets Matrix I/O Engine
 * Handles Source Sheet preview/reading, eYoklama notebook parsing, attendance session writing,
 * and automatic +50 column expansion (`appendDimension`) with strict `+ / - / i` rules.
 * Thin Operator & Reporting Architecture — Phase 2B
 */

import type {
  AttendanceSymbol,
  NotebookGroup,
  NotebookMeta,
  NotebookStudent,
  StudentState
} from '../models/types';
import {
  META_TAB_TITLE,
  SHEETS_API_BASE,
  SUMMARY_TAB_TITLE,
  YOKLAMA_METADATA_KEY,
  columnIndexToLetter,
  escapeSheetTabForFormula
} from './sheets-matrix';

export { columnIndexToLetter };
export * from './sheets-errors';
export * from './sheets-append';

export interface SourceSheetTabInfo {
  sheetId: number;
  title: string;
  rowCount: number;
  columnCount: number;
}

export interface LoadedNotebookData {
  spreadsheetId: string;
  title: string;
  meta: NotebookMeta | null;
  groups: NotebookGroup[];
}

interface RawSheetInfo {
  properties?: {
    sheetId?: number;
    title?: string;
    hidden?: boolean;
    gridProperties?: { rowCount?: number; columnCount?: number };
  };
  developerMetadata?: Array<{ metadataKey?: string; metadataValue?: string }>;
}

interface RawSpreadsheetResponse {
  spreadsheetId?: string;
  properties?: { title?: string };
  sheets?: RawSheetInfo[];
}

/**
 * Lists all visible tabs in a source Google Sheet (for Step 2 of the Setup Wizard).
 */
export async function getSourceSheetTabs(
  accessToken: string,
  spreadsheetId: string
): Promise<SourceSheetTabInfo[]> {
  const url = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}`);
  url.searchParams.set('fields', 'sheets(properties(sheetId,title,hidden,gridProperties))');

  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) {
    throw new Error('Kaynak Google E-Tablosunun sekmeleri okunamadı.');
  }

  const data = (await response.json()) as RawSpreadsheetResponse;
  return (data.sheets || [])
    .filter((s) => !s.properties?.hidden && Boolean(s.properties?.title))
    .map((s) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title || 'Sekme',
      rowCount: s.properties?.gridProperties?.rowCount ?? 1000,
      columnCount: s.properties?.gridProperties?.columnCount ?? 26
    }));
}

/**
 * Reads a 2D cell grid from a source sheet tab (e.g. first 30 rows for visual range selection).
 */
export async function readSheetGridRange(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  a1Range = 'A1:Z30'
): Promise<string[][]> {
  const fullRange = `'${escapeSheetTabForFormula(tabName)}'!${a1Range}`;
  const url = `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(fullRange)}`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) {
    throw new Error(`"${tabName}" sekmesindeki hücre aralığı (${a1Range}) okunamadı.`);
  }

  const data = (await response.json()) as { values?: string[][] };
  return (data.values || []).map((row) => row.map((cell) => String(cell ?? '')));
}

/**
 * Loads an eYoklama notebook's `_eYoklamaMeta`, attendance group tabs (matched via `DeveloperMetadata`),
 * active & passive student rows, and existing session headers.
 */
export async function loadEYoklamaNotebook(
  accessToken: string,
  spreadsheetId: string
): Promise<LoadedNotebookData> {
  const metaUrl = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}`);
  metaUrl.searchParams.set(
    'fields',
    'spreadsheetId,properties(title),sheets(properties(sheetId,title,hidden,gridProperties),developerMetadata)'
  );

  const metaResp = await fetch(metaUrl.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!metaResp.ok) {
    throw new Error('eYoklama defteri Google Sheets üzerinden yüklenemedi.');
  }

  const sheetMeta = (await metaResp.json()) as RawSpreadsheetResponse;
  const allSheets = sheetMeta.sheets || [];
  const groupSheets = allSheets.filter((s) => {
    const title = s.properties?.title;
    return title && title !== SUMMARY_TAB_TITLE && title !== META_TAB_TITLE && !s.properties?.hidden;
  });

  const hasMetaTab = allSheets.some((s) => s.properties?.title === META_TAB_TITLE);
  const batchUrl = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchGet`);
  if (hasMetaTab) batchUrl.searchParams.append('ranges', `'${META_TAB_TITLE}'!A1:B10`);
  for (const gs of groupSheets) {
    batchUrl.searchParams.append('ranges', `'${escapeSheetTabForFormula(gs.properties?.title || '')}'!A1:ZZ1000`);
  }

  let valueRanges: Array<{ range?: string; values?: string[][] }> = [];
  if (hasMetaTab || groupSheets.length > 0) {
    const batchResp = await fetch(batchUrl.toString(), {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!batchResp.ok) throw new Error('eYoklama sekme verileri okunamadı.');
    const batchData = (await batchResp.json()) as { valueRanges?: Array<{ range?: string; values?: string[][] }> };
    valueRanges = batchData.valueRanges || [];
  }

  let parsedMeta: NotebookMeta | null = null;
  let rangeCursor = 0;

  if (hasMetaTab) {
    const metaRows = valueRanges[rangeCursor++]?.values || [];
    const jsonRow = metaRows.find((r) => r[0] === 'meta_json');
    if (jsonRow?.[1]) {
      try {
        parsedMeta = JSON.parse(jsonRow[1]) as NotebookMeta;
      } catch {
        parsedMeta = null;
      }
    }
  }

  const groups: NotebookGroup[] = groupSheets.map((gs, idx) => {
    const rows = valueRanges[rangeCursor++]?.values || [];
    const sessionHeaders = (rows[0] || []).slice(3).map(cell => {
      const title = String(cell ?? '').trim();
      return title.startsWith(cancelledHeader) ? '' : title;
    });
    const sessionColumns: Record<string, AttendanceSymbol>[] = sessionHeaders.map(() => ({}));
    const students: NotebookStudent[] = [];

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const studentNo = String(row[0] ?? '').trim();
      const fullName = String(row[1] ?? '').trim();
      if (!studentNo && !fullName) continue;
      const status: StudentState = String(row[2] ?? 'aktif').trim().toLowerCase() === 'pasif' ? 'pasif' : 'aktif';
      students.push({ studentNo, fullName, status });

      for (let sIdx = 0; sIdx < sessionHeaders.length; sIdx++) {
        const cellMark = String(row[3 + sIdx] ?? '').trim().toLowerCase();
        if (cellMark === '+' || cellMark === '-' || cellMark === 'i') {
          sessionColumns[sIdx]![studentNo] = cellMark as AttendanceSymbol;
        }
      }
    }

    const devMeta = (gs.developerMetadata || []).find((m) => m.metadataKey === YOKLAMA_METADATA_KEY);
    const sheetId = gs.properties?.sheetId ?? idx + 200;
    return {
      yoklamaId: devMeta?.metadataValue || `yoklama_${sheetId}`,
      sheetId,
      name: gs.properties?.title || `Grup ${idx + 1}`,
      students,
      sessionHeaders,
      sessionColumns,
      totalColumns: gs.properties?.gridProperties?.columnCount ?? 26
    };
  });

  return {
    spreadsheetId,
    title: sheetMeta.properties?.title || 'eYoklama Defteri',
    meta: parsedMeta,
    groups
  };
}

