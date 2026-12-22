/**
 * Strongly-Typed Local Storage Helpers
 * Thin Operator & Reporting Architecture
 */

import { STORAGE_KEYS } from './keys';
import type {
  ConnectedNotebook,
  PendingAttendancePayload
} from '../models/types';

export function getSavedNotebooks(): ConnectedNotebook[] {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEYS.CONNECTED_NOTEBOOKS);
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}

export function saveNotebooks(_notebooks: ConnectedNotebook[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.CONNECTED_NOTEBOOKS);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clears account-scoped UI preferences on logout or account switch.
 * Deliberately preserves legacy `OFFLINE_QUEUE` so records belonging to
 * another account or an unknown owner are never silently deleted.
 */
export function clearAccountLocalPreferences(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.CONNECTED_NOTEBOOKS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID);
    localStorage.removeItem(STORAGE_KEYS.STARRED_GROUPS);
    localStorage.removeItem(STORAGE_KEYS.RECENT_SAVE_TIMESTAMPS);
    localStorage.removeItem(STORAGE_KEYS.SEEN_PATTERNS);
  } catch {
    // Ignore storage errors
  }
}

export function getSavedActiveNotebookId(): string {
  if (typeof localStorage === 'undefined') return '';
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID) || '';
  } catch {
    return '';
  }
}

export function saveActiveNotebookId(fileId: string): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID, fileId);
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedStarredGroups(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STARRED_GROUPS);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveStarredGroups(ids: string[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.STARRED_GROUPS, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRecentSaveTimestamps(): Record<string, number> {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_SAVE_TIMESTAMPS);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function recordSaveTimestamp(yoklamaKey: string, timestampMs = Date.now()): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const map = getRecentSaveTimestamps();
    map[yoklamaKey] = timestampMs;
    localStorage.setItem(STORAGE_KEYS.RECENT_SAVE_TIMESTAMPS, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getOfflineAttendanceQueue(): PendingAttendancePayload[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
    return raw ? (JSON.parse(raw) as PendingAttendancePayload[]) : [];
  } catch {
    return [];
  }
}

export function saveOfflineAttendanceQueue(queue: PendingAttendancePayload[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (!queue.length) {
      localStorage.removeItem(STORAGE_KEYS.OFFLINE_QUEUE);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
  } catch {
    // Ignore storage quota errors
  }
}

export function dequeueOfflineAttendance(id: string): void {
  const next = getOfflineAttendanceQueue().filter((item) => item.id !== id);
  saveOfflineAttendanceQueue(next);
}
