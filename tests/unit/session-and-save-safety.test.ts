import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearCachedGoogleSession,
  getCachedGoogleSession,
  saveCachedGoogleSession
} from '../../src/data/google/auth';
import { findWrittenAttendanceColumn } from '../../src/data/google/sheets-append';
import { computeControlledRosterDiff } from '../../src/data/google/sheets-diff';
import type { AppState, FeatureContext, NotebookGroup } from '../../src/data/models/types';
import { STORAGE_KEYS } from '../../src/data/storage/keys';
import { saveOfflineAttendanceQueue } from '../../src/data/storage/local-storage';
import { handleGoogleSignIn } from '../../src/features/auth/auth-view';
import { logout } from '../../src/features/auth/logout';
import { renderClassesView } from '../../src/features/classes/classes-view';
import { discoverAndLoadInitialNotebooks } from '../../src/features/classes/notebook-connect';
import { renderRosterUpdateModalHtml } from '../../src/features/classes/roster-update-view';
import {
  cycleStudentAttendanceMark,
  getTakeAttendanceState,
  openTakeAttendanceForGroup,
  resetTakeAttendanceState,
  submitTakeAttendance
} from '../../src/features/classes/take-attendance';
import { openTeachersSubView, renderTeachersSubViewHtml, resetSharingViewState } from '../../src/features/settings/sharing-view';
import { makeMockContext, sampleGroup } from './attendance-fixture';

function createContext(initial: Partial<AppState> = {}): {
  context: FeatureContext;
  getState: () => AppState;
} {
  let state: AppState = {
    session: {
      isAuthenticated: true,
      userId: 'user-a',
      displayName: 'Hesap A',
      email: 'a@okul.edu.tr',
      accessToken: 'token-a',
      currentTab: 'classes',
      ...initial.session
    },
    classes: {
      notebooks: [],
      activeNotebookId: '',
      groups: [],
      starredIds: [],
      lists: [],
      isLoading: false,
      ...initial.classes
    },
    history: {
      records: [],
      groupingMode: 'day',
      groupIndex: {},
      sessionDetailsCache: {},
      showArchived: false,
      ...initial.history
    }
  };

  const context: FeatureContext = {
    getState: () => state,
    setState: (updater) => {
      const partial = typeof updater === 'function' ? updater(state) : updater;
      state = {
        ...state,
        session: partial.session ? { ...state.session, ...partial.session } : state.session,
        classes: partial.classes ? { ...state.classes, ...partial.classes } : state.classes,
        history: partial.history ? { ...state.history, ...partial.history } : state.history
      };
    },
    navigate: () => {},
    refresh: async () => {},
    updateTopBar: () => {}
  };

  return { context, getState: () => state };
}

beforeEach(() => {
  localStorage.clear();
  resetTakeAttendanceState();
  resetSharingViewState();
  document.body.innerHTML = '<div id="classesPage"></div><div id="appView"></div><div id="loginView" class="hidden"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  delete window.google;
});

