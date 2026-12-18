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
import { handleRosterAction } from './roster-actions';
import { shareWithManager, showQuickMenu } from './quick-attendance';
import { saveAndShowShare, saveQuickChoice } from './save-choice';
import {
  cycleStudentAttendanceMark,
  flushOfflineAttendanceQueue,
  getTakeAttendanceState,
  openTakeAttendanceForGroup,
  refreshSessionAndRetrySave,
  resetTakeAttendanceState,
  setAllActiveStudentMarks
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
  if (action === 'share-manager') {
    shareWithManager(context, ds);
    return true;
  }
  if (action === 'quick-menu' || action === 'quick-save' || action === 'open-take-attendance') {
    const { groups, notebooks, activeNotebookId } = context.getState().classes;
    const group = groups?.find(item => item.yoklamaId === ds.yoklamaId);
    const book = notebooks?.find(item => item.fileId === activeNotebookId);
    if (!group || getTakeAttendanceState().isSaving) return true;
    if (action === 'open-take-attendance') {
      resetTakeToolbarUiState();
      openTakeAttendanceForGroup(group, new Date(), book?.meta);
      acquireWakeLock();
      context.navigate('classes');
      await context.refresh();
    } else if (book?.canEdit && !getTakeAttendanceState().isOpen) {
      if (action === 'quick-menu') showQuickMenu(el, group, Boolean(book.meta?.requireCourseNote));
      else await saveQuickChoice(context, group, ds, el, Boolean(book.meta?.requireCourseNote));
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
    const ui = getTakeToolbarUiState();
    ui.showMoreMenu = false;
    ui.showAllSubmenu = false;
    ui.confirmSavePending = false;
    if (grp && applyPreviousSessionMarks(grp, take)) {
      triggerHaptic('tap');
      toast('Önceki dersin işaretleri uygulandı', 'ok');
    } else toast('Henüz önceki bir ders yok.');
    await context.refresh();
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
    await saveAndShowShare(context);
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

  return handleRosterAction(action, ds, el, context);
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
