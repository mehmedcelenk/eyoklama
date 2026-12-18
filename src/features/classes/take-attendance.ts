/**
 * 3-Second Attendance Taking Engine (`Gelene Tıkla · İzinliye Çift Tıkla`)
 * - Default mark: `-` (Absent) -> 1st tap: `+` (Present) -> 2nd tap: `i` (Excused) -> 3rd tap: `-`
 * - Speed tools: "Tümünü Var (+)" / "Tümünü Sıfırla (-)", quick search, editable date-time, course tags
 * - Safety guards: double-submit lock, 3-minute duplicate guard, 401 refresh-and-save, offline retry queue
 * - Post-save mini bar: 1-tap WhatsApp Copy & PDF Download
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import {
  type AttendanceSymbol,
  type FeatureContext,
  type NotebookGroup,
  type NotebookMeta,
  type PendingAttendancePayload,
  appendAttendanceSessionColumn,
  dequeueOfflineAttendance,
  enqueueOfflineAttendance,
  getOfflineAttendanceQueue,
  getRecentSaveTimestamps,
  isUnauthorizedSheetError,
  recordSaveTimestamp,
  refreshSameAccount
} from '../../data/index';
import { isStudentExcusedOnDate } from '../../data/models/excused';
import { toast } from '../../shared/toast';
import { formatSessionHeaderTitle } from './matrix-history-bridge';
import { syncNotebookGroupsIntoStore } from './notebook-connect';

export const DUPLICATE_GUARD_WINDOW_MS = 3 * 60 * 1000; // 3 minutes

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
    isOpen: true,
    yoklamaId: group.yoklamaId,
    marksByStudentNo: marks,
    searchQuery: '',
    dateTimeLocal,
    courseName: '',
    showDatePicker: false,
    showCourseInput: false,
    showSearchInput: false,
    isSaving: false,
    needsTokenRefresh: false,
    lastSavedRecordId: '',
    lastSavedHeaderTitle: ''
  };
}

/**
 * Toggles a single student's mark (`-` -> `+` -> `i` -> `-`).
 */
export function cycleStudentAttendanceMark(studentNo: string): AttendanceSymbol {
  const current = takeState.marksByStudentNo[studentNo] || '-';
  const next = nextAttendanceTapSymbol(current);
  takeState.marksByStudentNo[studentNo] = next;
  return next;
}

/**
 * Sets all `aktif` students in the current taking-attendance session to `+`, `-`, or `i`.
 */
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

/**
 * Submits the current attendance session to Google Sheets with:
 * - Double-submit lock (`isSaving`)
 * - 3-minute duplicate save confirmation prompt
 * - `401` token-expiry protection (`needsTokenRefresh = true`)
 * - Offline retry queue (`localStorage`) when offline or network fails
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

  const dupKey = `${activeNotebookId}::${group.yoklamaId}`;
  if (!bypassDuplicateConfirm && isWithinDuplicateSaveWindow(dupKey)) {
    const confirmed =
      typeof window !== 'undefined'
        ? window.confirm('Az önce zaten kaydedildi, yeni ders olarak tekrar eklensin mi?')
        : true;
    if (!confirmed) return false;
  }

  const headerTitle = formatSessionHeaderTitle(
    takeState.dateTimeLocal || new Date(),
    takeState.courseName
  );
  const teacherNote = state.session.displayName || state.session.email || 'Öğretmen';

  const queueForLater = () => {
    const payload: PendingAttendancePayload = {
      id: `pending_${Date.now()}`,
      spreadsheetId: activeNotebookId,
      yoklamaId: group.yoklamaId,
      sheetId: group.sheetId,
      groupName: group.name,
      headerTitle,
      takenAtIso: new Date(takeState.dateTimeLocal || Date.now()).toISOString(),
      teacherNote,
      teacherEmail: state.session.email,
      marksByStudentNo: { ...takeState.marksByStudentNo },
      createdAtMs: Date.now()
    };
    enqueueOfflineAttendance(payload);
  };

  // Check offline status first
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    queueForLater();
    toast('Çevrimdışısınız. Yoklama cihaz kuyruğuna kaydedildi; internet gelince gönderilecek.');
    return true;
  }

  takeState.isSaving = true;
  takeState.needsTokenRefresh = false;
  await context.refresh();

  try {
    const result = await appendAttendanceSessionColumn(state.session.accessToken, {
      spreadsheetId: activeNotebookId,
      group,
      headerTitle,
      teacherNote,
      teacherEmail: state.session.email,
      marksByStudentNo: takeState.marksByStudentNo
    });

    recordSaveTimestamp(dupKey);
    const savedId = applySavedSessionLocally(
      group,
      headerTitle,
      takeState.marksByStudentNo,
      result.expandedColumnsBy,
      context
    );

    takeState.isSaving = false;
    takeState.lastSavedRecordId = savedId;
    takeState.lastSavedHeaderTitle = headerTitle;
    toast('Yoklama Google Sheets’e kaydedildi.');
    await context.refresh();
    return true;
  } catch (err) {
    takeState.isSaving = false;
    if (isUnauthorizedSheetError(err)) {
      takeState.needsTokenRefresh = true;
      toast('Oturum süresi doldu. "Oturumu Yenile ve Kaydet" düğmesine dokunun.');
      await context.refresh();
      return false;
    }

    // Network failure fallback -> enqueue to offline queue so work is never lost
    queueForLater();
    toast('Bağlantı hatası: Yoklama bekleyen kuyruğa alındı.');
    await context.refresh();
    return false;
  }
}

/**
 * Handles 1-tap "Oturumu Yenile ve Kaydet" when the 1-hour Google OAuth token expires (`401`).
 */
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

/**
 * Flushes any queued offline attendances from `localStorage` once internet connection is restored.
 */
export async function flushOfflineAttendanceQueue(context: FeatureContext): Promise<number> {
  const queue = getOfflineAttendanceQueue();
  if (!queue.length) return 0;
  const token = context.getState().session.accessToken;
  if (!token) return 0;

  let flushed = 0;
  const groups = context.getState().classes.groups || [];

  for (const item of queue) {
    const state = context.getState();
    if (item.spreadsheetId !== state.classes.activeNotebookId) continue;
    if (item.teacherEmail && item.teacherEmail !== state.session.email) continue;
    const grp = groups.find((g) => g.yoklamaId === item.yoklamaId);
    if (!grp) continue;
    try {
      const res = await appendAttendanceSessionColumn(token, {
        spreadsheetId: item.spreadsheetId,
        group: grp,
        headerTitle: item.headerTitle,
        teacherNote: item.teacherNote,
        teacherEmail: item.teacherEmail,
        marksByStudentNo: item.marksByStudentNo
      });
      dequeueOfflineAttendance(item.id);
      applySavedSessionLocally(grp, item.headerTitle, item.marksByStudentNo, res.expandedColumnsBy, context);
      flushed++;
    } catch {
      break;
    }
  }

  if (flushed > 0) {
    toast(`Bekleyen ${flushed} çevrimdışı yoklama Google Sheets’e gönderildi.`);
    await context.refresh();
  }
  return flushed;
}