describe('03 · Session & Account Isolation (A -> B)', () => {
  it('never stores accessToken in localStorage and purges legacy cached session', () => {
    localStorage.setItem(
      'eyoklama_cached_google_session',
      JSON.stringify({ accessToken: 'old-secret', email: 'a@okul.edu.tr', expiresAt: Date.now() + 60000 })
    );
    expect(getCachedGoogleSession()).toBeNull();
    expect(localStorage.getItem('eyoklama_cached_google_session')).toBeNull();

    saveCachedGoogleSession({
      userId: 'u1',
      displayName: 'Test',
      email: 'a@okul.edu.tr',
      accessToken: 'secret-token'
    });
    expect(localStorage.getItem('eyoklama_cached_google_session')).toBeNull();
    clearCachedGoogleSession();
  });

  it('clears previous account notebooks, groups, history, and local prefs on logout', async () => {
    localStorage.setItem(STORAGE_KEYS.CONNECTED_NOTEBOOKS, JSON.stringify([{ fileId: 'priv-a', name: 'Gizli A' }]));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID, 'priv-a');
    localStorage.setItem(STORAGE_KEYS.STARRED_GROUPS, JSON.stringify(['g-a']));
    vi.stubGlobal('confirm', () => true);

    const { context, getState } = createContext({
      classes: {
        notebooks: [{ fileId: 'priv-a', name: 'Gizli A', ownedByMe: true, canEdit: true }],
        activeNotebookId: 'priv-a',
        groups: [sampleGroup],
        starredIds: ['g-a'],
        lists: [],
        isLoading: false
      }
    });

    await logout(context);
    expect(getState().session.isAuthenticated).toBe(false);
    expect(getState().session.accessToken).toBe('');
    expect(getState().classes.notebooks).toEqual([]);
    expect(getState().classes.groups).toEqual([]);
    expect(getState().classes.starredIds).toEqual([]);
    expect(localStorage.getItem(STORAGE_KEYS.CONNECTED_NOTEBOOKS)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID)).toBeNull();
  });

  it('clears seen absence patterns and unknown-owner local prefs on logout or fresh account sign-in', async () => {
    localStorage.setItem(STORAGE_KEYS.SEEN_PATTERNS, JSON.stringify(['101::Pazartesi']));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID, 'priv-a');
    localStorage.setItem(STORAGE_KEYS.STARRED_GROUPS, JSON.stringify(['g-a']));
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: (cfg) => ({
            requestAccessToken: () =>
              cfg.callback({
                access_token: 'token-b',
                scope: 'openid email profile https://www.googleapis.com/auth/drive.file'
              })
          })
        }
      }
    };
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ sub: 'u-b', name: 'Hesap B', email: 'b@okul.edu.tr' })
      })
    );

    const { context } = createContext({
      session: { isAuthenticated: false, displayName: '', email: '', accessToken: '', currentTab: 'classes' }
    });
    await handleGoogleSignIn(context, 'default');

    expect(localStorage.getItem(STORAGE_KEYS.SEEN_PATTERNS)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.ACTIVE_NOTEBOOK_ID)).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.STARRED_GROUPS)).toBeNull();
  });

  it('ignores late teacher permissions response from Account A after switching to Account B', async () => {
    let resolvePermA!: (value: unknown) => void;
    const permAPromise = new Promise((resolve) => {
      resolvePermA = resolve;
    });
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(permAPromise));

    const { context } = createContext({
      session: { isAuthenticated: true, userId: 'a', displayName: 'A', email: 'a@okul.edu.tr', accessToken: 'token-a', currentTab: 'settings' }
    });
    const pending = openTeachersSubView('nb-a', context);

    // Switch to Account B and reset sharing view
    resetSharingViewState();
    context.setState({
      session: { isAuthenticated: true, userId: 'b', displayName: 'B', email: 'b@okul.edu.tr', accessToken: 'token-b' }
    });

    resolvePermA({
      ok: true,
      json: async () => ({
        permissions: [{ id: 'p1', emailAddress: 'gizli-hoca-a@okul.edu.tr', role: 'writer' }]
      })
    });
    await pending;

    expect(renderTeachersSubViewHtml('nb-b')).not.toContain('gizli-hoca-a@okul.edu.tr');
  });

  it('shows legacy recovery banner on home screen only for verified matching account', () => {
    saveOfflineAttendanceQueue([
      {
        id: 'mine-1',
        spreadsheetId: 'sheet-1',
        yoklamaId: 'yok_9a',
        sheetId: 200,
        groupName: '9-A',
        headerTitle: '22.11.2026 · 09:15',
        takenAtIso: '2026-11-22T09:15:00.000Z',
        teacherNote: 'Mehmet Hoca',
        teacherEmail: 'mehmet@okul.edu.tr',
        marksByStudentNo: { '101': '+', '102': '-' },
        createdAtMs: 1000
      },
      {
        id: 'unknown-1',
        spreadsheetId: 'sheet-1',
        yoklamaId: 'yok_9a',
        sheetId: 200,
        groupName: '9-A',
        headerTitle: '21.11.2026 · 09:15',
        takenAtIso: '2026-11-21T09:15:00.000Z',
        teacherNote: 'Bilinmiyor',
        marksByStudentNo: { '101': '-', '102': '-' },
        createdAtMs: 900
      }
    ]);
    const { context } = makeMockContext();
    renderClassesView(context);
    const html = document.getElementById('classesPage')?.innerHTML || '';
    expect(html).toContain('hesabınıza ait 1 bekleyen kayıt bulundu');
    expect(html).toContain('data-action="recover-legacy-queue"');
  });

  it('ignores late Drive response from Account A when Account B is already active', async () => {
    let resolveAccountA!: (value: unknown) => void;
    const accountAPromise = new Promise((resolve) => {
      resolveAccountA = resolve;
    });

    const fetchMock = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      const auth = (init?.headers as Record<string, string>)?.Authorization || '';
      if (auth === 'Bearer token-a') {
        return accountAPromise;
      }
      if (url.includes('drive/v3/files')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            files: [{ id: 'nb-b', name: 'eYoklama — Hesap B', ownedByMe: true, capabilities: { canEdit: true } }]
          })
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          spreadsheetId: 'nb-b',
          properties: { title: 'eYoklama — Hesap B' },
          sheets: []
        })
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { context, getState } = createContext({
      session: { isAuthenticated: true, userId: 'a', displayName: 'A', email: 'a@okul.edu.tr', accessToken: 'token-a', currentTab: 'classes' }
    });

    const loadA = discoverAndLoadInitialNotebooks(context);

    // Switch to Account B while Account A's Drive call is still in flight
    context.setState({
      session: { isAuthenticated: true, userId: 'b', displayName: 'B', email: 'b@okul.edu.tr', accessToken: 'token-b' },
      classes: { notebooks: [], activeNotebookId: '', groups: [], lists: [], isLoading: false, loadError: undefined }
    });

    await discoverAndLoadInitialNotebooks(context);
    expect(getState().classes.notebooks?.map((n) => n.fileId)).toEqual(['nb-b']);

    // Now Account A's late response finally resolves
    resolveAccountA({
      ok: true,
      json: async () => ({
        files: [{ id: 'nb-a-private', name: 'eYoklama — Gizli A', ownedByMe: true, capabilities: { canEdit: true } }]
      })
    });
    await loadA;

    // Account B's list must remain untouched!
    expect(getState().classes.notebooks?.map((n) => n.fileId)).toEqual(['nb-b']);
  });

  it('shows retry button instead of new-notebook onboarding when Drive discovery fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    const { context, getState } = createContext();

    await discoverAndLoadInitialNotebooks(context);
    expect(getState().classes.loadError).toBeTruthy();

    renderClassesView(context);
    const html = document.getElementById('classesPage')?.innerHTML || '';
    expect(html).toContain('data-action="retry-load-notebooks"');
    expect(html).toContain('Tekrar Dene');
    expect(html).not.toContain('data-action="open-create-wizard"');
  });
});

