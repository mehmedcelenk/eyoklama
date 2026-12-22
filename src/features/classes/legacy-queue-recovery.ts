/**
 * Safe One-Way Recovery for Legacy Pending Offline Queue Items
 * - Never creates new offline queue items.
 * - Never shows, sends, or deletes records with unknown owner (`!teacherEmail`)
 *   or records belonging to another account.
 * - Verifies whether each item already exists in Google Sheets before writing.
 */

import {
  type AttendanceSymbol,
  type FeatureContext,
  type NotebookGroup,
  type PendingAttendancePayload,
  appendAttendanceSessionColumn,
  dequeueOfflineAttendance,
  findWrittenAttendanceColumn,
  getOfflineAttendanceQueue
} from '../../data/index';
import { toast } from '../../shared/toast';

function normalizeEmail(email?: string): string {
  return (email || '').trim().toLowerCase();
}

/**
 * Returns only legacy pending items whose owner (`teacherEmail`) explicitly matches
 * the active signed-in account and active notebook.
 */
export function getRecoverableLegacyQueueItems(
  context: FeatureContext
): PendingAttendancePayload[] {
  const state = context.getState();
  const activeEmail = normalizeEmail(state.session.email);
  const activeNotebookId = state.classes.activeNotebookId || '';
  if (!activeEmail || !activeNotebookId) return [];

  return getOfflineAttendanceQueue().filter((item) => {
    const ownerEmail = normalizeEmail(item.teacherEmail);
    // Stop condition: never touch items with unknown owner or different account
    if (!ownerEmail || ownerEmail !== activeEmail) return false;
    return item.spreadsheetId === activeNotebookId;
  });
}

export type ApplySavedLocallyFn = (
  group: NotebookGroup,
  headerTitle: string,
  marksByStudentNo: Record<string, AttendanceSymbol>,
  expandedBy: number,
  context: FeatureContext
) => string;

let isRecoveringLegacyQueue = false;

/**
 * Recovers verified legacy queue items for the active account and removes only
 * items confirmed written to Google Sheets.
 */
export async function recoverLegacyOfflineQueue(
  context: FeatureContext,
  applySavedLocally: ApplySavedLocallyFn
): Promise<number> {
  if (isRecoveringLegacyQueue) return 0;
  const token = context.getState().session.accessToken;
  if (!token) return 0;

  const items = getRecoverableLegacyQueueItems(context);
  if (!items.length) return 0;

  isRecoveringLegacyQueue = true;
  let recovered = 0;

  try {
    for (const item of items) {
      if (context.getState().session.accessToken !== token) break;
      const groups = context.getState().classes.groups || [];
      const grp = groups.find((g) => g.yoklamaId === item.yoklamaId);
      if (!grp) continue;

      try {
        const minCol = 3 + (grp.sessionHeaders?.length ?? 0);
        const check = await findWrittenAttendanceColumn(token, {
          spreadsheetId: item.spreadsheetId,
          group: grp,
          headerTitle: item.headerTitle,
          marksByStudentNo: item.marksByStudentNo,
          minColumnIndex: Math.max(3, minCol - 5)
        });
        if (context.getState().session.accessToken !== token) break;

        let expandedBy = 0;
        if (!check.found) {
          const res = await appendAttendanceSessionColumn(token, {
            spreadsheetId: item.spreadsheetId,
            group: grp,
            headerTitle: item.headerTitle,
            teacherNote: item.teacherNote,
            teacherEmail: item.teacherEmail,
            marksByStudentNo: item.marksByStudentNo,
            columnIndexOverride: check.nextColumnIndex
          });
          expandedBy = res.expandedColumnsBy;
        }

        dequeueOfflineAttendance(item.id);
        if (context.getState().session.accessToken !== token) break;
        applySavedLocally(grp, item.headerTitle, item.marksByStudentNo, expandedBy, context);
        recovered++;
      } catch {
        break;
      }
    }
  } finally {
    isRecoveringLegacyQueue = false;
  }

  if (recovered > 0 && context.getState().session.accessToken === token) {
    toast(`Eski bekleyen ${recovered} yoklama güvenle aktarıldı.`);
    await context.refresh();
  }
  return recovered;
}
