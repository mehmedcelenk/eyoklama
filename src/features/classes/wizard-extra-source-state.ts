import type { SetupWizardState } from './wizard-manual-view';
import type { ExtraSourceDraft, ExtraSourceState } from './wizard-extra-source-types';

export function newExtraSourceDraft(): ExtraSourceDraft {
  return { phase: 'ask', fileId: '', fileName: '', mimeType: '', tabs: [], tabName: '', grid: [], startRow: null, endRow: null, hasHeader: false, primaryKeyCol: -1 };
}
export function ensureExtraSourceState(wiz: SetupWizardState): ExtraSourceState {
  if (!wiz.extraSources) wiz.extraSources = {
    originalGrid: wiz.previewGrid, originalEndCol: wiz.endCell?.col ?? 0, sources: [], draft: newExtraSourceDraft()
  };
  return wiz.extraSources;
}
export function clearExtraSources(wiz: SetupWizardState): void {
  if (!wiz.extraSources) return;
  wiz.previewGrid = wiz.extraSources.originalGrid;
  if (wiz.endCell) wiz.endCell.col = wiz.extraSources.originalEndCol;
  wiz.extraSources = undefined;
}

export function selectedPrimaryRows(wiz: SetupWizardState): number[] {
  if (wiz.selectedRows.size) return [...wiz.selectedRows].sort((a, b) => a - b)
    .filter((row) => !(wiz.hasHeaderRow && row === wiz.startCell?.row));
  if (!wiz.startCell || !wiz.endCell) return [];
  const start = Math.min(wiz.startCell.row, wiz.endCell.row);
  const end = Math.max(wiz.startCell.row, wiz.endCell.row);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
    .filter((row) => !(wiz.hasHeaderRow && row === start));
}
