/**
 * Setup Wizard Grid Selection Handlers (3-Mode Non-Destructive Row & Column Picking)
 * Extracted from wizard-actions.ts to keep files cleanly under 350 lines.
 * Thin Operator & Reporting Architecture
 */

import type { FeatureContext } from '../../data/index';
import { getPopulatedGridBounds } from './range-picker';
import type { SetupWizardState } from './wizard-manual-view';

export function syncRangeBoundsFromSelectedRows(wiz: SetupWizardState): void {
  if (wiz.selectedRows.size === 0) {
    wiz.startCell = null;
    wiz.endCell = null;
    return;
  }
  const rows = Array.from(wiz.selectedRows);
  const { lastCol } = getPopulatedGridBounds(wiz.previewGrid, 500);
  wiz.startCell = { row: Math.min(...rows), col: 0 };
  wiz.endCell = { row: Math.max(...rows), col: lastCol };
}

function toggleColumnRows(wiz: SetupWizardState, col: number, lastRow: number): void {
  const nonEmptyRows: number[] = [];
  for (let r = 0; r <= lastRow; r++) {
    if (String((wiz.previewGrid[r] || [])[col] ?? '').trim() !== '') {
      nonEmptyRows.push(r);
    }
  }
  if (!nonEmptyRows.length) return;
  const allSelected = nonEmptyRows.every((r) => wiz.selectedRows.has(r));
  for (const r of nonEmptyRows) {
    if (allSelected) wiz.selectedRows.delete(r);
    else wiz.selectedRows.add(r);
  }
}

/** Handles table mode toggles, row/col headers, and cell clicks without erasing prior picks. */
export async function handleWizardGridAction(
  action: string,
  ds: DOMStringMap,
  wiz: SetupWizardState,
  syncDom: () => void,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'wizard-set-row-mode' && (ds.mode === 'range' || ds.mode === 'single')) {
    wiz.rowPickMode = ds.mode;
    wiz.rangeAnchorRow = null;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-select-all-range') {
    syncDom();
    const { lastRow } = getPopulatedGridBounds(wiz.previewGrid, 500);
    wiz.usedSelectAll = true;
    wiz.rowPickMode = 'single'; // Clicking any row right after immediately excludes it
    wiz.rangeAnchorRow = null;
    for (let r = 0; r <= lastRow; r++) wiz.selectedRows.add(r);
    wiz.hasHeaderRow = true;
    syncRangeBoundsFromSelectedRows(wiz);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-reset-range') {
    wiz.selectedRows.clear();
    wiz.rangeAnchorRow = null;
    wiz.startCell = null;
    wiz.endCell = null;
    wiz.usedSelectAll = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-row-header' && ds.row !== undefined) {
    syncDom();
    const row = Number.parseInt(ds.row, 10);
    if (wiz.selectedRows.has(row)) wiz.selectedRows.delete(row);
    else wiz.selectedRows.add(row);
    wiz.rangeAnchorRow = null;
    syncRangeBoundsFromSelectedRows(wiz);
    if (!wiz.selectedRows.has(0)) wiz.hasHeaderRow = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-col-header' && ds.col !== undefined) {
    syncDom();
    const col = Number.parseInt(ds.col, 10);
    const { lastRow } = getPopulatedGridBounds(wiz.previewGrid, 500);
    toggleColumnRows(wiz, col, lastRow);
    wiz.rangeAnchorRow = null;
    syncRangeBoundsFromSelectedRows(wiz);
    if (!wiz.selectedRows.has(0)) wiz.hasHeaderRow = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-cell' && ds.row !== undefined) {
    syncDom();
    const row = Number.parseInt(ds.row, 10);
    if (wiz.rowPickMode === 'single') {
      if (wiz.selectedRows.has(row)) wiz.selectedRows.delete(row);
      else wiz.selectedRows.add(row);
      wiz.rangeAnchorRow = null;
    } else if (wiz.rangeAnchorRow === null) {
      wiz.rangeAnchorRow = row;
      wiz.selectedRows.add(row);
    } else {
      const minR = Math.min(wiz.rangeAnchorRow, row);
      const maxR = Math.max(wiz.rangeAnchorRow, row);
      for (let r = minR; r <= maxR; r++) wiz.selectedRows.add(r);
      wiz.rangeAnchorRow = null;
    }
    syncRangeBoundsFromSelectedRows(wiz);
    if (!wiz.selectedRows.has(0)) wiz.hasHeaderRow = false;
    await context.refresh();
    return true;
  }

  return false;
}
