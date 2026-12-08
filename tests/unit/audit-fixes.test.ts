import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shouldSkipClickDelegation } from '../../src/app/shell';
import { syncUpdatedGroupsToSheets } from '../../src/data/google/sheets-diff';
import type { AppState, FeatureContext, NotebookGroup } from '../../src/data/models/types';
import { filterHistoryRecords, resetHistoryFilterState } from '../../src/features/history/history-filter';
import { handleSettingsAction, renderSettingsPageActionsHtml, renderSettingsView, resetSharingState } from '../../src/features/settings/settings-view';

function makeContext(ownedByMe: boolean, canEdit = true): { state: AppState; context: FeatureContext } {
  const state: AppState = {
    session: {
      isAuthenticated: true,
      displayName: 'Ayşe Müdür',
      email: 'mudur@okul.edu.tr',
      accessToken: 'tok-test',
      currentTab: 'settings'
    },
    classes: {
      notebooks: [
        {
          fileId: 'nb-1',
          name: 'eYoklama — Atatürk Lisesi',
          ownedByMe,
          canEdit,
          meta: {
            notebookName: 'eYoklama — Atatürk Lisesi',
            version: 4,
            sortMode: 'alfabetik',
            courseTags: ['Matematik'],
            createdAt: '2026-11-22T00:00:00.000Z'
          }
        }
      ],
      activeNotebookId: 'nb-1',
      groups: [
        {
          yoklamaId: 'y_2a',
          sheetId: 200,
          name: '2A',
          students: [{ studentNo: '101', fullName: 'Ali Kaya', status: 'aktif' }]
        }
      ],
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

beforeEach(() => {
  localStorage.clear();
  resetSharingState();
  resetHistoryFilterState();
  document.body.innerHTML = '<section id="settingsPage"></section>';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Audit Fix #1: Click Delegation Guard (shell.ts)', () => {
  it('skips SELECT, TEXTAREA, and text/date/email INPUTs in click delegation, but allows buttons, checkboxes, and radios', () => {
    const sel = document.createElement('select');
    const ta = document.createElement('textarea');
    const txt = document.createElement('input');
    txt.type = 'text';
    const dateIn = document.createElement('input');
    dateIn.type = 'date';
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    const rad = document.createElement('input');
    rad.type = 'radio';
    const btn = document.createElement('button');

    expect(shouldSkipClickDelegation(sel)).toBe(true);
    expect(shouldSkipClickDelegation(ta)).toBe(true);
    expect(shouldSkipClickDelegation(txt)).toBe(true);
    expect(shouldSkipClickDelegation(dateIn)).toBe(true);
    expect(shouldSkipClickDelegation(chk)).toBe(false);
    expect(shouldSkipClickDelegation(rad)).toBe(false);
    expect(shouldSkipClickDelegation(btn)).toBe(false);
  });
});

describe('Audit Fix #2: Öğrenci Özeti Dynamic Range & Row Expansion (sheets-diff.ts)', () => {
  it('expands Öğrenci Özeti rowCount when needed, clears A1:F, and writes exact row count range', async () => {
    const fetchMock = vi
      .fn()
      // 1. GET spreadsheet metadata (Öğrenci Özeti has only 2 rows!)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          sheets: [{ properties: { sheetId: 100, title: 'Öğrenci Özeti', gridProperties: { rowCount: 2 } } }]
        })
      })
      // 2. POST :batchUpdate (appendDimension ROWS)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
      // 3. POST /values/'Öğrenci Özeti'!A1:F:clear
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
      // 4. POST /values:batchUpdate
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });

    vi.stubGlobal('fetch', fetchMock);

    const groups: NotebookGroup[] = [
      {
        yoklamaId: 'y_2a',
        sheetId: 200,
        name: '2A',
        students: [
          { studentNo: '101', fullName: 'Ada', status: 'aktif' },
          { studentNo: '102', fullName: 'Can', status: 'aktif' },
          { studentNo: '103', fullName: 'Ece', status: 'aktif' }
        ]
      }
    ];

    // 4 summary rows (1 header + 3 students) > currentRowCount (2) -> triggers appendDimension!
    await syncUpdatedGroupsToSheets('tok', 'sheet-1', new Set([200]), groups);

    expect(fetchMock).toHaveBeenCalledTimes(4);
    const appendBody = JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string);
    expect(appendBody.requests[0]?.appendDimension).toMatchObject({
      sheetId: 100,
      dimension: 'ROWS'
    });
    expect(String(fetchMock.mock.calls[2]?.[0])).toContain(':clear');

    const writeBody = JSON.parse(fetchMock.mock.calls[3]?.[1]?.body as string);
    expect(writeBody.data[0]?.range).toBe("'Öğrenci Özeti'!A1:F4");
  });
});

