import { handleExtraSourceAction } from './wizard-extra-source-actions';
import { moveWizardBack } from './wizard-back';
/**
 * Setup Wizard Delegated DOM Event Handlers
 * Handles 1-Question-Per-Screen Path A (Steps 1–10) & Path B (Steps 1–5) actions.
 * Thin Operator & Reporting Architecture
 */

import {
  type DriveShareRole,
  type FeatureContext,
  openGooglePicker,
  saveStarredGroups,
  shareNotebookWithEmail
} from '../../data/index';
import { toast } from '../../shared/toast';
import {
  activateAndLoadNotebook,
  advanceWizardStep,
  discoverAndLoadInitialNotebooks,
  getWizardState,
  handleConnectSharedNotebook,
  handlePickedSourceSheet,
  loadSourceTabForRangePick,
  resetWizardState,
  stageCurrentBlockAndPickAnother,
  submitCreateNotebook,
  syncDOMInputsToWizardState
} from './setup-wizard';
import { openTakeAttendanceForGroup } from './take-attendance';
import { handleWizardGridAction } from './wizard-grid-actions';
import { parseEmailListInput, parsePastedStudentLines } from './wizard-model';
import { handlePathAStepActions } from './wizard-step-actions';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export async function handleClassesWizardAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  const wiz = getWizardState();

  if (action === 'open-create-wizard') {
    resetWizardState(context.getState().session.accessToken);
    getWizardState().isOpen = true;
    context.navigate('classes');
    await context.refresh();
    return true;
  }

  if (action === 'open-add-attendance-to-notebook') {
    const state = context.getState();
    const notebooks = state.classes.notebooks || [];
    const activeId = ds.fileId || state.classes.activeNotebookId || notebooks[0]?.fileId || '';
    const activeNb = notebooks.find((n) => n.fileId === activeId);
    if (!activeNb?.ownedByMe) return true;
    resetWizardState(state.session.accessToken);
    const nextWiz = getWizardState();
    nextWiz.isOpen = true;
    nextWiz.appendToNotebookId = activeNb.fileId;
    nextWiz.notebookName = activeNb.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');
    const excludedIds = new Set([
      ...(activeNb.meta?.hiddenGroupIds || []),
      ...(activeNb.meta?.deletedGroupIds || [])
    ]);
    nextWiz.existingGroupNames = (state.classes.groups || [])
      .filter((g) => !excludedIds.has(g.yoklamaId))
      .map((g) => g.name);
    nextWiz.confirmFinish = false;
    nextWiz.step2Phase = 'name';
    nextWiz.step = 2;
    context.navigate('classes');
    await context.refresh();
    return true;
  }

  if (action === 'connect-shared-notebook') {
    await handleConnectSharedNotebook(context);
    return true;
  }

  if (action === 'retry-load-notebooks') {
    const { notebooks, activeNotebookId } = context.getState().classes;
    if (notebooks?.length && activeNotebookId) {
      await activateAndLoadNotebook(activeNotebookId, context);
    } else {
      await discoverAndLoadInitialNotebooks(context);
    }
    return true;
  }

  if (action === 'switch-active-notebook') {
    const targetId = ds.fileId || (el as HTMLSelectElement).value;
    if (targetId) await activateAndLoadNotebook(targetId, context);
    return true;
  }

  if (action === 'toggle-star-group' && ds.yoklamaId) {
    const current = new Set(context.getState().classes.starredIds || []);
    if (current.has(ds.yoklamaId)) current.delete(ds.yoklamaId);
    else current.add(ds.yoklamaId);
    const next = Array.from(current);
    saveStarredGroups(next);
    context.setState({ classes: { starredIds: next } });
    await context.refresh();
    return true;
  }

  if (action === 'wizard-confirm-finish-ask') {
    wiz.confirmFinish = true;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-confirm-finish-cancel') {
    wiz.confirmFinish = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-close') {
    resetWizardState(context.getState().session.accessToken);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-finish-start') {
    const firstGrp = (context.getState().classes.groups || [])[0];
    resetWizardState(context.getState().session.accessToken);
    if (firstGrp) openTakeAttendanceForGroup(firstGrp);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-share-created-now') {
    const input = $('wizReadyShareEmail') as HTMLInputElement | null;
    const email = input?.value.trim() || '';
    const role: DriveShareRole = wiz.shareRoleDraft || 'writer';
    const fileId = wiz.createdNotebookId || context.getState().classes.activeNotebookId || '';
    if (!email || !email.includes('@')) {
      toast('Geçerli bir e-posta adresi girin.');
      return true;
    }
    try {
      await shareNotebookWithEmail(context.getState().session.accessToken, fileId, email, role);
      wiz.shares.push({ email, role });
      toast(`${email} eklendi.`);
      await context.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Hoca eklenemedi.');
    }
    return true;
  }

  if (action === 'wizard-choose-path' && (ds.path === 'pathA' || ds.path === 'pathB')) {
    syncDOMInputsToWizardState();
    wiz.path = ds.path;
    wiz.step = 4;
    wiz.errorMsg = '';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-prev-step') {
    syncDOMInputsToWizardState();
    wiz.errorMsg = '';
    moveWizardBack(wiz);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-next-step') {
    await advanceWizardStep(context);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-submit-create') {
    await submitCreateNotebook(context);
    return true;
  }

  if (action === 'wizard-pick-source-sheet') {
    syncDOMInputsToWizardState();
    const token = context.getState().session.accessToken;
    try {
      const picked = await openGooglePicker(token, 'select-source');
      if (picked) await handlePickedSourceSheet(picked, context);
    } catch (err) {
      wiz.errorMsg = err instanceof Error ? err.message : 'Kaynak dosya seçilemedi.';
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-another-tab') {
    syncDOMInputsToWizardState();
    wiz.step = 4;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-choose-tab' && ds.tabTitle) {
    await loadSourceTabForRangePick(ds.tabTitle, context);
    await context.refresh();
    return true;
  }

  if (await handleExtraSourceAction(action, ds, wiz, context)) return true;

  if (await handleWizardGridAction(action, ds, wiz, syncDOMInputsToWizardState, context)) {
    return true;
  }

  if (action === 'wizard-toggle-header-row') {
    wiz.hasHeaderRow = (el as HTMLInputElement).checked;
    await context.refresh();
    return true;
  }

  if (await handlePathAStepActions(action, ds, el, wiz, syncDOMInputsToWizardState, context)) {
    return true;
  }

  if (action === 'wizard-add-another-block') {
    stageCurrentBlockAndPickAnother();
    await context.refresh();
    return true;
  }

  if (action === 'wizard-set-share-role') {
    const role = ds.role || (el as HTMLInputElement | HTMLSelectElement).value;
    if (role === 'writer' || role === 'reader') {
      wiz.shareRoleDraft = role as DriveShareRole;
      await context.refresh();
    }
    return true;
  }

  if (action === 'wizard-add-shares') {
    syncDOMInputsToWizardState();
    const textarea = $('wizShareEmailsInput') as HTMLTextAreaElement | null;
    for (const email of parseEmailListInput(textarea?.value || '')) {
      if (!wiz.shares.some((s) => s.email === email)) wiz.shares.push({ email, role: wiz.shareRoleDraft });
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-remove-share' && ds.email) {
    wiz.shares = wiz.shares.filter((s) => s.email !== ds.email);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-toggle-exclude-row' && ds.rowKey) {
    if (wiz.excludedRowKeys.has(ds.rowKey)) wiz.excludedRowKeys.delete(ds.rowKey);
    else wiz.excludedRowKeys.add(ds.rowKey);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-paste-manual-students') {
    const area = $('wizPasteStudentsText') as HTMLTextAreaElement | null;
    const grp = wiz.manualGroups.find((g) => g.id === wiz.activeManualGroupId) || wiz.manualGroups[0];
    if (!grp || !area?.value.trim()) return true;
    parsePastedStudentLines(area.value, 101 + grp.students.length).forEach((item, idx) => {
      if (!grp.students.some((s) => s.studentNo === item.studentNo)) {
        grp.students.push({ id: `stu_${Date.now()}_${idx}`, studentNo: item.studentNo, fullName: item.fullName });
      }
    });
    await context.refresh();
    return true;
  }

  if (action === 'wizard-remove-manual-student' && ds.studentId) {
    const grp = wiz.manualGroups.find((g) => g.id === wiz.activeManualGroupId) || wiz.manualGroups[0];
    if (grp) {
      grp.students = grp.students.filter((s) => s.id !== ds.studentId);
      await context.refresh();
    }
    return true;
  }

  return false;
}
