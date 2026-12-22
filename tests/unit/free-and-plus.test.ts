import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppState, FeatureContext } from '../../src/data/models/types';
import {
  FAQ_ENTRIES,
  renderSettingsFooterSectionHtml
} from '../../src/features/settings/faq-and-plus';
import {
  getSettingsTopBarTitle,
  handleSettingsAction,
  navigateSettingsBack,
  renderSettingsView,
  resetSharingState
} from '../../src/features/settings/settings-view';
import {
  renderParentNotifyFlowHtml,
  resetParentNotifyFlow
} from '../../src/features/history/parent-notify-view';
import {
  renderAbsencesSummaryHtml,
  renderPatternsOnlyHtml
} from '../../src/features/history/history-absences-view';
import { renderClassesView } from '../../src/features/classes/classes-view';
import { demoAnswer } from '../../src/features/ask/demo-questions';
import { isPlusNotebook } from '../../src/shared/plus';

function makeContext(overrides?: Partial<AppState>): FeatureContext {
  let state: AppState = {
    session: {
      isAuthenticated: true,
      displayName: 'Örnek Hoca',
      email: 'ornek@example.org',
      accessToken: 'tok',
      currentTab: 'settings'
    },
    classes: {
      activeNotebookId: 'nb-1',
      notebooks: [{ fileId: 'nb-1', name: 'eYoklama — Örnek Kurs', ownedByMe: true, canEdit: true }],
      groups: [
        {
          yoklamaId: 'g1',
          sheetId: 1,
          name: '8-A',
          students: [{ studentNo: '1', fullName: 'Ada Yılmaz', status: 'aktif' }],
          sessionHeaders: [],
          sessionColumns: []
        }
      ],
      lists: [],
      isLoading: false
    },
    history: {
      records: [
        {
          id: 'r1',
          listId: 'g1',
          listName: '8-A',
          takenAt: '2026-12-21T09:00:00.000Z',
          takenByName: 'Örnek Hoca',
          entries: [{ studentId: '1', firstName: 'Ada', lastName: 'Yılmaz', status: 'absent' }]
        }
      ],
      groupingMode: 'day',
      groupIndex: {},
      sessionDetailsCache: {},
      showArchived: false
    },
    ...overrides
  };

  return {
    getState: () => state,
    setState: (patch) => {
      const next = typeof patch === 'function' ? patch(state) : patch;
      state = {
        session: { ...state.session, ...(next.session || {}) },
        classes: { ...state.classes, ...(next.classes || {}) },
        history: { ...state.history, ...(next.history || {}) }
      };
    },
    navigate: vi.fn(),
    refresh: vi.fn().mockResolvedValue(undefined),
    updateTopBar: vi.fn()
  };
}

