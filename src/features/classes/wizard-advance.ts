import { normalizeCellRange } from './range-picker';
import { detectSmartColumns } from './smart-column-detect';
import { syncRangeBoundsFromSelectedRows } from './wizard-grid-actions';
import { type CandidateRosterItem, parsePastedStudentLines, validateCandidateRoster } from './wizard-model';
import type { SetupWizardState } from './wizard-view';

export function advanceWizardState(
  wizardState: SetupWizardState,
  syncInputs: () => void,
  buildCandidates: () => CandidateRosterItem[]
): void {
  syncInputs();
  wizardState.errorMsg = '';

  if (wizardState.step === 1) {
    if (wizardState.step1Phase === 'intro') {
      wizardState.step1Phase = 'name';
      return;
    }
    if (!wizardState.notebookName) {
      wizardState.errorMsg = 'Lütfen yoklamalar tablosuna bir ad verin.';
      return;
    }
    wizardState.step2Phase = 'intro';
    wizardState.step = 2;
    return;
  }

  if (wizardState.step === 2) {
    if (!wizardState.fixedGroupName) {
      wizardState.errorMsg = 'Lütfen bu yoklamaya bir ad verin.';
      return;
    }
    if (wizardState.manualGroups[0]) {
      wizardState.manualGroups[0].name = wizardState.fixedGroupName;
    }
    if (wizardState.sourceFileId && wizardState.sourceTabs.length > 1) {
      wizardState.path = 'pathA';
      wizardState.step = 4;
    } else if (wizardState.sourceFileId && wizardState.previewGrid.length > 0) {
      wizardState.path = 'pathA';
      wizardState.step = 5;
    } else {
      wizardState.step = 3;
    }
    return;
  }

  if (wizardState.step === 3) {
    if (wizardState.path === 'choose') {
      wizardState.errorMsg = 'Lütfen öğrencileri nasıl ekleyeceğinizi seçin.';
      return;
    }
    wizardState.step = 4;
    return;
  }

  if (wizardState.path === 'pathA') {
    if (wizardState.step === 5) {
      const hasSel = wizardState.selectedRows.size > 0 || Boolean(wizardState.startCell && wizardState.endCell);
      if (!hasSel || wizardState.rangeAnchorRow !== null) {
        wizardState.errorMsg = 'Lütfen tablodan öğrenci satırlarını seçin.';
        return;
      }
      if (wizardState.selectedRows.size > 0 && (!wizardState.startCell || !wizardState.endCell)) {
        syncRangeBoundsFromSelectedRows(wizardState);
      }
      const bounds = normalizeCellRange(wizardState.startCell!, wizardState.endCell!);
      const detected = detectSmartColumns(
        wizardState.previewGrid,
        bounds,
        wizardState.hasHeaderRow,
        wizardState.selectedRows.size > 0 ? wizardState.selectedRows : undefined
      );
      wizardState.smartDetected = detected;
      if (detected.confidence !== 'none' && detected.firstNameCol >= 0) {
        wizardState.nameMode = detected.nameMode;
        wizardState.firstNameCol = detected.firstNameCol;
        wizardState.lastNameCol = detected.lastNameCol >= 0 ? detected.lastNameCol : Math.min(detected.firstNameCol + 1, bounds.endCol);
        wizardState.studentNoCol = detected.studentNoCol;
        wizardState.labelCol = detected.labelCol;
        wizardState.smartConfirmOpen = true;
        wizardState.smartAccepted = false;
      } else {
        wizardState.firstNameCol = Math.max(bounds.startCol, Math.min(wizardState.firstNameCol, bounds.endCol));
        wizardState.lastNameCol = Math.min(wizardState.firstNameCol + 1, bounds.endCol);
        wizardState.smartConfirmOpen = false;
        wizardState.smartAccepted = false;
      }
      wizardState.namePickPhase = 'first';
      wizardState.step = 6;
      return;
    }
    if (wizardState.step === 9) {
      const validation = validateCandidateRoster(buildCandidates());
      if (!validation.isValid) {
        wizardState.errorMsg = validation.errorMessage || 'Öğrenci listesini kontrol edin.';
        return;
      }
    }
    if (wizardState.step >= 6 && wizardState.step <= 13) {
      wizardState.step += 1;
    }
    return;
  }

  // Path B
  if (wizardState.step === 4) {
    const grp = wizardState.manualGroups.find((g) => g.id === wizardState.activeManualGroupId) || wizardState.manualGroups[0];
    if (grp && wizardState.manualPasteDraft) {
      const parsed = parsePastedStudentLines(wizardState.manualPasteDraft, 101);
      grp.students = parsed.map((item, idx) => ({ id: `stu_${idx + 1}`, studentNo: item.studentNo, fullName: item.fullName }));
    }
    const total = wizardState.manualGroups.reduce((n, g) => n + g.students.length, 0);
    if (total === 0) {
      wizardState.errorMsg = 'Lütfen en az 1 öğrenci satırı yapıştırın.';
      return;
    }
    wizardState.step = 5;
  }
}
