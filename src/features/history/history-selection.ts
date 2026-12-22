/**
 * History Multi-Selection State & Action Subsystem
 * Vibecoding-Safe Native DOM Architecture
 * Features Layer (Layer 2) - History domain
 */

import type { FeatureContext, AttendanceRecord } from '../../data/models/types';
import { toast } from '../../shared/toast';

// Selection mode toggle state (false by default for clean view)
let selectionModeActive = false;

// In-memory set of selected attendance IDs (survives tab switches and grouping mode changes)
const selectedAttendanceIds = new Set<string>();

/**
 * Checks whether selection/download mode is currently active.
 */
export function isSelectionModeActive(): boolean {
  return selectionModeActive;
}

/**
 * Toggles selection mode on/off. If turning off, clears selections.
 */
export function toggleSelectionMode(): boolean {
  selectionModeActive = !selectionModeActive;
  if (!selectionModeActive) {
    selectedAttendanceIds.clear();
  }
  return selectionModeActive;
}

/**
 * Checks if a specific attendance session is selected.
 */
export function isAttendanceSelected(id: string): boolean {
  return selectedAttendanceIds.has(id);
}

/**
 * Checks if all items in a group are selected.
 */
export function isGroupFullySelected(items: AttendanceRecord[]): boolean {
  if (!items.length) return false;
  return items.every((h) => selectedAttendanceIds.has(h.id));
}

/**
 * Checks if some (but not all) items in a group are selected.
 */
export function isGroupPartiallySelected(items: AttendanceRecord[]): boolean {
  if (!items.length) return false;
  const count = items.filter((h) => selectedAttendanceIds.has(h.id)).length;
  return count > 0 && count < items.length;
}

/**
 * Toggles selection of a single card/group (all sessions within that card).
 */
export function toggleGroupSelection(items: AttendanceRecord[]): boolean {
  const allSelected = isGroupFullySelected(items);
  if (allSelected) {
    items.forEach((h) => selectedAttendanceIds.delete(h.id));
    return false;
  }
  items.forEach((h) => selectedAttendanceIds.add(h.id));
  return true;
}

/**
 * Toggles selection of an entire date/week/month bucket.
 */
export function toggleBucketSelection(bucketItems: AttendanceRecord[]): boolean {
  const allSelected = isGroupFullySelected(bucketItems);
  if (allSelected) {
    bucketItems.forEach((h) => selectedAttendanceIds.delete(h.id));
    return false;
  }
  bucketItems.forEach((h) => selectedAttendanceIds.add(h.id));
  return true;
}

/**
 * Toggles select all across all visible history records.
 */
export function toggleSelectAllHistory(records: AttendanceRecord[]): boolean {
  const allSelected = records.length > 0 && records.every((h) => selectedAttendanceIds.has(h.id));
  if (allSelected) {
    selectedAttendanceIds.clear();
    return false;
  }
  records.forEach((h) => selectedAttendanceIds.add(h.id));
  return true;
}

/**
 * Clears all current selections.
 */
export function clearHistorySelection(): void {
  selectedAttendanceIds.clear();
}

/**
 * Returns array of currently selected attendance records.
 */
export function getSelectedHistoryRecords(allRecords: AttendanceRecord[]): AttendanceRecord[] {
  return allRecords.filter((h) => selectedAttendanceIds.has(h.id));
}

/**
 * Returns the count of currently selected attendance sessions.
 */
export function getSelectedHistoryCount(): number {
  return selectedAttendanceIds.size;
}

/**
 * Triggers batch export for all selected records in given format.
 */
export async function downloadSelectedExport(
  format: 'pdf' | 'csv' | 'word' | 'blank-pdf',
  context: FeatureContext
): Promise<void> {
  const state = context.getState();
  const selected = getSelectedHistoryRecords(state.history.records);

  if (!selected.length) {
    toast('Lütfen en az bir yoklama seçin.');
    return;
  }

  const title = `Toplu Yoklama (${selected.length} Ders)`;

  if (format === 'pdf') {
    const { downloadMasterRangePdf } = await import('./pdf-master');
    await downloadMasterRangePdf(selected, title, context);
  } else if (format === 'blank-pdf') {
    const { previewBlankLists } = await import('./pdf-backup');
    const ids = new Set(selected.map(record => record.listId));
    await previewBlankLists(state.classes.lists.filter(list => ids.has(list.id)), title);
  } else if (format === 'csv') {
    const { downloadAttendanceCsv } = await import('./export-formats');
    await downloadAttendanceCsv(selected, title, context);
  } else if (format === 'word') {
    const { downloadAttendanceWord } = await import('./export-formats');
    await downloadAttendanceWord(selected, title, context);
  }
}