describe('Task 04: Free flow, Profil FAQ/Ek hizmetler, and preserved classic home', () => {
  beforeEach(() => {
    resetSharingState();
    resetParentNotifyFlow();
    document.body.innerHTML =
      '<section id="classesPage"></section><section id="settingsPage"></section><div id="toast"></div>';
  });

  it('removes locked bulk-offer buttons from parent notify and absences views while preserving individual drafts', () => {
    const ctx = makeContext();
    const notifyHtml = renderParentNotifyFlowHtml(ctx);
    expect(notifyHtml).toContain('Hangi öğrencinin velisi?');
    expect(notifyHtml).not.toContain('Toplu Bilgilendir');
    expect(notifyHtml).not.toContain('open-quote');

    const records = ctx.getState().history.records;
    const absencesHtml = renderAbsencesSummaryHtml(records);
    expect(absencesHtml).toContain('absence-wa-student');
    expect(absencesHtml).not.toContain('parent-notify-bulk-locked');
    expect(absencesHtml).not.toContain('Hepsine Mesaj At');

    const patternsHtml = renderPatternsOnlyHtml(records, 'fixture');
    expect(patternsHtml).not.toContain('parent-notify-bulk-locked');
  });

  it('exposes 5 concise FAQ items and Ek hizmetler inside Profil with universal back navigation', async () => {
    expect(FAQ_ENTRIES).toHaveLength(5);
    for (const item of FAQ_ENTRIES) {
      const sentenceCount = item.answer.split('.').filter((part) => part.trim().length > 0).length;
      expect(sentenceCount).toBeLessThanOrEqual(2);
    }

    const footerHtml = renderSettingsFooterSectionHtml();
    expect(footerHtml).toContain('settings-open-plus-services');
    expect(footerHtml).toContain('settings-open-faq');
    expect(footerHtml).toContain('open-quote');

    const ctx = makeContext();
    const btn = document.createElement('button');

    await handleSettingsAction('settings-open-faq', {}, btn, ctx);
    expect(getSettingsTopBarTitle(ctx)).toBe('Sıkça Sorulan Sorular');
    renderSettingsView(ctx);
    const settingsHtml = document.getElementById('settingsPage')?.innerHTML || '';
    for (const item of FAQ_ENTRIES) {
      expect(settingsHtml).toContain(item.question);
    }
    expect(navigateSettingsBack(ctx)).toBe(true);
    expect(getSettingsTopBarTitle(ctx)).toBe('Profil');

    await handleSettingsAction('settings-open-plus-services', {}, btn, ctx);
    expect(getSettingsTopBarTitle(ctx)).toBe('Ek hizmetler');
    renderSettingsView(ctx);
    expect(document.getElementById('settingsPage')?.innerHTML).toContain('Türkçe AI Asistanı');
    expect(navigateSettingsBack(ctx)).toBe(true);
    expect(getSettingsTopBarTitle(ctx)).toBe('Profil');
  });

  it('preserves classic home classes view and existing local demo question prototype', () => {
    const ctx = makeContext();
    renderClassesView(ctx);
    const classesHtml = document.getElementById('classesPage')?.innerHTML || '';
    expect(classesHtml).toContain('id="homeLists"');
    expect(classesHtml).toContain('open-take-attendance');
    expect(classesHtml).not.toContain('plus-workspace');

    const answer = demoAnswer('Bugün kim gelmedi?', ctx.getState().history.records, '2026-12-21');
    expect(answer?.title).toContain('Gelmeyenler');
  });

  it('validates notebook, recipient phone, and record before opening a free manager draft', async () => {
    const { shareWithManager: shareWithManager } = await import('../../src/features/classes/quick-attendance');
    const { managerRow: managerRow } = await import('../../src/features/settings/manager');
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const ownerBook = {
      fileId: 'nb-1',
      name: 'eYoklama — Örnek Kurs',
      ownedByMe: true,
      canEdit: true,
      meta: {
        notebookName: 'Örnek Kurs',
        version: 4,
        createdAt: '',
        sortMode: 'kaynak_sira' as const,
        courseTags: [],
        managerPhone: '0532 000 00 00'
      }
    };
    const teacherBook = { ...ownerBook, ownedByMe: false };

    expect(managerRow(ownerBook)).toContain('Yoklama idarecisi');
    expect(managerRow(teacherBook)).toBe('');

    const ctx = makeContext({ classes: { activeNotebookId: 'nb-1', notebooks: [ownerBook], groups: [], lists: [], isLoading: false } });

    // Wrong notebook -> blocked
    shareWithManager(ctx, { attendanceId: 'r1', book: 'wrong-book' } as DOMStringMap);
    expect(openSpy).not.toHaveBeenCalled();

    // Missing record -> blocked
    shareWithManager(ctx, { attendanceId: 'missing', book: 'nb-1' } as DOMStringMap);
    expect(openSpy).not.toHaveBeenCalled();

    // Invalid phone -> blocked
    const badPhoneBook = { ...ownerBook, meta: { ...ownerBook.meta, managerPhone: '123' } };
    const badPhoneCtx = makeContext({ classes: { activeNotebookId: 'nb-1', notebooks: [badPhoneBook], groups: [], lists: [], isLoading: false } });
    shareWithManager(badPhoneCtx, { attendanceId: 'r1', book: 'nb-1' } as DOMStringMap);
    expect(openSpy).not.toHaveBeenCalled();

    // Valid matching notebook + phone + record -> opens wa.me without student names
    shareWithManager(ctx, { attendanceId: 'r1', book: 'nb-1' } as DOMStringMap);
    expect(openSpy).toHaveBeenCalledTimes(1);
    const openedUrl = String(openSpy.mock.calls[0]?.[0] || '');
    expect(openedUrl).toMatch(/^https:\/\/wa\.me\/905320000000\?text=/);
    expect(decodeURIComponent(openedUrl)).toContain('Var: 0 · Yok: 1 · İzinli: 0');
    expect(decodeURIComponent(openedUrl)).not.toContain('Ada');
    openSpy.mockRestore();
  });

  it('enables Plus AI view for sample demo and İBKK notebooks without affecting other institutions', () => {
    expect(isPlusNotebook('local-report-sample', 'Demo')).toBe(true);
    expect(isPlusNotebook('file-1', 'İBKK')).toBe(true);
    expect(isPlusNotebook('file-2', 'eYoklama — İBKK')).toBe(true);
    expect(isPlusNotebook('file-3', 'ibkk 2026')).toBe(true);
    expect(isPlusNotebook('file-4', 'Örnek Kurs')).toBe(false);
    expect(isPlusNotebook('file-5', '')).toBe(false);
  });
});
