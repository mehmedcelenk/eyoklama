import { advanceWizardState } from './wizard-advance';
import { createDefaultWizardState } from './wizard-default-state';
import { clearExtraSources } from './wizard-extra-source-state';
import { collectWizardLegacySessions } from './wizard-legacy';
import { syncWizardInputs } from './wizard-inputs';
/**
 * Setup Wizard Controller (`+ Yeni Yoklama Oluştur`)
 * Path A (9-Step 1-Question-Per-Screen Flow + Multi-Block Support + Ready Screen) & Path B (4-Step Manual/Paste)
 * Thin Operator & Reporting Architecture
 */

import {
  type FeatureContext,
  XLSX_MIME,
  createTemporarySheetCopyFromXlsx,
  deleteTemporaryDriveFile,
  getSourceSheetTabs,
  readSheetGridRange
} from '../../data/index';
import { toast } from '../../shared/toast';
import {
  activateAndLoadNotebook,
  discoverAndLoadInitialNotebooks,
  handleConnectSharedNotebook
} from './notebook-connect';
import {
  type CandidateRosterItem,
  buildMappedCandidateRoster,
  validateCandidateRoster
} from './wizard-model';
import { executeCreateNotebook } from './wizard-submit';
import { type SetupWizardState, renderSetupWizardHtml } from './wizard-view';

export { renderSetupWizardHtml, activateAndLoadNotebook, discoverAndLoadInitialNotebooks, handleConnectSharedNotebook };


let wizardState: SetupWizardState = createDefaultWizardState();

export function getWizardState(): SetupWizardState {
  return wizardState;
}

export function cleanupWizardTempSheet(accessToken?: string): void {
  if (wizardState.tempConvertedSheetId && accessToken) {
    const tempId = wizardState.tempConvertedSheetId;
    wizardState.tempConvertedSheetId = '';
    void deleteTemporaryDriveFile(accessToken, tempId);
  }
}

export function resetWizardState(accessToken?: string): void {
  cleanupWizardTempSheet(accessToken);
  wizardState = createDefaultWizardState();
}

export function syncDOMInputsToWizardState(): void {
  syncWizardInputs(wizardState);
}

export async function loadSourceTabForRangePick(tabName: string, context: FeatureContext): Promise<void> {
  const token = context.getState().session.accessToken;
  const readableId = wizardState.tempConvertedSheetId || wizardState.sourceFileId;
  if (!token || !readableId || !tabName) return;

  wizardState.isBusy = true;
  wizardState.errorMsg = '';
  wizardState.selectedTabName = tabName;
  await context.refresh();

  try {
    const grid = await readSheetGridRange(token, readableId, tabName, 'A1:AZ2000');
    if (!grid.length) throw new Error('Seçilen sayfa boş görünüyor.');
    wizardState.previewGrid = grid;
    wizardState.usedSelectAll = false;
    wizardState.rowPickMode = 'range';
    wizardState.rangeAnchorRow = null;
    wizardState.selectedRows.clear();
    wizardState.startCell = null;
    wizardState.endCell = null;
    wizardState.hasHeaderRow = false;
    wizardState.excludedRowKeys.clear();
    wizardState.step = 5;
  } catch (err) {
    wizardState.errorMsg = err instanceof Error ? err.message : 'Sayfa okunamadı.';
  } finally {
    wizardState.isBusy = false;
  }
}

export async function handlePickedSourceSheet(
  picked: { id: string; name: string; mimeType: string },
  context: FeatureContext
): Promise<void> {
  const token = context.getState().session.accessToken;
  cleanupWizardTempSheet(token);

  wizardState.path = 'pathA';
  wizardState.sourceFileId = picked.id;
  wizardState.sourceFileName = picked.name;
  wizardState.sourceMimeType = picked.mimeType;
  wizardState.errorMsg = '';
  if (!wizardState.notebookName) {
    wizardState.notebookName = picked.name.replace(/\.xlsx$/i, '').replace(/^eYoklama\s*[—-]\s*/i, '');
  }

  wizardState.isBusy = true;
  await context.refresh();

  try {
    if (picked.mimeType === XLSX_MIME) {
      wizardState.tempConvertedSheetId = await createTemporarySheetCopyFromXlsx(token, picked.id, picked.name);
    }
    const readableId = wizardState.tempConvertedSheetId || picked.id;
    const tabs = await getSourceSheetTabs(token, readableId);
    if (!tabs.length) throw new Error('Seçilen dosyada görünür bir sayfa bulunamadı.');
    wizardState.sourceTabs = tabs;
    if (tabs.length === 1) {
      await loadSourceTabForRangePick(tabs[0]!.title, context);
    } else {
      wizardState.selectedTabName = tabs[0]!.title;
      wizardState.isBusy = false;
      wizardState.step = 4;
    }
  } catch (err) {
    wizardState.isBusy = false;
    wizardState.errorMsg = err instanceof Error ? err.message : 'Dosya okunamadı.';
  }
}

