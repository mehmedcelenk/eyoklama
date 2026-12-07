import { getSourceSheetTabs, openGooglePicker, readSheetGridRange, withReadableSourceSheet, type FeatureContext } from '../../data/index';
import type { SetupWizardState } from './wizard-manual-view';
import { ensureExtraSourceState, newExtraSourceDraft, selectedPrimaryRows } from './wizard-extra-source-state';
import { formatSourceMatchProblems, mergeSourceGrid, SOURCE_COLUMN_WIDTH } from './source-grid-merge';

export async function handleExtraSourceAction(action: string, ds: DOMStringMap, wiz: SetupWizardState, context: FeatureContext): Promise<boolean> {
  if (wiz.step !== 5.5 || !action.startsWith('wizard-extra-')) return false;
  if (wiz.isBusy) return true;
  const extra = ensureExtraSourceState(wiz);
  const draft = extra.draft;
  const token = context.getState().session.accessToken;
  wiz.errorMsg = '';
  try {
    if (action === 'wizard-extra-done') {
      wiz.step = 8.5;
    } else if (action === 'wizard-extra-same-file') {
      const availableTabs = wiz.sourceTabs.filter(
        (t) => t.title !== wiz.selectedTabName && !extra.sources.some((s) => s.sourceFileId === wiz.sourceFileId && s.tabName === t.title)
      );
      if (!availableTabs.length) throw new Error('Bu dosyada seçilebilecek başka sayfa kalmadı.');
      Object.assign(draft, newExtraSourceDraft(), {
        fileId: wiz.sourceFileId,
        fileName: wiz.sourceFileName,
        mimeType: wiz.sourceMimeType,
        tabs: availableTabs,
        phase: 'tabs'
      });
    } else if (action === 'wizard-extra-pick') {
      wiz.isBusy = true;
      const pickPromise = openGooglePicker(token, 'select-source');
      await context.refresh();
      const picked = await pickPromise;
      if (picked) {
        wiz.isBusy = true;
        await context.refresh();
        const rawTabs = await withReadableSourceSheet(token, picked.id, picked.mimeType, (id) => getSourceSheetTabs(token, id));
        const tabs = rawTabs.filter(
          (t) => !(picked.id === wiz.sourceFileId && t.title === wiz.selectedTabName) &&
            !extra.sources.some((s) => s.sourceFileId === picked.id && s.tabName === t.title)
        );
        if (!tabs.length) throw new Error('Seçilen tabloda eklenebilecek başka görünür sayfa bulunamadı.');
        Object.assign(draft, newExtraSourceDraft(), { fileId: picked.id, fileName: picked.name, mimeType: picked.mimeType, tabs, phase: 'tabs' });
      } else {
        wiz.step = 8.5;
      }
    } else if (action === 'wizard-extra-tab' && ds.tabTitle) {
      if (!draft.tabs.some((t) => t.title === ds.tabTitle)) throw new Error('Seçilen sayfa bulunamadı.');
      wiz.isBusy = true;
      await context.refresh();
      draft.grid = await withReadableSourceSheet(token, draft.fileId, draft.mimeType, (id) => readSheetGridRange(token, id, ds.tabTitle!, 'A1:AZ2000'));
      if (!draft.grid.length) throw new Error('Seçilen sayfa boş.');
      draft.tabName = ds.tabTitle;
      draft.startRow = null;
      draft.endRow = null;
      draft.hasHeader = false;
      draft.phase = 'rows';
    } else if (action === 'wizard-extra-row' && ds.row !== undefined) {
      const row = Number(ds.row);
      if (!Number.isInteger(row) || row < 0 || row >= Math.min(draft.grid.length, 500)) throw new Error('Geçerli bir satır seçin.');
      if (draft.startRow === null || draft.endRow !== null) { draft.startRow = row; draft.endRow = null; draft.hasHeader = false; }
      else draft.endRow = row;
    } else if (action === 'wizard-extra-header') {
      draft.hasHeader = !draft.hasHeader;
    } else if (action === 'wizard-extra-rows-next' && draft.startRow !== null && draft.endRow !== null) {
      draft.phase = 'primary-key';
    } else if (action === 'wizard-extra-primary-key' && ds.col !== undefined) {
      const col = Number(ds.col);
      if (!Number.isInteger(col) || col < 0 || col >= SOURCE_COLUMN_WIDTH * (extra.sources.length + 1)) throw new Error('Geçerli bir sütun seçin.');
      draft.primaryKeyCol = col;
      draft.phase = 'additional-key';
    } else if (action === 'wizard-extra-additional-key' && ds.col !== undefined && draft.startRow !== null && draft.endRow !== null) {
      const col = Number(ds.col);
      if (!Number.isInteger(col) || col < 0 || col >= SOURCE_COLUMN_WIDTH) throw new Error('Geçerli bir sütun seçin.');
      const startRow = Math.min(draft.startRow, draft.endRow);
      const config = {
        sourceFileId: draft.fileId, sourceFileName: draft.fileName, sourceMimeType: draft.mimeType,
        tabName: draft.tabName, startRow, endRow: Math.max(draft.startRow, draft.endRow),
        hasHeaderRow: draft.hasHeader, primaryKeyCol: draft.primaryKeyCol, additionalKeyCol: col,
        outputStartCol: SOURCE_COLUMN_WIDTH * (extra.sources.length + 1),
        primaryKeyHeader: wiz.hasHeaderRow && wiz.startCell ? String(wiz.previewGrid[wiz.startCell.row]?.[draft.primaryKeyCol] ?? '').trim() || undefined : undefined,
        columnHeaders: draft.hasHeader ? (draft.grid[startRow] || []).slice(0, SOURCE_COLUMN_WIDTH).map((value) => String(value ?? '').trim()) : undefined
      };
      const rows = selectedPrimaryRows(wiz);
      const merged = mergeSourceGrid(wiz.previewGrid, rows, draft.grid, config, wiz.hasHeaderRow ? wiz.startCell?.row : undefined);
      if (merged.problems.length) throw new Error(formatSourceMatchProblems(merged.problems));
      if (!('grid' in merged) || !wiz.endCell) throw new Error('Seçilen aralık bulunamadı.');
      wiz.previewGrid = merged.grid;
      wiz.endCell = { ...wiz.endCell, col: config.outputStartCol + SOURCE_COLUMN_WIDTH - 1 };
      extra.sources.push(config);
      extra.draft = newExtraSourceDraft();
      wiz.step = 8.5;
    }
  } catch (err) {
    wiz.errorMsg = err instanceof Error ? err.message : 'Tablo okunamadı.';
  } finally {
    wiz.isBusy = false;
  }
  await context.refresh();
  return true;
}

export function goBackExtraSource(wiz: SetupWizardState): void {
  const draft = ensureExtraSourceState(wiz).draft;
  if (draft.phase === 'additional-key') draft.phase = 'primary-key';
  else if (draft.phase === 'primary-key') draft.phase = 'rows';
  else if (draft.phase === 'rows') draft.phase = 'tabs';
  else {
    ensureExtraSourceState(wiz).draft = newExtraSourceDraft();
    wiz.step = 8.5;
  }
}
