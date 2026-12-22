import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConnectedNotebook, FeatureContext } from '../../src/data/index';
import {
  getSettingsTopBarTitle,
  handleSettingsAction,
  navigateSettingsBack,
  renderSettingsView,
  resetSharingState
} from '../../src/features/settings/settings-view';

function makeContext(notebook: ConnectedNotebook): FeatureContext {
  const state = {
    session: { accessToken: 'tok', displayName: 'Test', email: 'test@example.org', signedIn: true },
    classes: { notebooks: [notebook], activeNotebookId: notebook.fileId, groups: [], lists: [] },
    history: { records: [], sessionDetailsCache: {}, groupIndex: {} }
  };
  const ctx = {
    getState: () => state,
    setState: vi.fn(),
    refresh: vi.fn(async () => { renderSettingsView(ctx); }),
    updateTopBar: vi.fn()
  } as unknown as FeatureContext;
  return ctx;
}

describe('settings preferences flow', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="settingsPage"></div>';
    resetSharingState();
  });

  it('keeps requireCourseNote off after toggling from saved true and resets on reopen after back', async () => {
    const nb: ConnectedNotebook = {
      fileId: 'nb-1',
      name: 'eYoklama — Deneme',
      ownedByMe: true,
      canEdit: true,
      meta: {
        notebookName: 'Deneme',
        version: 4,
        createdAt: '2026-01-01T00:00:00.000Z',
        sortMode: 'alfabetik',
        requireCourseNote: true,
        courseTags: ['Matematik']
      }
    };
    const ctx = makeContext(nb);
    const btn = document.createElement('button');

    await handleSettingsAction('settings-open-preferences', {}, btn, ctx);
    expect(getSettingsTopBarTitle(ctx)).toBe('Yoklama Tercihleri');
    expect(document.querySelector('[data-action="settings-toggle-require-course"]')?.getAttribute('aria-checked')).toBe('true');

    await handleSettingsAction('settings-toggle-require-course', {}, btn, ctx);
    expect(document.querySelector('[data-action="settings-toggle-require-course"]')?.getAttribute('aria-checked')).toBe('false');

    await handleSettingsAction('settings-set-sort-draft', { sort: 'ogrenci_no' }, btn, ctx);
    expect(document.querySelector('[data-sort="ogrenci_no"]')?.getAttribute('aria-pressed')).toBe('true');

    expect(navigateSettingsBack(ctx)).toBe(true);
    expect(getSettingsTopBarTitle(ctx)).toBe('Ayarlar');

    await handleSettingsAction('settings-open-preferences', {}, btn, ctx);
    expect(document.querySelector('[data-action="settings-toggle-require-course"]')?.getAttribute('aria-checked')).toBe('true');
    expect(document.querySelector('[data-sort="alfabetik"]')?.getAttribute('aria-pressed')).toBe('true');
  });
});
