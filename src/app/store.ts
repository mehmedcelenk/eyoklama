/**
 * Centralized 3-Slice Application State Store
 * Thin Operator & Reporting Architecture (session, classes, history)
 */

import type { AppState, StateUpdater } from '../data/models/types';
import {
  getSavedActiveNotebookId,
  getSavedNotebooks,
  getSavedStarredGroups
} from '../data/storage/local-storage';

function createInitialState(): AppState {
  return {
    session: {
      isAuthenticated: false,
      displayName: '',
      email: '',
      accessToken: '',
      currentTab: 'classes'
    },
    classes: {
      notebooks: getSavedNotebooks(),
      activeNotebookId: getSavedActiveNotebookId(),
      groups: [],
      starredIds: getSavedStarredGroups(),
      lists: [],
      isLoading: false
    },
    history: {
      records: [],
      groupingMode: 'day',
      groupIndex: {},
      sessionDetailsCache: {},
      showArchived: false
    }
  };
}

let currentState: AppState = createInitialState();
const listeners = new Set<(state: AppState) => void>();

/**
 * Returns current snapshot of application state.
 */
export function getState(): AppState {
  return currentState;
}

/**
 * Updates application state and notifies all registered subscribers.
 * Supports slice-level shallow merging for immutability and predictability.
 */
export function setState(updater: StateUpdater): void {
  const partial = typeof updater === 'function' ? updater(currentState) : updater;
  currentState = {
    ...currentState,
    session: partial.session ? { ...currentState.session, ...partial.session } : currentState.session,
    classes: partial.classes ? { ...currentState.classes, ...partial.classes } : currentState.classes,
    history: partial.history ? { ...currentState.history, ...partial.history } : currentState.history
  };

  listeners.forEach((listener) => {
    try {
      listener(currentState);
    } catch (err) {
      console.error('[Store] Listener error:', err);
    }
  });
}

/**
 * Subscribes a listener function to state changes.
 * Returns an unsubscribe callback.
 */
export function subscribe(listener: (state: AppState) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Resets state back to clean initial state.
 */
export function resetState(): void {
  currentState = createInitialState();
  listeners.forEach((l) => {
    try {
      l(currentState);
    } catch (err) {
      console.error('[Store] Listener error:', err);
    }
  });
}

export const store = {
  getState,
  setState,
  subscribe,
  resetState
};
