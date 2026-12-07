/**
 * Setup Wizard Notebook Creation & Legacy History Import Execution
 * Separated from setup-wizard.ts to comply with the 350-line file limit.
 */

import {
  INITIAL_SHEET_COLUMN_COUNT,
  type FeatureContext,
  type NotebookGroup,
  type SourceMappingConfig,
  type LegacySessionColumnDraft,
  createEYoklamaSpreadsheet,
  saveActiveNotebookId,
  saveNotebooks,
  syncUpdatedGroupsToSheets
} from '../../data/index';
import { toast } from '../../shared/toast';
import { syncNotebookGroupsIntoStore } from './notebook-connect';
import { normalizeCellRange } from './range-picker';
import {
  type CandidateRosterItem,
  groupValidatedCandidates,
  sortNotebookStudents,
  validateCandidateRoster
} from './wizard-model';
import { type SetupWizardState } from './wizard-view';
import { collectWizardLegacySessions, importWizardLegacySessions } from './wizard-legacy';
import { capturePrimaryHeaders } from './roster-primary-headers';
import { findGeneratedIdCollision } from './wizard-id-safety';
import { validateSourceMappingForCreation } from './wizard-source-safety';

interface NotebookCreationPayload {
  groups: Array<{ name: string; students: Array<{ studentNo: string; fullName: string; status: 'aktif' }> }>;
  sourceMapping?: SourceMappingConfig;
  legacyByGroup?: LegacySessionColumnDraft[][];
}

function deduplicateGroupNames(
  rawGroups: Array<{ name: string; students: Array<{ studentNo: string; fullName: string; status: 'aktif' }> }>
): Array<{ name: string; students: Array<{ studentNo: string; fullName: string; status: 'aktif' }> }> {
  const counts = new Map<string, number>();
  return rawGroups.map((g) => {
    const n = (counts.get(g.name) || 0) + 1;
    counts.set(g.name, n);
    return n === 1 ? g : { ...g, name: `${g.name} (${n})` };
  });
}

export function buildCreationPayload(
  wiz: SetupWizardState,
  currentCandidates: CandidateRosterItem[]
): { payload?: NotebookCreationPayload; error?: string } {
  if (wiz.path === 'pathA') {
    const safetyError = validateSourceMappingForCreation(wiz);
    if (safetyError) return { error: safetyError };
    if (findGeneratedIdCollision(wiz, currentCandidates)) {
      return { error: 'Farklı yoklamalardaki otomatik kimlikler çakışıyor. Öğrenci numarası seçin veya yoklamaları ayrı tablolar olarak oluşturun.' };
    }
    const legacyByGroup: LegacySessionColumnDraft[][] = [];
    const blockGroups: Array<{ name: string; students: Array<{ studentNo: string; fullName: string; status: 'aktif' }> }> = [];

    for (const blk of wiz.stagedBlocks) {
      const check = validateCandidateRoster(blk.items);
      if (!check.isValid) {
        return { error: `"${blk.groupName}" listesinde hata var: ${check.errorMessage}` };
      }
      const normalizedItems =
        (blk.groupMode || wiz.groupMode) === 'fixed'
          ? check.activeItems.map((i) => ({ ...i, groupName: blk.groupName }))
          : check.activeItems;
      for (const grp of groupValidatedCandidates(normalizedItems, wiz.sortMode)) {
        blockGroups.push({ name: grp.name, students: grp.students.map((s) => ({ ...s, status: 'aktif' as const })) });
        legacyByGroup.push(blk.legacySessions?.get(grp.name) || []);
      }
    }

    if (currentCandidates.length > 0 || wiz.stagedBlocks.length === 0) {
      const currentValidation = validateCandidateRoster(currentCandidates);
      if (!currentValidation.isValid) {
        return { error: currentValidation.errorMessage || 'Öğrenci listesinde doğrulama hatası var.' };
      }
      const legacy = collectWizardLegacySessions(wiz);
      for (const grp of groupValidatedCandidates(currentValidation.activeItems, wiz.sortMode)) {
        blockGroups.push({ name: grp.name, students: grp.students.map((s) => ({ ...s, status: 'aktif' as const })) });
        legacyByGroup.push(legacy.get(grp.name) || []);
      }
    }

    let sourceMapping: SourceMappingConfig | undefined;
    if (wiz.keepSourceLink && wiz.startCell && wiz.endCell) {
      const bounds = normalizeCellRange(wiz.startCell, wiz.endCell);
      sourceMapping = {
        sourceFileId: wiz.sourceFileId,
        sourceFileName: wiz.sourceFileName,
        sourceMimeType: wiz.sourceMimeType || undefined,
        tabName: wiz.selectedTabName,
        startCell: bounds.startA1,
        endCell: bounds.endA1,
        includeBottomRows: wiz.includeBottomRows,
        hasHeaderRow: wiz.hasHeaderRow,
        studentNoCol: wiz.studentNoCol,
        firstNameCol: wiz.firstNameCol,
        lastNameCol: wiz.nameMode === 'split' ? wiz.lastNameCol : undefined,
        labelCol: wiz.labelCol >= 0 ? wiz.labelCol : undefined,
        groupCol: wiz.groupMode === 'column' ? wiz.groupCol : undefined,
        fixedGroupName: wiz.groupMode === 'fixed' ? (wiz.fixedGroupName || wiz.notebookName) : undefined,
        additionalSources: wiz.extraSources?.sources.length ? wiz.extraSources.sources : undefined
      };
      if (wiz.hasHeaderRow) sourceMapping.primaryHeaders = capturePrimaryHeaders(sourceMapping, wiz.previewGrid, bounds.startRow);
    }

    return { payload: { groups: deduplicateGroupNames(blockGroups), sourceMapping, legacyByGroup } };
  }

  const nonEmpty = wiz.manualGroups.filter((g) => g.students.length > 0);
  if (!nonEmpty.length) {
    return { error: 'En az 1 öğrenci grubu oluşturmalısınız.' };
  }
  const groups = nonEmpty.map((g) => ({
    name: g.name,
    students: sortNotebookStudents(
      g.students.map((s) => ({ studentNo: s.studentNo, fullName: s.fullName, status: 'aktif' as const })),
      wiz.sortMode
    ).map((s) => ({ ...s, status: 'aktif' as const }))
  }));
  return { payload: { groups } };
}