describe('03 · Dropped Response Verification & Duplicate Prevention', () => {
  it('verifies Google Sheets before retrying after dropped response and avoids creating a second column', async () => {
    const { context } = makeMockContext();
    const fetchMock = vi
      .fn()
      // 1st attempt: server commits column, but network response drops
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      // 2nd attempt (retry): pre-write check reads column D and finds exact match!
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          values: [['22.11.2026 · 09:15 · Matematik', '+', '-', '']]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    openTakeAttendanceForGroup(sampleGroup, new Date('2026-11-22T09:15:00'));
    getTakeAttendanceState().courseName = 'Matematik';
    cycleStudentAttendanceMark('101'); // '+'

    const first = await submitTakeAttendance(context, true);
    expect(first).toBe(false);
    expect(getTakeAttendanceState().saveErrorKind).toBe('uncertain');
    expect(getTakeAttendanceState().saveErrorMessage).toContain('Kayıt doğrulanamadı');
    expect(getTakeAttendanceState().marksByStudentNo['101']).toBe('+');

    const retry = await submitTakeAttendance(context, true);
    expect(retry).toBe(true);
    // Only 2 fetch calls total: initial failed write + verification GET (ZERO duplicate POST!)
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/values/');
  });

  it('keeps verification requirement even if user retries while offline before reconnecting', async () => {
    const { context } = makeMockContext();
    const fetchMock = vi
      .fn()
      // 1st attempt: network response drops after server commits column D
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      // 3rd attempt (after reconnect): verification GET finds column D
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          values: [['22.11.2026 · 09:15 · Matematik', '+', '-', '']]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    openTakeAttendanceForGroup(sampleGroup, new Date('2026-11-22T09:15:00'));
    getTakeAttendanceState().courseName = 'Matematik';
    cycleStudentAttendanceMark('101'); // '+'

    expect(await submitTakeAttendance(context, true)).toBe(false);
    expect(getTakeAttendanceState().saveErrorKind).toBe('uncertain');

    // User loses internet and taps Retry while offline
    vi.stubGlobal('navigator', { onLine: false });
    expect(await submitTakeAttendance(context, true)).toBe(false);
    expect(getTakeAttendanceState().saveErrorKind).toBe('uncertain');
    expect(getTakeAttendanceState().saveErrorMessage).toContain('doğrulanamadı');

    // Internet returns; retry MUST still verify via GET and NOT write a second column
    vi.stubGlobal('navigator', { onLine: true });
    expect(await submitTakeAttendance(context, true)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/values/');
  });

  it('falls back to row-only range when bounded verification range returns 400 (exceeds grid limits)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 400 })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          values: [
            ['ÖğrenciNo', '101', '102', '103'],
            ['İsimler', 'Ayşe', 'Ali', 'Eski'],
            ['Durum', 'aktif', 'aktif', 'pasif']
          ]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    const res = await findWrittenAttendanceColumn('tok', {
      spreadsheetId: 'sheet-1',
      group: sampleGroup,
      headerTitle: '22.11.2026 · 09:15',
      marksByStudentNo: { '101': '+', '102': '-' },
      minColumnIndex: 26
    });
    expect(res.found).toBe(false);
    expect(res.nextColumnIndex).toBe(26);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(decodeURIComponent(String(fetchMock.mock.calls[1]?.[0]))).toContain("'9-A'!1:4");
  });

  it('ignores late save completion if session changed while write was in flight', async () => {
    let resolveWrite!: (value: unknown) => void;
    const writePromise = new Promise((resolve) => {
      resolveWrite = resolve;
    });
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(writePromise));

    const { context, state } = makeMockContext();
    openTakeAttendanceForGroup(sampleGroup, new Date('2026-11-22T09:15:00'));
    const inFlight = submitTakeAttendance(context, true);

    // Account switches while write is still in flight
    context.setState({
      session: { isAuthenticated: true, email: 'b@okul.edu.tr', accessToken: 'token-b' },
      classes: { activeNotebookId: 'sheet-b', groups: [] }
    });

    resolveWrite({ ok: true, json: async () => ({}) });
    expect(await inFlight).toBe(false);
    expect(state.classes.groups).toEqual([]);
  });
});

