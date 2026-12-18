import { vi } from 'vitest';
import type { AppState, FeatureContext, NotebookGroup } from '../../src/data/models/types';

export const sampleGroup: NotebookGroup = {
  yoklamaId: 'yok_9a',
  sheetId: 200,
  name: '9-A',
  totalColumns: 26,
  sessionHeaders: [],
  sessionColumns: [],
  students: [
    { studentNo: '101', fullName: 'Ayşe Yılmaz', status: 'aktif' },
    { studentNo: '102', fullName: 'Ali Kaya', status: 'aktif' },
    { studentNo: '103', fullName: 'Eski Pasif Öğrenci', status: 'pasif' }
  ]
};

export function makeMockContext(): { state: AppState; context: FeatureContext } {
  const state: AppState = {
    session: {
      isAuthenticated: true,
      displayName: 'Mehmet Hoca',
      email: 'mehmet@okul.edu.tr',
      accessToken: 'tok-valid',
      currentTab: 'classes'
    },
    classes: {
      notebooks: [
        {
          fileId: 'sheet-1',
          name: 'eYoklama — Atatürk Lisesi',
          ownedByMe: true,
          canEdit: true
        }
      ],
      activeNotebookId: 'sheet-1',
      groups: [JSON.parse(JSON.stringify(sampleGroup)) as NotebookGroup],
      starredIds: [],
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

  const context: FeatureContext = {
    getState: () => state,
    setState: (updater) => {
      const partial = typeof updater === 'function' ? updater(state) : updater;
      if (partial.session) state.session = { ...state.session, ...partial.session };
      if (partial.classes) state.classes = { ...state.classes, ...partial.classes };
      if (partial.history) state.history = { ...state.history, ...partial.history };
    },
    navigate: vi.fn(),
    refresh: vi.fn().mockResolvedValue(undefined),
    updateTopBar: vi.fn()
  };

  return { state, context };
}