/** Creates or appends groups to a Google Sheet notebook and updates store state. */
export async function executeCreateNotebook(
  wiz: SetupWizardState,
  context: FeatureContext,
  currentCandidates: CandidateRosterItem[],
  onCleanupTemp: () => void
): Promise<void> {
  wiz.errorMsg = '';
  const token = context.getState().session.accessToken;
  const built = buildCreationPayload(wiz, currentCandidates);
  if (built.error || !built.payload) {
    wiz.errorMsg = built.error || 'Öğrenci listesi hazırlanamadı.';
    await context.refresh();
    return;
  }

  const courseTags = wiz.courseTagsInput.split(',').map((t) => t.trim()).filter(Boolean);
  wiz.isBusy = true;
  await context.refresh();

  try {
    if (wiz.appendToNotebookId) {
      const state = context.getState();
      const notebooks = state.classes.notebooks || [];
      const targetNb = notebooks.find((n) => n.fileId === wiz.appendToNotebookId);
      if (!targetNb) throw new Error('Hedef yoklamalar tablosu bulunamadı.');

      const existingGroups = state.classes.groups || [];
      const existingIds = new Set(existingGroups.map((g) => g.sheetId));
      const takenNames = new Set(existingGroups.map((g) => g.name.toLocaleLowerCase('tr-TR')));
      const baseSheetId = Math.max(200, ...existingGroups.map((g) => g.sheetId));

      const newGroups: NotebookGroup[] = built.payload.groups.map((grp, idx) => {
        let candidateName = grp.name;
        let suffix = 2;
        while (takenNames.has(candidateName.toLocaleLowerCase('tr-TR'))) {
          candidateName = `${grp.name} (${suffix++})`;
        }
        takenNames.add(candidateName.toLocaleLowerCase('tr-TR'));
        const sheetId = baseSheetId + idx + 1;
        return {
          yoklamaId: `yoklama_${sheetId}_${Date.now()}_${idx}`,
          sheetId,
          name: candidateName,
          students: grp.students,
          sessionHeaders: [],
          sessionColumns: [],
          totalColumns: INITIAL_SHEET_COLUMN_COUNT
        };
      });

      const updatedGroups = [...existingGroups, ...newGroups];
      await syncUpdatedGroupsToSheets(token, targetNb.fileId, existingIds, updatedGroups, targetNb.meta);
      await importWizardLegacySessions(token, targetNb.fileId, newGroups, built.payload.legacyByGroup || []);
      onCleanupTemp();
      syncNotebookGroupsIntoStore(updatedGroups, context);

      const cleanName = targetNb.name.replace(/^eYoklama\s*[—-]\s*/i, '');
      wiz.isBusy = false;
      wiz.isOpen = false;
      wiz.appendToNotebookId = '';
      toast(`${newGroups.length} yoklama "${cleanName}" tablosuna eklendi!`);
      await context.refresh();
      return;
    }

    const created = await createEYoklamaSpreadsheet(token, {
      notebookName: wiz.notebookName,
      groups: built.payload.groups,
      meta: { sortMode: wiz.sortMode, courseTags, sourceMapping: built.payload.sourceMapping }
    });

    await importWizardLegacySessions(token, created.notebook.fileId, created.groups, built.payload.legacyByGroup || []);

    const existing = context.getState().classes.notebooks || [];
    const nextNotebooks = [created.notebook, ...existing.filter((n) => n.fileId !== created.notebook.fileId)];
    saveNotebooks(nextNotebooks);
    saveActiveNotebookId(created.notebook.fileId);
    onCleanupTemp();
    syncNotebookGroupsIntoStore(created.groups, context, { notebooks: nextNotebooks, activeNotebookId: created.notebook.fileId });

    wiz.isBusy = false;
    wiz.createdNotebookId = created.notebook.fileId;
    wiz.readyPhase = 'ask';
    wiz.shareEmailDraft = '';
    wiz.step = wiz.path === 'pathA' ? 15 : 6;
    toast(`"${created.notebook.name}" hazır!`);
  } catch (err) {
    wiz.isBusy = false;
    wiz.errorMsg = err instanceof Error ? err.message : 'Yoklamalar tablosu oluşturulamadı.';
  }
  await context.refresh();
}
