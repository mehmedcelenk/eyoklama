import {
  buildLegacySymbolMapFromInputs,
  extractLegacySessionsFromGrid,
  importLegacySessionsIntoNotebook,
  type LegacySessionColumnDraft,
  type NotebookGroup
} from '../../data/index';
import { normalizeCellRange } from './range-picker';
import type { SetupWizardState } from './wizard-manual-view';

/** Snapshot each block before its source, mappings and selected rows are reset. */
export function collectWizardLegacySessions(wiz: SetupWizardState): Map<string, LegacySessionColumnDraft[]> {
  if (wiz.path !== 'pathA' || !wiz.importLegacyHistory || !wiz.legacyHistoryCols.size || !wiz.startCell || !wiz.endCell) return new Map();
  const bounds = normalizeCellRange(wiz.startCell, wiz.endCell);
  return extractLegacySessionsFromGrid({
    grid: wiz.previewGrid,
    headerRowIndex: bounds.startRow,
    dataStartRowIndex: wiz.hasHeaderRow ? bounds.startRow + 1 : bounds.startRow,
    dataEndRowIndex: wiz.includeBottomRows ? wiz.previewGrid.length - 1 : bounds.endRow,
    studentNoCol: wiz.studentNoCol,
    groupCol: wiz.groupMode === 'column' ? wiz.groupCol : undefined,
    fixedGroupName: wiz.groupMode === 'fixed' ? (wiz.fixedGroupName || wiz.notebookName) : undefined,
    historyColIndices: Array.from(wiz.legacyHistoryCols).sort((a, b) => a - b),
    symbolMap: buildLegacySymbolMapFromInputs(wiz.legacyPresentTokens, wiz.legacyAbsentTokens, wiz.legacyExcusedTokens),
    excludedRowKeys: wiz.excludedRowKeys,
    selectedRows: wiz.selectedRows,
    selectionEndRowIndex: bounds.endRow
  });
}

/** Bind snapshots to their final sheet names after duplicate-name resolution. */
export async function importWizardLegacySessions(
  token: string, spreadsheetId: string, groups: NotebookGroup[], sessions: LegacySessionColumnDraft[][]
): Promise<void> {
  const byFinalName = new Map<string, LegacySessionColumnDraft[]>();
  groups.forEach((group, index) => {
    const drafts = sessions[index];
    if (drafts?.length) byFinalName.set(group.name, drafts);
  });
  if (byFinalName.size) await importLegacySessionsIntoNotebook(token, spreadsheetId, groups, byFinalName);
}
