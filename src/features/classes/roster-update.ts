/**
 * Controlled Roster Update & Diff Preview Controller
 * Implements Section 5 of PLAN.md:
 * - Remembers source file, tab, range, and column mappings (`Sütun Değiştir`, `Sütun Ekle`, `Tek Seferlik Öğrenci Ekle`)
 * - Safety checks (missing tab/column, empty/duplicate `ÖğrenciNo`, bulk loss guard)
 * - Itemized checkboxes for individual or bulk ("Tümünü Seç" / "Seçilenleri Uygula") approval
 *   including `pasif -> aktif` reactivation and `2A [pasif] -> 2B [aktif]` transfers.
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import {
  type FeatureContext,
  type RosterDiffItem,
  applyApprovedDiffToGroups,
  computeControlledRosterDiff,
  getSourceSheetTabs,
  readSheetGridRange,
  saveNotebooks,
  syncUpdatedGroupsToSheets,
  withReadableSourceSheet
} from '../../data/index';
import { toast } from '../../shared/toast';
import { syncNotebookGroupsIntoStore } from './notebook-connect';
import { extractRangeDataRows, normalizeCellRange, parseA1ToCellCoord } from './range-picker';
import { capturePrimaryHeaders, validatePrimaryHeaders } from './roster-primary-headers';
import { readAdditionalSourceColumns } from './roster-extra-sources';
import { persistValidatedMapping } from './roster-mapping-save';
import { mapSourceStudent } from './roster-source-map';
import {
  type RosterUpdateViewState,
  renderRosterUpdateModalHtml as renderModalView
} from './roster-update-view';

function createInitialRosterUpdateState(): RosterUpdateViewState {
  return {
    isOpen: false,
    mode: 'diff',
    isBusy: false,
    errorMsg: '',
    diffItems: [],
    diffSummary: null,
    selectedDiffIds: new Set<string>(),
    allowBulkLossOverride: false,
    mappingDraft: null
  };
}

let updateState: RosterUpdateViewState = createInitialRosterUpdateState();

export function getRosterUpdateState(): RosterUpdateViewState {
  return updateState;
}

export function resetRosterUpdateState(): void {
  updateState = createInitialRosterUpdateState();
}

export function renderRosterUpdateModalHtml(context: FeatureContext): string {
  return renderModalView(updateState, context);
}

export async function loadRosterDiffFromSource(
  context: FeatureContext,
  allowBulkLoss = false
): Promise<void> {
  if (updateState.isBusy) return;
  updateState.diffItems = [];
  updateState.diffSummary = null;
  updateState.selectedDiffIds.clear();
  updateState.mappingValidated = false;
  const state = context.getState();
  const token = state.session.accessToken;
  const activeId = state.classes.activeNotebookId;
  const notebook = (state.classes.notebooks || []).find((n) => n.fileId === activeId);
  const mapping = updateState.mappingDraft || notebook?.meta?.sourceMapping;

  if (!mapping || !mapping.sourceFileId) {
    updateState.errorMsg =
      'Bu defter için kayıtlı bir Kaynak Google Sheet eşleştirmesi bulunmuyor. "Tek Seferlik Öğrenci Ekle" ile doğrudan öğrenci ekleyebilirsiniz.';
    updateState.diffItems = [];
    return;
  }

  updateState.mappingDraft = { ...mapping };
  updateState.isBusy = true;
  updateState.errorMsg = '';
  await context.refresh();

  try {
    let grid = await withReadableSourceSheet(
      token,
      mapping.sourceFileId,
      mapping.sourceMimeType,
      async (readableSheetId) => {
        const tabs = await getSourceSheetTabs(token, readableSheetId);
        if (!tabs.some((t) => t.title === mapping.tabName)) {
          throw new Error(`Kaynak dosyada "${mapping.tabName}" sekmesi bulunamadı veya silinmiş.`);
        }
        return await readSheetGridRange(token, readableSheetId, mapping.tabName, 'A1:AZ2000');
      }
    );
    const startCoord = parseA1ToCellCoord(mapping.startCell);
    const endCoord = parseA1ToCellCoord(mapping.endCell);
    if (!startCoord || !endCoord || startCoord.row >= 2000 || endCoord.row >= 2000) {
      throw new Error('Kayıtlı satır aralığı geçersiz veya okunabilir sınırın dışında. Güncelleme durduruldu.');
    }
    const bounds = normalizeCellRange(startCoord, endCoord);
    const headerError = validatePrimaryHeaders(mapping, grid, bounds.startRow);
    if (headerError) throw new Error(headerError);
    grid = await readAdditionalSourceColumns(token, grid, mapping, bounds.startRow, bounds.endRow);

    const maxHeaderCols = Math.max(...grid.map((r) => r.length), 0);
    if (mapping.studentNoCol < 0) throw new Error('Kaynak listeyi güvenle güncellemek için öğrenci numarası sütunu seçin.');
    if ([mapping.studentNoCol, mapping.firstNameCol, mapping.lastNameCol, mapping.labelCol, mapping.groupCol].some((col) => col !== undefined && col >= maxHeaderCols)) {
      throw new Error('Kaynak dosyada eşleştirilen Öğrenci No veya Ad Soyad sütunu kaybolmuş. "Sütun Değiştir" ile güncelleyin.');
    }

    const endCol = Math.max(bounds.endCol, ...[mapping.studentNoCol, mapping.firstNameCol, mapping.lastNameCol, mapping.labelCol, mapping.groupCol].filter((col): col is number => col !== undefined && col >= 0));
    const rawRows = extractRangeDataRows(grid, { ...bounds, endCol }, mapping.hasHeaderRow, mapping.includeBottomRows);
    const sourceStudents = rawRows.map(({ sheetRowNumber, cells }) => ({
      ...mapSourceStudent(cells, mapping),
      rowNumber: sheetRowNumber
    }));

    const analysis = computeControlledRosterDiff(
      state.classes.groups || [],
      sourceStudents,
      allowBulkLoss
    );

    updateState.diffSummary = analysis.summary;
    if (!analysis.isSafe) {
      updateState.errorMsg = analysis.safetyError || 'Güvenlik denetimi başarısız oldu.';
    } else {
      updateState.mappingValidated = true;
      if (mapping.primaryHeaders) updateState.mappingDraft = { ...mapping, primaryHeaders: capturePrimaryHeaders(mapping, grid, bounds.startRow) };
      updateState.diffItems = analysis.items;
      updateState.selectedDiffIds = new Set(analysis.items.filter((i) => i.selectedByDefault).map((i) => i.id));
    }
  } catch (err) {
    updateState.errorMsg = err instanceof Error ? err.message : 'Kaynak dosya okunamadı.';
  } finally {
    updateState.isBusy = false;
  }
  await context.refresh();
}

export async function saveRosterSourceMapping(context: FeatureContext): Promise<void> {
  await persistValidatedMapping(context, updateState);
}

export async function applySelectedRosterDiff(context: FeatureContext): Promise<void> {
  if (updateState.isBusy || updateState.errorMsg) {
    toast('Önce kaynak listesini hatasız kontrol edin.');
    return;
  }
  const state = context.getState();
  const token = state.session.accessToken;
  const activeId = state.classes.activeNotebookId || '';
  const currentGroups = state.classes.groups || [];
  const notebooks = state.classes.notebooks || [];
  const activeNb = notebooks.find((n) => n.fileId === activeId);

  const approved = updateState.diffItems.filter((i) => updateState.selectedDiffIds.has(i.id));
  if (!approved.length) {
    toast('Uygulanacak en az 1 değişiklik seçin.');
    return;
  }

  updateState.isBusy = true;
  await context.refresh();

  try {
    const existingSheetIds = new Set(currentGroups.map((g) => g.sheetId));
    const updatedGroups = applyApprovedDiffToGroups(currentGroups, approved);
    const updatedMeta =
      activeNb?.meta && updateState.mappingDraft
        ? { ...activeNb.meta, sourceMapping: updateState.mappingDraft }
        : activeNb?.meta;

    await syncUpdatedGroupsToSheets(token, activeId, existingSheetIds, updatedGroups, updatedMeta);

    const nextNotebooks = notebooks.map((n) =>
      n.fileId === activeId ? { ...n, meta: updatedMeta } : n
    );
    saveNotebooks(nextNotebooks);
    syncNotebookGroupsIntoStore(updatedGroups, context, { notebooks: nextNotebooks });

    resetRosterUpdateState();
    toast(`${approved.length} öğrenci değişikliği onaylanarak uygulandı.`);
  } catch (err) {
    updateState.isBusy = false;
    updateState.errorMsg = err instanceof Error ? err.message : 'Değişiklikler uygulanamadı.';
  }
  await context.refresh();
}

export async function addOneTimeStudentDirectly(
  studentNo: string,
  fullName: string,
  groupName: string,
  context: FeatureContext
): Promise<void> {
  const cleanNo = studentNo.trim();
  const cleanName = fullName.trim();
  const cleanGroup = groupName.trim();

  if (!cleanNo || !cleanName || !cleanGroup) {
    toast('Öğrenci No, Ad Soyad ve Grup alanları zorunludur.');
    return;
  }

  const state = context.getState();
  const currentGroups = state.classes.groups || [];
  for (const g of currentGroups) {
    const activeMatch = g.students.find((s) => s.studentNo === cleanNo && s.status === 'aktif');
    if (activeMatch) {
      toast(`Öğrenci No (${cleanNo}) zaten ${g.name} grubunda aktif kayıtlı.`);
      return;
    }
  }

  const targetGrp = currentGroups.find((g) => g.name === cleanGroup);
  const hasPassiveSameGroup = targetGrp?.students.some(
    (s) => s.studentNo === cleanNo && s.status === 'pasif'
  );

  const singleItem: RosterDiffItem = {
    id: `onetime_${cleanNo}`,
    type: hasPassiveSameGroup ? 'reactivated' : 'added',
    studentNo: cleanNo,
    fullName: cleanName,
    groupName: cleanGroup,
    selectedByDefault: true
  };

  updateState.isBusy = true;
  await context.refresh();

  try {
    const existingSheetIds = new Set(currentGroups.map((g) => g.sheetId));
    const updatedGroups = applyApprovedDiffToGroups(currentGroups, [singleItem]);
    await syncUpdatedGroupsToSheets(
      state.session.accessToken,
      state.classes.activeNotebookId || '',
      existingSheetIds,
      updatedGroups
    );
    syncNotebookGroupsIntoStore(updatedGroups, context);
    resetRosterUpdateState();
    toast(`${cleanNo} · ${cleanName} (${cleanGroup}) deftere eklendi.`);
  } catch (err) {
    updateState.isBusy = false;
    updateState.errorMsg = err instanceof Error ? err.message : 'Öğrenci eklenemedi.';
  }
  await context.refresh();
}