describe('Audit Fix #4: iOS Settings Screen, Auto-Loading 2-Step Teachers & Drive Trash (settings-view.ts)', () => {
  it('renders clean 2-section main settings and opens notebook drill-down on click', async () => {
    const { context } = makeContext(true, true);
    context.refresh = vi.fn().mockImplementation(async () => {
      renderSettingsView(context);
    });
    renderSettingsView(context);
    const mainHtml = document.getElementById('settingsPage')?.innerHTML || '';

    expect(mainHtml).toContain('Hesabım');
    expect(mainHtml).toContain('Ayşe Müdür');
    expect(mainHtml).toContain('Yoklama Defterlerim');
    expect(mainHtml).toContain('Aktif ✓');
    expect(mainHtml).toContain('+ Yeni Defter');
    expect(mainHtml).not.toContain('Seçili Defter');
    expect(mainHtml).not.toContain('<input');
    expect(mainHtml).not.toContain('<select');

    // Drill-down on notebook click opens its dedicated settings sub-screen
    await handleSettingsAction('settings-open-notebook-detail', { fileId: 'nb-1' }, document.createElement('button'), context);
    const detailHtml = document.getElementById('settingsPage')?.innerHTML || '';
    const dockHtml = renderSettingsPageActionsHtml(context);
    expect(detailHtml).not.toContain('← Ayarlar');
    expect(detailHtml).toContain('Aktif Defter ✓');
    expect(dockHtml).toContain('Google Sheet’te Aç');
    expect(dockHtml).toContain('Yeni Yoklama Ekle');
    expect(dockHtml).toContain('Ayarlar');
    expect(dockHtml).toContain('Defteri Sil');

    await handleSettingsAction('settings-open-advanced', {}, document.createElement('button'), context);
    const advHtml = document.getElementById('settingsPage')?.innerHTML || '';
    expect(advHtml).toContain('Hocalar ve Erişim');
    expect(advHtml).toContain('Öğrenci Listesini Güncelle');
  });

  it('auto-loads teachers in Hocalar ve Erişim and walks through 2-step add flow', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        permissions: [
          { id: 'p-1', emailAddress: 'mudur@okul.edu.tr', role: 'owner' },
          { id: 'p-2', emailAddress: 'ali@okul.edu.tr', role: 'writer' }
        ]
      })
    });
    vi.stubGlobal('fetch', fetchMock);
    const { context } = makeContext(true, true);
    const refreshMock = vi.fn().mockImplementation(async () => {
      renderSettingsView(context);
    });
    context.refresh = refreshMock;

    await handleSettingsAction('settings-open-teachers', {}, document.createElement('button'), context);
    const listHtml = document.getElementById('settingsPage')?.innerHTML || '';
    expect(listHtml).toContain('ali@okul.edu.tr');
    expect(listHtml).toContain('Yoklama Alabilir');
    expect(listHtml).toContain('+ Yeni Hoca Ekle');
    expect(listHtml).not.toContain('Listeyi Yükle');

    await handleSettingsAction('settings-teacher-start-add', {}, document.createElement('button'), context);
    const step1Html = document.getElementById('settingsPage')?.innerHTML || '';
    expect(step1Html).toContain('Bu hoca ne yapabilsin?');
    expect(step1Html).toContain('Yoklama Alabilir');
    expect(step1Html).toContain('Sadece İzleyebilir');
    expect(step1Html).toContain('ios-chevron');
    expect(step1Html).not.toContain('ios-check-circle');

    await handleSettingsAction('settings-teacher-pick-role', { role: 'reader' }, document.createElement('button'), context);
    const step2Html = document.getElementById('settingsPage')?.innerHTML || '';
    expect(step2Html).toContain('Hocanın Google e-posta adresini yaz');
    expect(step2Html).toContain('Hocayı Ekle');
  });

  it('shows Drive Trash & Local Remove choices for owner, and moves file to trash on confirm', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    const { state, context } = makeContext(true, true);
    context.refresh = vi.fn().mockImplementation(async () => {
      renderSettingsView(context);
    });

    await handleSettingsAction('settings-open-delete', {}, document.createElement('button'), context);
    const confirmHtml = document.getElementById('settingsPage')?.innerHTML || '';
    expect(confirmHtml).toContain('Sadece bu uygulamadan kaldır');
    expect(confirmHtml).toContain('Google Drive’da da çöp kutusuna taşı');

    await handleSettingsAction('settings-trash-notebook', {}, document.createElement('button'), context);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://www.googleapis.com/drive/v3/files/nb-1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ trashed: true })
      })
    );
    expect(state.classes.notebooks).toEqual([]);
  });

  it('shows only Leave Notebook and hides owner actions in detail sub-screen when ownedByMe=false', async () => {
    const { state, context } = makeContext(false, true);
    context.refresh = vi.fn().mockImplementation(async () => {
      renderSettingsView(context);
    });
    await handleSettingsAction('settings-open-notebook-detail', { fileId: 'nb-1' }, document.createElement('button'), context);
    const html = document.getElementById('settingsPage')?.innerHTML || '';
    const dockHtml = renderSettingsPageActionsHtml(context);

    expect(html).toContain('Paylaşılan defter');
    expect(dockHtml).toContain('Listemden Kaldır');
    expect(dockHtml).not.toContain('Yeni Yoklama Ekle');
    expect(dockHtml).not.toContain('settings-open-advanced');

    await handleSettingsAction('settings-leave-notebook', {}, document.createElement('button'), context);
    expect(state.classes.notebooks).toEqual([]);
  });
});

