/**
 * Google Sheets Roster Sync Helper
 * Syncs updated `NotebookGroup[]` (Columns A, B, C), `Öğrenci Özeti`, and `_eYoklamaMeta`
 * without overwriting existing attendance session columns (`Cols D+`).
 */

import type { NotebookGroup, NotebookMeta } from '../models/types';
import {
  INITIAL_SHEET_COLUMN_COUNT,
  META_TAB_TITLE,
  SHEETS_API_BASE,
  SUMMARY_TAB_TITLE,
  buildGroupTabConfigRequests,
  buildSummarySheetRows,
  escapeSheetTabForFormula
} from './sheets-matrix';

async function ensureSummarySheetCapacityAndClear(
  accessToken: string,
  spreadsheetId: string,
  requiredRows: number
): Promise<void> {
  const metaUrl = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}`);
  metaUrl.searchParams.set('fields', 'sheets(properties(sheetId,title,gridProperties(rowCount)))');
  const metaResp = await fetch(metaUrl.toString(), { headers: { Authorization: `Bearer ${accessToken}` } });
  if (metaResp.ok) {
    const json = (await metaResp.json()) as {
      sheets?: Array<{ properties?: { sheetId?: number; title?: string; gridProperties?: { rowCount?: number } } }>;
    };
    const summary = (json.sheets || []).find((s) => s.properties?.title === SUMMARY_TAB_TITLE);
    const currentRows = summary?.properties?.gridProperties?.rowCount ?? 100;
    const summaryId = summary?.properties?.sheetId;
    if (summaryId !== undefined && requiredRows > currentRows) {
      await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{ appendDimension: { sheetId: summaryId, dimension: 'ROWS', length: requiredRows - currentRows + 50 } }]
        })
      });
    }
  }
  const clearRange = `'${escapeSheetTabForFormula(SUMMARY_TAB_TITLE)}'!A1:F`;
  await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(clearRange)}:clear`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
}

/**
 * Syncs updated `NotebookGroup[]` (Columns A, B, C in each group tab), `Öğrenci Özeti` COUNTIF formulas,
 * and `_eYoklamaMeta` back to Google Sheets without overwriting existing attendance columns (`Cols D+`).
 */
export async function syncUpdatedGroupsToSheets(
  accessToken: string,
  spreadsheetId: string,
  existingSheetIds: Set<number>,
  updatedGroups: NotebookGroup[],
  updatedMeta?: NotebookMeta | null
): Promise<void> {
  const newGroups = updatedGroups.filter((g) => !existingSheetIds.has(g.sheetId));
  if (newGroups.length > 0) {
    const addSheetRequests: Record<string, unknown>[] = [];
    for (const ng of newGroups) {
      addSheetRequests.push({
        addSheet: {
          properties: {
            sheetId: ng.sheetId,
            title: ng.name,
            gridProperties: {
              rowCount: Math.max(ng.students.length + 50, 200),
              columnCount: INITIAL_SHEET_COLUMN_COUNT,
              frozenRowCount: 1,
              frozenColumnCount: 2
            }
          }
        }
      });
      addSheetRequests.push(...buildGroupTabConfigRequests(ng.sheetId, ng.yoklamaId, ng.students.length));
    }

    const batchResp = await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests: addSheetRequests })
    });
    if (!batchResp.ok) {
      throw new Error('Yeni yoklama grubu sekmesi Google Sheets üzerinde oluşturulamadı.');
    }
  }

  const summaryRows = buildSummarySheetRows(updatedGroups);
  await ensureSummarySheetCapacityAndClear(accessToken, spreadsheetId, summaryRows.length);

  const valueData: Array<{ range: string; values: string[][] }> = [
    { range: `'${escapeSheetTabForFormula(SUMMARY_TAB_TITLE)}'!A1:F${summaryRows.length}`, values: summaryRows },
    ...updatedGroups.map((grp) => ({
      range: `'${escapeSheetTabForFormula(grp.name)}'!A1:C${grp.students.length + 1}`,
      values: [['ÖğrenciNo', 'İsimler', 'Durum'], ...grp.students.map((s) => [s.studentNo, s.fullName, s.status])]
    }))
  ];

  if (updatedMeta) {
    valueData.push({
      range: `'${META_TAB_TITLE}'!A1:B2`,
      values: [['key', 'value'], ['meta_json', JSON.stringify(updatedMeta)]]
    });
  }

  const valuesResp = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: valueData })
    }
  );
  if (!valuesResp.ok) {
    throw new Error('Güncellenen öğrenci listesi ve Öğrenci Özeti Google Sheets’e yazılamadı.');
  }
}