export function buildCurrentPathACandidates(): CandidateRosterItem[] {
  const defaultGroup = wizardState.fixedGroupName || wizardState.notebookName || 'Grup 1';
  if (!wizardState.startCell || !wizardState.endCell) return [];
  return buildMappedCandidateRoster({
    grid: wizardState.previewGrid,
    startCell: wizardState.startCell,
    endCell: wizardState.endCell,
    hasHeaderRow: wizardState.hasHeaderRow,
    includeBottomRows: wizardState.includeBottomRows,
    studentNoCol: wizardState.studentNoCol,
    firstNameCol: wizardState.firstNameCol,
    lastNameCol: wizardState.nameMode === 'split' ? wizardState.lastNameCol : undefined,
    labelCol: wizardState.labelCol >= 0 ? wizardState.labelCol : undefined,
    groupCol: wizardState.groupMode === 'column' ? wizardState.groupCol : undefined,
    fixedGroupName: wizardState.groupMode === 'fixed' ? defaultGroup : undefined,
    excludedRowKeys: wizardState.excludedRowKeys,
    selectedRows: wizardState.selectedRows.size > 0 ? wizardState.selectedRows : undefined
  });
}

export function stageCurrentBlockAndPickAnother(): void {
  syncDOMInputsToWizardState();
  wizardState.errorMsg = '';
  const candidates = buildCurrentPathACandidates();
  const validation = validateCandidateRoster(candidates);
  if (!validation.isValid) {
    wizardState.errorMsg = validation.errorMessage || 'Geçerli öğrenci satırı bulunamadı.';
    return;
  }

  const blockGroupName = wizardState.fixedGroupName || wizardState.notebookName || `Yoklama ${wizardState.stagedBlocks.length + 1}`;
  wizardState.stagedBlocks.push({
    id: `blk_${Date.now()}_${wizardState.stagedBlocks.length}`,
    groupName: blockGroupName,
    items: validation.activeItems, groupMode: wizardState.groupMode, generatedIds: wizardState.studentNoCol < 0, legacySessions: collectWizardLegacySessions(wizardState)
  });

  clearExtraSources(wizardState);
  wizardState.fixedGroupName = '';
  wizardState.currentBlockGroupName = '';
  wizardState.usedSelectAll = false;
  wizardState.rowPickMode = 'range';
  wizardState.rangeAnchorRow = null;
  wizardState.selectedRows.clear();
  wizardState.startCell = null;
  wizardState.endCell = null;
  wizardState.excludedRowKeys.clear();
  wizardState.showExcludeList = false;
  wizardState.extrasPhase = 'ask';
  wizardState.extrasExpanded = false;
  wizardState.importLegacyHistory = false; wizardState.legacyHistoryCols.clear();
  wizardState.step2Phase = 'name';
  wizardState.step = 2;
  toast(`"${blockGroupName}" eklendi. Sıradaki yoklamaya ad ver.`);
}

export async function advanceWizardStep(_context: FeatureContext): Promise<void> {
  advanceWizardState(wizardState, syncDOMInputsToWizardState, buildCurrentPathACandidates);
}

export async function submitCreateNotebook(context: FeatureContext): Promise<void> {
  syncDOMInputsToWizardState();
  const candidates = wizardState.path === 'pathA' ? buildCurrentPathACandidates() : [];
  await executeCreateNotebook(wizardState, context, candidates, () => {
    cleanupWizardTempSheet(context.getState().session.accessToken);
  });
}
