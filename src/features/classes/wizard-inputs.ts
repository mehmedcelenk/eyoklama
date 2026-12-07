import type { SetupWizardState } from './wizard-manual-view';

export function syncWizardInputs(wizardState: SetupWizardState): void {
  if (typeof document === 'undefined') return;
  const val = (id: string): string | null =>
    (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value.trim() ?? null;

  const nbName = val('wizNotebookName');
  if (nbName !== null) wizardState.notebookName = nbName;
  const grpName = val('wizFixedGroupName') ?? val('wizCurrentGroupName');
  if (grpName !== null) {
    wizardState.fixedGroupName = grpName;
    wizardState.currentBlockGroupName = grpName;
  }
  const tags = val('wizCourseTagsInput');
  if (tags !== null) wizardState.courseTagsInput = tags;
  const pTok = val('wizLegacyPresent');
  if (pTok !== null) wizardState.legacyPresentTokens = pTok;
  const aTok = val('wizLegacyAbsent');
  if (aTok !== null) wizardState.legacyAbsentTokens = aTok;
  const eTok = val('wizLegacyExcused');
  if (eTok !== null) wizardState.legacyExcusedTokens = eTok;

  const manGroupName = val('wizManualGroupNameInput');
  const activeGrp = wizardState.manualGroups.find((g) => g.id === wizardState.activeManualGroupId) || wizardState.manualGroups[0];
  if (activeGrp && manGroupName) activeGrp.name = manGroupName;

  const pasteText = val('wizPasteStudentsText');
  if (pasteText !== null) wizardState.manualPasteDraft = pasteText;

  const readyEmailEl = typeof document !== 'undefined'
    ? (document.getElementById('wizReadyShareEmail') as HTMLInputElement | null)
    : null;
  if (readyEmailEl) wizardState.shareEmailDraft = readyEmailEl.value.trim();

  const advDetails = document.getElementById('wizAdvancedDetails') as HTMLDetailsElement | null;
  if (advDetails) wizardState.showAdvanced = advDetails.open;
}

