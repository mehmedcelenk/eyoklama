/**
 * 3-Second Attendance Taking Engine (`Gelene Tıkla · İzinliye Çift Tıkla`)
 * - Default mark: `-` (Absent) -> 1st tap: `+` (Present) -> 2nd tap: `i` (Excused) -> 3rd tap: `-`
 * - Speed tools: "Tümünü Var (+)" / "Tümünü Sıfırla (-)", quick search, editable date-time, course tags
 * - Online-only save with double-submit lock, 3-minute duplicate guard, 401 refresh-and-save,
 *   and pre-retry server verification so dropped responses never create duplicate columns.
 * Thin Operator & Reporting Architecture
 */

import {
  type AttendanceSymbol,
  type FeatureContext,
  type NotebookGroup,
  type NotebookMeta,
  appendAttendanceSessionColumn,
  findWrittenAttendanceColumn,
  getRecentSaveTimestamps,
  isUnauthorizedSheetError,
  recordSaveTimestamp,
  refreshSameAccount
} from '../../data/index';
import { isStudentExcusedOnDate } from '../../data/models/excused';
import { toast } from '../../shared/toast';
import {
  getRecoverableLegacyQueueItems,
  recoverLegacyOfflineQueue
} from './legacy-queue-recovery';
import { formatSessionHeaderTitle } from './matrix-history-bridge';
import { syncNotebookGroupsIntoStore } from './notebook-connect';

export const DUPLICATE_GUARD_WINDOW_MS = 3 * 60 * 1000; // 3 minutes

export type TakeSaveErrorKind = 'offline' | 'uncertain' | 'error';

export interface TakeAttendanceSessionState {
  isOpen: boolean;
  yoklamaId: string;
  marksByStudentNo: Record<string, AttendanceSymbol>;
  searchQuery: string;
  dateTimeLocal: string;
  courseName: string;
  showDatePicker: boolean;
  showCourseInput: boolean;
  showSearchInput: boolean;
  isSaving: boolean;
  needsTokenRefresh: boolean;
  saveErrorKind?: TakeSaveErrorKind;
  saveErrorMessage: string;
  pendingVerifyColumnIndex?: number;
  pendingVerifyHeaderTitle?: string;
  pendingVerifyMarks?: Record<string, AttendanceSymbol>;
  lastSavedRecordId: string;
  lastSavedHeaderTitle: string;
}