describe('03 · Roster Preview Summary & Error Gating', () => {
  it('reports total filled rows and missing studentNo count without showing fake zero diffs or Apply button', () => {
    const groups: NotebookGroup[] = [
      {
        yoklamaId: 'y_2a',
        sheetId: 200,
        name: '2A',
        students: [{ studentNo: '101', fullName: 'Ayşe Yılmaz', status: 'aktif' }]
      }
    ];
    const analysis = computeControlledRosterDiff(groups, [
      { studentNo: '101', fullName: 'Ayşe Yılmaz', groupName: '2A', rowNumber: 2 },
      { studentNo: '', fullName: 'Numarasız Öğrenci', groupName: '2A', rowNumber: 3 },
      { studentNo: '102', fullName: 'Yeni Öğrenci', groupName: '2A', rowNumber: 4 }
    ]);

    expect(analysis.isSafe).toBe(false);
    expect(analysis.items).toEqual([]);
    expect(analysis.summary.totalStudents).toBe(3);
    expect(analysis.summary.missingStudentNoCount).toBe(1);
    expect(analysis.summary.missingStudentNoRows).toEqual([3]);
    expect(analysis.summary.addedCount).toBeNull();
    expect(analysis.summary.transferredCount).toBeNull();

    const { context } = createContext({ classes: { groups, lists: [], isLoading: false } });
    const html = renderRosterUpdateModalHtml(
      {
        isOpen: true,
        mode: 'diff',
        isBusy: false,
        errorMsg: analysis.safetyError || '',
        diffItems: analysis.items,
        diffSummary: analysis.summary,
        selectedDiffIds: new Set(),
        allowBulkLossOverride: false,
        mappingDraft: null
      },
      context
    );

    expect(html).toContain('Listeniz kontrol edildi.');
    expect(html).toContain('3 öğrenci bulundu');
    expect(html).toContain('1 eksik öğrenci numarası');
    expect(html).toContain('Henüz hiçbir kayıt değiştirilmedi.');
    expect(html).toContain('Sorunu Düzelt');
    expect(html).not.toContain('0 yeni öğrenci');
    expect(html).not.toContain('roster-apply-selected-diffs');
  });
});