describe('Audit Fix #5: Çıktı Al Filter Bar (history-filter.ts)', () => {
  it('filters records by date preset (today / custom) and selected group ID', () => {
    const now = new Date('2026-11-22T12:00:00.000Z');
    const records = [
      { id: 'r1', listId: 'y_2a', listName: '2A', takenAt: '2026-11-22T09:00:00.000Z', takenByName: 'Hoca' },
      { id: 'r2', listId: 'y_2b', listName: '2B', takenAt: '2026-11-22T10:00:00.000Z', takenByName: 'Hoca' },
      { id: 'r3', listId: 'y_2a', listName: '2A', takenAt: '2026-10-15T09:00:00.000Z', takenByName: 'Hoca' }
    ];

    const todayOnly = filterHistoryRecords(
      records,
      { datePreset: 'today', customStart: '', customEnd: '', selectedGroupId: 'all' },
      now
    );
    expect(todayOnly.map((r) => r.id)).toEqual(['r1', 'r2']);

    const groupAndCustom = filterHistoryRecords(
      records,
      { datePreset: 'custom', customStart: '2026-10-01', customEnd: '2026-10-31', selectedGroupId: 'y_2a' },
      now
    );
    expect(groupAndCustom.map((r) => r.id)).toEqual(['r3']);
  });
});