function formatNowForDateTimeLocal(now = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function createInitialTakeState(): TakeAttendanceSessionState {
  return {
    isOpen: false,
    yoklamaId: '',
    marksByStudentNo: {},
    searchQuery: '',
    dateTimeLocal: formatNowForDateTimeLocal(),
    courseName: '',
    showDatePicker: false,
    showCourseInput: false,
    showSearchInput: false,
    isSaving: false,
    needsTokenRefresh: false,
    saveErrorKind: undefined,
    saveErrorMessage: '',
    pendingVerifyColumnIndex: undefined,
    pendingVerifyHeaderTitle: undefined,
    pendingVerifyMarks: undefined,
    lastSavedRecordId: '',
    lastSavedHeaderTitle: ''
  };
}

let takeState: TakeAttendanceSessionState = createInitialTakeState();

export function getTakeAttendanceState(): TakeAttendanceSessionState { return takeState; }
export function resetTakeAttendanceState(): void { takeState = createInitialTakeState(); }
export function nextAttendanceTapSymbol(current: AttendanceSymbol = '-'): AttendanceSymbol {
  return current === '-' ? '+' : current === '+' ? 'i' : '-';
}

/**
 * Checks if the same attendance group was saved within the last 3 minutes (`180_000 ms`).
 */
export function isWithinDuplicateSaveWindow(
  yoklamaKey: string,
  nowMs = Date.now(),
  timestampsMap = getRecentSaveTimestamps()
): boolean {
  const lastTs = timestampsMap[yoklamaKey];
  if (!lastTs) return false;
  return nowMs - lastTs < DUPLICATE_GUARD_WINDOW_MS;
}

/**
 * Opens the attendance-taking screen for a specific group, initializing all `aktif` students to `-` (Yok).
 */
export function openTakeAttendanceForGroup(
  group: NotebookGroup,
  now = new Date(),
  meta?: NotebookMeta
): void {
  const dateTimeLocal = formatNowForDateTimeLocal(now);
  const marks: Record<string, AttendanceSymbol> = {};
  for (const stu of group.students) {
    if (stu.status === 'aktif') {
      marks[stu.studentNo] = isStudentExcusedOnDate(meta, stu.studentNo, group.yoklamaId, dateTimeLocal) ? 'i' : '-';
    }
  }
  takeState = {
    ...createInitialTakeState(),
    isOpen: true,
    yoklamaId: group.yoklamaId,
    marksByStudentNo: marks,
    dateTimeLocal
  };
}

export function cycleStudentAttendanceMark(studentNo: string): AttendanceSymbol {
  const current = takeState.marksByStudentNo[studentNo] || '-';
  const next = nextAttendanceTapSymbol(current);
  takeState.marksByStudentNo[studentNo] = next;
  return next;
}

export function setAllActiveStudentMarks(group: NotebookGroup, symbol: AttendanceSymbol): void {
  for (const stu of group.students) {
    if (stu.status === 'aktif') {
      takeState.marksByStudentNo[stu.studentNo] = symbol;
    }
  }
}

function applySavedSessionLocally(
  group: NotebookGroup,
  headerTitle: string,
  marksByStudentNo: Record<string, AttendanceSymbol>,
  expandedBy: number,
  context: FeatureContext
): string {
  const state = context.getState();
  const currentGroups = state.classes.groups || [];
  let newRecordId = '';

  const updatedGroups = currentGroups.map((g) => {
    if (g.yoklamaId !== group.yoklamaId) return g;
    const nextHeaders = [...(g.sessionHeaders || []), headerTitle];
    const nextCols = [...(g.sessionColumns || []), { ...marksByStudentNo }];
    newRecordId = `${g.yoklamaId}_col_${nextHeaders.length - 1}`;
    return {
      ...g,
      sessionHeaders: nextHeaders,
      sessionColumns: nextCols,
      totalColumns: (g.totalColumns ?? 26) + expandedBy
    };
  });

  syncNotebookGroupsIntoStore(updatedGroups, context);
  return newRecordId;
}

function clearSaveErrors(): void {
  takeState.saveErrorKind = undefined;
  takeState.saveErrorMessage = '';
  takeState.pendingVerifyColumnIndex = undefined;
  takeState.pendingVerifyHeaderTitle = undefined;
  takeState.pendingVerifyMarks = undefined;
}

/**
 * Submits the current attendance session directly to Google Sheets (online-only):
 * - Double-submit lock (`isSaving`)
 * - 3-minute duplicate save confirmation prompt
 * - Offline guard: preserves marks in memory, never queues to localStorage
 * - Pre-retry verification when a prior attempt had an uncertain/dropped response
 * - `401` token-expiry protection (`needsTokenRefresh = true`)
 */
export async function submitTakeAttendance(
  context: FeatureContext,
  bypassDuplicateConfirm = false
): Promise<boolean> {
  if (takeState.isSaving) return false;

  const state = context.getState();
  const activeNotebookId = state.classes.activeNotebookId || '';
  const group = (state.classes.groups || []).find((g) => g.yoklamaId === takeState.yoklamaId);
  if (!activeNotebookId || !group) {
    toast('Aktif yoklama grubu bulunamadı.');
    return false;
  }

  const isVerifyingRetry = takeState.pendingVerifyColumnIndex !== undefined;

  const dupKey = `${activeNotebookId}::${group.yoklamaId}`;
  if (!bypassDuplicateConfirm && !isVerifyingRetry && isWithinDuplicateSaveWindow(dupKey)) {
    const confirmed =
      typeof window !== 'undefined'
        ? window.confirm('Az önce zaten kaydedildi, yeni ders olarak tekrar eklensin mi?')
        : true;
    if (!confirmed) return false;
  }

  const headerTitle = isVerifyingRetry && takeState.pendingVerifyHeaderTitle
    ? takeState.pendingVerifyHeaderTitle
    : formatSessionHeaderTitle(takeState.dateTimeLocal || new Date(), takeState.courseName);
  const teacherNote = state.session.displayName || state.session.email || 'Öğretmen';
  const expectedColIndex = takeState.pendingVerifyColumnIndex ?? (3 + (group.sessionHeaders?.length ?? 0));
  const marksToSubmit = isVerifyingRetry && takeState.pendingVerifyMarks
    ? takeState.pendingVerifyMarks
    : { ...takeState.marksByStudentNo };

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    takeState.saveErrorKind = isVerifyingRetry ? 'uncertain' : 'offline';
    takeState.saveErrorMessage = isVerifyingRetry
      ? 'İnternet bağlantınız yok. Önceki kayıt sonucu doğrulanamadı; bağlantı gelince Tekrar dene ile kontrol edin.'
      : 'İnternet bağlantınız yok. Yoklamanız henüz kaydedilmedi.';
    toast(takeState.saveErrorMessage, 'err');
    await context.refresh();
    return false;
  }

  const token = state.session.accessToken;
  takeState.isSaving = true;
  takeState.needsTokenRefresh = false;
  await context.refresh();

  try {
    let columnIndexOverride: number | undefined;
    let expandedColumnsBy = 0;
    let alreadyWritten = false;

    if (isVerifyingRetry && takeState.pendingVerifyColumnIndex !== undefined) {
      const check = await findWrittenAttendanceColumn(token, {
        spreadsheetId: activeNotebookId,
        group,
        headerTitle,
        marksByStudentNo: marksToSubmit,
        minColumnIndex: takeState.pendingVerifyColumnIndex
      });
      if (context.getState().session.accessToken !== token) return false;
      if (check.found) {
        alreadyWritten = true;
      } else {
        columnIndexOverride = check.nextColumnIndex;
      }
    }

    const isLocalDemo = activeNotebookId === 'local-report-sample';
    if (!alreadyWritten && !isLocalDemo) {
      const result = await appendAttendanceSessionColumn(token, {
        spreadsheetId: activeNotebookId,
        group,
        headerTitle,
        teacherNote,
        teacherEmail: state.session.email,
        marksByStudentNo: marksToSubmit,
        columnIndexOverride
      });
      if (context.getState().session.accessToken !== token) return false;
      expandedColumnsBy = result.expandedColumnsBy;
    }

    recordSaveTimestamp(dupKey);
    const savedId = applySavedSessionLocally(group, headerTitle, marksToSubmit, expandedColumnsBy, context);

    takeState.isSaving = false;
    clearSaveErrors();
    takeState.lastSavedRecordId = savedId;
    takeState.lastSavedHeaderTitle = headerTitle;
    toast(
      isLocalDemo
        ? 'Yoklama kaydedildi.'
        : alreadyWritten
          ? 'Yoklama zaten kaydedilmişti, doğrulandı.'
          : 'Yoklama Google Sheets’e kaydedildi.'
    );
    await context.refresh();
    return true;
  } catch (err) {
    if (context.getState().session.accessToken !== token) return false;
    takeState.isSaving = false;
    if (isUnauthorizedSheetError(err)) {
      takeState.needsTokenRefresh = true;
      toast('Oturum süresi doldu. "Oturumu Yenile ve Kaydet" düğmesine dokunun.');
      await context.refresh();
      return false;
    }

    takeState.saveErrorKind = 'uncertain';
    takeState.saveErrorMessage =
      'Kayıt doğrulanamadı. Tekrar denediğinizde ikinci kez yazmadan önce defter kontrol edilir.';
    takeState.pendingVerifyColumnIndex = expectedColIndex;
    takeState.pendingVerifyHeaderTitle = headerTitle;
    takeState.pendingVerifyMarks = marksToSubmit;
    toast('Kayıt doğrulanamadı. Tekrar dene ile kontrol edebilirsiniz.', 'err');
    await context.refresh();
    return false;
  }
}

export async function refreshSessionAndRetrySave(context: FeatureContext): Promise<boolean> {
  try {
    const account = context.getState().session;
    const freshToken = await refreshSameAccount(account.email);
    if (context.getState().session.email !== account.email) throw new Error('Hesap değişti.');
    context.setState({ session: { accessToken: freshToken, isAuthenticated: true } });
    takeState.needsTokenRefresh = false;
    return await submitTakeAttendance(context, true);
  } catch (err) {
    toast(err instanceof Error ? err.message : 'Oturum yenilenemedi.');
    return false;
  }
}

export async function recoverLegacyQueueForActiveAccount(context: FeatureContext): Promise<number> {
  return await recoverLegacyOfflineQueue(context, applySavedSessionLocally);
}

export { getRecoverableLegacyQueueItems };
