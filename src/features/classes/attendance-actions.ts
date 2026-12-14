/**
 * Delegated DOM Actions for Taking Attendance & Controlled Roster Diff Update
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import { type AttendanceSymbol, type FeatureContext, getOfflineAttendanceQueue } from '../../data/index';
import { toast } from '../../shared/toast';
import {
  acquireWakeLock,
  releaseWakeLock,
  triggerHaptic,
  updateOfflineAppBadge
} from '../../shared/web-apis';
import { applyPreviousSessionMarks, getTakeToolbarUiState, isTakeDateNotToday, resetTakeToolbarUiState } from './take-attendance-view';
import { handleTakeDatePickerAction } from './take-date-picker';
import {
  addOneTimeStudentDirectly,
  applySelectedRosterDiff,
  getRosterUpdateState,
  loadRosterDiffFromSource,
  resetRosterUpdateState,
  saveRosterSourceMapping
} from './roster-update';
import {
  cycleStudentAttendanceMark,
  flushOfflineAttendanceQueue,
  getTakeAttendanceState,
  openTakeAttendanceForGroup,
  refreshSessionAndRetrySave,
  resetTakeAttendanceState,
  setAllActiveStudentMarks,
  submitTakeAttendance
} from './take-attendance';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

function syncTakeInputsFromDom(): void {
  if (typeof document === 'undefined') return;
  const take = getTakeAttendanceState();
  const dtEl = $('takeDateTimeInput') as HTMLInputElement | null;
  if (dtEl?.value) take.dateTimeLocal = dtEl.value;
  const courseEl = $('takeCourseInput') as HTMLInputElement | null;
  if (courseEl) take.courseName = courseEl.value;
  const searchEl = $('takeStudentSearchInput') as HTMLInputElement | null;
  if (searchEl) take.searchQuery = searchEl.value;
}

export async function handleTakeAndRosterAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'open-take-attendance' && ds.yoklamaId) {
    const st = context.getState().classes;
    const grp = (st.groups || []).find((g) => g.yoklamaId === ds.yoklamaId);
    const activeNb = (st.notebooks || []).find((n) => n.fileId === (st.activeNotebookId || st.notebooks?.[0]?.fileId));
    if (grp) {
      resetTakeToolbarUiState();
      openTakeAttendanceForGroup(grp, new Date(), activeNb?.meta);
      acquireWakeLock();
      context.navigate('classes');
      await context.refresh();
    }
    return true;
  }

  if (action === 'close-take-attendance') {
    resetTakeToolbarUiState();
    resetTakeAttendanceState();
    releaseWakeLock();
    await context.refresh();
    return true;
  }

  if (action === 'take-toggle-more-menu') {
    syncTakeInputsFromDom();
    const ui = getTakeToolbarUiState();
    ui.confirmSavePending = false;
    ui.showMoreMenu = !ui.showMoreMenu;
    if (!ui.showMoreMenu) ui.showAllSubmenu = false;
    await context.refresh();
    return true;
  }

  if (action === 'take-toggle-all-submenu') {
    const ui = getTakeToolbarUiState();
    ui.showAllSubmenu = !ui.showAllSubmenu;
    await context.refresh();
    return true;
  }

  if (action === 'take-confirm-date') {
    const ui = getTakeToolbarUiState();
    ui.dateConfirmed = !ui.dateConfirmed;
    ui.confirmSavePending = false;
    getTakeAttendanceState().showDatePicker = false;
    triggerHaptic('tap');
    await context.refresh();
    return true;
  }

  const resetDateConfirm = () => { const ui = getTakeToolbarUiState(); ui.dateConfirmed = false; ui.confirmSavePending = false; };
  if (await handleTakeDatePickerAction(action, ds, getTakeAttendanceState(), resetDateConfirm, context)) return true;

  if (action === 'take-close-search') {
    const take = getTakeAttendanceState();
    take.searchQuery = '';
    take.showSearchInput = false;
    await context.refresh();
    return true;
  }

  if (action === 'take-toggle-search-box') {
    syncTakeInputsFromDom();
    const take = getTakeAttendanceState();
    const ui = getTakeToolbarUiState();
    ui.showMoreMenu = false;
    ui.showAllSubmenu = false;
    ui.confirmSavePending = false;
    take.showSearchInput = !take.showSearchInput;
    if (!take.showSearchInput) take.searchQuery = '';
    await context.refresh();
    if (take.showSearchInput) {
      const input = $('takeStudentSearchInput') as HTMLInputElement | null;
      input?.focus();
    }
    return true;
  }

  if (action === 'tap-student-mark' && ds.studentNo) {
    syncTakeInputsFromDom();
    const ui = getTakeToolbarUiState();
    ui.showMoreMenu = false;
    ui.showAllSubmenu = false;
    ui.confirmSavePending = false;
    const nextMark = cycleStudentAttendanceMark(ds.studentNo);
    triggerHaptic(nextMark === 'i' ? 'double' : 'tap');
    await context.refresh();
    return true;
  }

  if (action === 'take-copy-previous') {
    const take = getTakeAttendanceState();
    const grp = (context.getState().classes.groups || []).find((g) => g.yoklamaId === take.yoklamaId);
    if (grp && applyPreviousSessionMarks(grp, take)) { triggerHaptic('tap'); toast('Önceki ders kopyalandı', 'ok'); await context.refresh(); }
    return true;
  }

  if (action === 'take-mark-all' && (ds.symbol === '+' || ds.symbol === '-' || ds.symbol === 'i')) {
    syncTakeInputsFromDom();
    const take = getTakeAttendanceState();
    const ui = getTakeToolbarUiState();
    ui.showMoreMenu = false; ui.showAllSubmenu = false; ui.confirmSavePending = false;
    const grp = (context.getState().classes.groups || []).find((g) => g.yoklamaId === take.yoklamaId);
    if (grp) { setAllActiveStudentMarks(grp, ds.symbol as AttendanceSymbol); triggerHaptic('tap'); await context.refresh(); }
    return true;
  }

  if (action === 'submit-take-attendance') {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      toast('İnternet bağlantısı yok. Bağlantı gelince kaydedebilirsiniz.', 'err');
      return true;
    }
    syncTakeInputsFromDom();
    const take = getTakeAttendanceState();
    const state = context.getState();
    const activeNb = (state.classes.notebooks || []).find(
      (n) => n.fileId === (state.classes.activeNotebookId || state.classes.notebooks?.[0]?.fileId)
    );
    if (activeNb?.meta?.requireCourseNote && !take.courseName.trim()) {
      toast('Lütfen ders veya not girin.', 'err');
      ($('takeCourseInput') as HTMLInputElement | null)?.focus();
      return true;
    }
    const ui = getTakeToolbarUiState();
    ui.showMoreMenu = false;
    ui.showAllSubmenu = false;
    if (!ui.dateConfirmed) {
      triggerHaptic('tap');
      toast('Önce üstteki tarihi onaylayın (✓).', 'err');
      return true;
    }
    if (!ui.confirmSavePending) {
      ui.confirmSavePending = true;
      if (isTakeDateNotToday(take.dateTimeLocal)) {
        const [y, m, d] = take.dateTimeLocal.slice(0, 10).split('-');
        triggerHaptic('double');
        toast(`Dikkat: Tarih bugüne ait değil (${d}.${m}.${y}).`, 'err');
      } else {
        triggerHaptic('tap');
      }
      await context.refresh();
      return true;
    }
    ui.confirmSavePending = false;
    const ok = await submitTakeAttendance(context);
    if (ok) {
      const savedId = getTakeAttendanceState().lastSavedRecordId;
      triggerHaptic('success');
      resetTakeToolbarUiState();
      resetTakeAttendanceState();
      releaseWakeLock();
      await context.refresh();
      if (savedId) {
        const shareIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
        toast('Kaydedildi', 'ok', {
          label: 'Hemen paylaş',
          action: 'share-single-pdf',
          dataset: { 'attendance-id': savedId },
          iconSvg: shareIcon
        });
      }
    }
    updateOfflineAppBadge(getOfflineAttendanceQueue().length);
    return true;
  }

  if (action === 'refresh-token-and-save') {
    syncTakeInputsFromDom();
    const ok = await refreshSessionAndRetrySave(context);
    if (ok) triggerHaptic('success');
    updateOfflineAppBadge(getOfflineAttendanceQueue().length);
    return true;
  }

  if (action === 'flush-offline-queue') {
    await flushOfflineAttendanceQueue(context);
    updateOfflineAppBadge(getOfflineAttendanceQueue().length);
    return true;
  }

  // Controlled Roster Update (`Öğrenci Listesini Güncelle`) actions
  if (action === 'open-roster-update') {
    resetRosterUpdateState();
    const upd = getRosterUpdateState();
    upd.isOpen = true;
    upd.mode = (ds.mode as 'diff' | 'edit-columns' | 'one-time-add') || 'diff';
    context.navigate('classes');
    if (upd.mode === 'diff' || upd.mode === 'edit-columns') {
      await loadRosterDiffFromSource(context);
    } else {
      await context.refresh();
    }
    return true;
  }

  if (action.startsWith('roster-') && getRosterUpdateState().isBusy) return true;

  if (action === 'roster-close-modal') {
    resetRosterUpdateState();
    await context.refresh();
    return true;
  }

  if (action === 'roster-switch-mode' && ds.mode) {
    const upd = getRosterUpdateState();
    upd.mode = ds.mode as 'diff' | 'edit-columns' | 'one-time-add';
    upd.errorMsg = '';
    if (upd.mode === 'diff' && !upd.diffItems.length) {
      await loadRosterDiffFromSource(context);
    } else {
      await context.refresh();
    }
    return true;
  }

  if (action === 'roster-toggle-diff-item' && ds.diffId) {
    const upd = getRosterUpdateState();
    const checked = (el as HTMLInputElement).checked;
    if (checked) upd.selectedDiffIds.add(ds.diffId);
    else upd.selectedDiffIds.delete(ds.diffId);
    await context.refresh();
    return true;
  }

  if (action === 'roster-select-all-diffs') {
    const upd = getRosterUpdateState();
    for (const item of upd.diffItems) {
      upd.selectedDiffIds.add(item.id);
    }
    await context.refresh();
    return true;
  }

  if (action === 'roster-apply-selected-diffs') {
    await applySelectedRosterDiff(context);
    return true;
  }

  if (action === 'roster-save-column-remap') {
    const upd = getRosterUpdateState();
    if (upd.mappingDraft) {
      const noCol = Number.parseInt(($('remapStuNoCol') as HTMLSelectElement | null)?.value || '0', 10);
      const firstCol = Number.parseInt(($('remapFirstCol') as HTMLSelectElement | null)?.value || '1', 10);
      const lastCol = Number.parseInt(($('remapLastCol') as HTMLSelectElement | null)?.value || '-1', 10);
      const grpCol = Number.parseInt(($('remapGroupCol') as HTMLSelectElement | null)?.value || '-1', 10);

      upd.mappingDraft = {
        ...upd.mappingDraft,
        studentNoCol: noCol,
        firstNameCol: firstCol,
        lastNameCol: lastCol >= 0 ? lastCol : undefined,
        groupCol: grpCol >= 0 ? grpCol : undefined
      };
      upd.mode = 'diff';
      await loadRosterDiffFromSource(context);
      await saveRosterSourceMapping(context);
    }
    return true;
  }

  if (action === 'roster-submit-one-time') {
    const no = ($('oneTimeStuNo') as HTMLInputElement | null)?.value || '';
    const name = ($('oneTimeStuName') as HTMLInputElement | null)?.value || '';
    const grp = ($('oneTimeStuGroup') as HTMLInputElement | null)?.value || '';
    await addOneTimeStudentDirectly(no, name, grp, context);
    return true;
  }

  return false;
}

export function handleTakeAttendanceSearchInput(
  inputEl: HTMLInputElement,
  context: FeatureContext
): void {
  const take = getTakeAttendanceState();
  if (!take.isOpen) return;
  take.searchQuery = inputEl.value;
  const cursor = inputEl.selectionStart ?? inputEl.value.length;
  void context.refresh().then(() => {
    const nextInput = $('takeStudentSearchInput') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(cursor, cursor);
    }
  });
}
