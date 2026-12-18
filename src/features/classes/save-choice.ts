import { type FeatureContext, type NotebookGroup, getOfflineAttendanceQueue } from '../../data/index';
import { managerNumber, plusPilot } from '../../shared/plus';
import { toast } from '../../shared/toast';
import { releaseWakeLock, triggerHaptic, updateOfflineAppBadge } from '../../shared/web-apis';
import { applyPreviousSessionMarks, resetTakeToolbarUiState } from './take-attendance-view';
import {
  getTakeAttendanceState, openTakeAttendanceForGroup, resetTakeAttendanceState,
  setAllActiveStudentMarks, submitTakeAttendance
} from './take-attendance';

export async function saveQuickChoice(context: FeatureContext, group: NotebookGroup,
  data: DOMStringMap, button: HTMLElement, requireNote: boolean) {
  const menu = button.closest('dialog');
  const symbol = data.symbol;
  const course = data.course?.trim() || '';
  if (requireNote && !course) return;
  if (symbol !== '+' && symbol !== '-' && symbol !== 'i' && symbol !== 'copy') return;
  if (symbol === 'copy' && !group.sessionColumns?.length) return;
  if (navigator.onLine === false) {
    menu?.close();
    toast('İnternet bağlantısı yok. Yoklama kaydedilmedi.', 'err');
    return;
  }

  menu?.setAttribute('aria-busy', 'true');
  menu?.querySelectorAll('button, input').forEach(item => item.setAttribute('disabled', ''));
  button.textContent = 'Kaydediliyor…';
  openTakeAttendanceForGroup(group);
  const draft = getTakeAttendanceState();
  draft.isOpen = false;
  draft.courseName = course;
  if (symbol === 'copy') applyPreviousSessionMarks(group, draft);
  else setAllActiveStudentMarks(group, symbol);

  try {
    await saveAndShowShare(context);
    if (draft.needsTokenRefresh) toast('Oturum süresi doldu. Yeniden giriş yapıp tekrar deneyin.', 'err');
  } finally {
    if (getTakeAttendanceState() === draft) resetTakeAttendanceState();
    menu?.close();
  }
}

export async function saveAndShowShare(context: FeatureContext) {
  const { activeNotebookId, notebooks } = context.getState().classes;
  const book = notebooks?.find(item => item.fileId === activeNotebookId);
  const phone = plusPilot && managerNumber(book?.meta?.managerPhone || '');
  const ok = await submitTakeAttendance(context);
  if (!ok) await context.refresh();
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
        label: phone ? 'İdareciye paylaş · ' + phone.slice(-4) : 'Hemen paylaş',
        action: phone ? 'share-manager' : 'share-single-pdf',
        dataset: { 'attendance-id': savedId, book: activeNotebookId || '' },
        iconSvg: shareIcon
      });
    }
  }
  updateOfflineAppBadge(getOfflineAttendanceQueue().length);
}
