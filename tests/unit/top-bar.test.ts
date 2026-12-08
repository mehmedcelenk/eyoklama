import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getPageTitle, updateTopBar, initTopBarEvents } from '../../src/app/top-bar';
import { getWizardState, resetWizardState } from '../../src/features/classes/setup-wizard';
import { openTakeAttendanceForGroup, resetTakeAttendanceState } from '../../src/features/classes/take-attendance';
import { resetSharingState } from '../../src/features/settings/settings-view';
import type { AppState, FeatureContext, NotebookGroup } from '../../src/data/models/types';

describe('Floating Dual-Capsule Top Bar & Universal Back Navigation', () => {
  let mockState: AppState;
  let mockContext: FeatureContext;

  const sampleGroup: NotebookGroup = {
    yoklamaId: 'grp-1',
    sheetId: 10,
    name: '9-A Matematik',
    students: [{ studentNo: '101', fullName: 'Ali Yılmaz', status: 'aktif' }],
    sessionHeaders: [],
    sessionColumns: []
  };

  beforeEach(() => {
    resetWizardState();
    resetTakeAttendanceState();
    resetSharingState();
    document.body.innerHTML = `
      <div id="topBrandBtn" class="top-capsule top-nav-brand">
        <div id="topBrandLogo" class="login-mark small">
          <svg></svg>
        </div>
        <button id="topBackBtn" class="top-back-btn hidden">
          <svg></svg>
        </button>
        <span class="brand-title">Initial Brand</span>
        <span id="topBrandVersion" class="brand-version">v4.4</span>
      </div>
      <div id="topPageActions" class="top-page-actions-wrap hidden"></div>
      <nav id="topNavActions" class="top-capsule bottom-dock top-nav-actions">
        <button id="topClassesBtn"></button>
        <button id="topHistoryBtn"></button>
        <button id="topSettingsBtn"></button>
      </nav>
    `;

    mockState = {
      session: {
        isAuthenticated: true,
        displayName: 'Test Operatör',
        email: 'test@example.com',
        accessToken: 'token-123',
        currentTab: 'classes'
      },
      classes: {
        lists: [],
        groups: [sampleGroup],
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

    mockContext = {
      getState: () => mockState,
      setState: vi.fn(),
      navigate: vi.fn(),
      refresh: vi.fn().mockResolvedValue(undefined),
      updateTopBar: vi.fn()
    };
  });

  describe('getPageTitle resolution', () => {
    it('returns eyoklama for classes tab', () => {
      expect(getPageTitle('classes', mockState)).toBe('eyoklama');
    });

    it('returns Çıktı Al for history tab', () => {
      expect(getPageTitle('history', mockState)).toBe('Çıktı Al');
    });

    it('returns Ayarlar for settings tab', () => {
      expect(getPageTitle('settings', mockState)).toBe('Ayarlar');
    });
  });

  describe('updateTopBar DOM behavior', () => {
    it('shows logo, eyoklama title and version badge on classes home page', () => {
      mockState.session.currentTab = 'classes';
      updateTopBar(mockContext);

      expect(document.getElementById('topBrandLogo')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topBrandVersion')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topPageActions')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(false);
      expect(document.querySelector('.brand-title')?.textContent).toBe('eyoklama');
      expect(document.getElementById('topClassesBtn')?.classList.contains('active')).toBe(true);
    });

    it('shows < icon, class name, and top-right page actions capsule while taking attendance', () => {
      openTakeAttendanceForGroup(sampleGroup);
      updateTopBar(mockContext);

      expect(document.getElementById('topBrandLogo')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topBrandVersion')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topPageActions')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topPageActions')?.innerHTML).toContain('Kaydet');
      expect(document.querySelector('.brand-title')?.textContent).toBe('9-A Matematik');

      initTopBarEvents(mockContext);
      document.getElementById('topBackBtn')?.click();
      expect(mockContext.refresh).toHaveBeenCalled();
    });

    it('shows Kurulum title and universal back while the wizard is open', () => {
      getWizardState().isOpen = true;
      updateTopBar(mockContext);
      expect(document.querySelector('.brand-title')?.textContent).toBe('Kurulum');
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(false);
      initTopBarEvents(mockContext);
      document.getElementById('topBackBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('settings');
      expect(getWizardState().isOpen).toBe(false);
    });

    it('hides logo and displays Ayarlar on settings page while keeping 3-icon capsule visible', () => {
      mockState.session.currentTab = 'settings';
      updateTopBar(mockContext);

      expect(document.getElementById('topBrandLogo')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(false);
      expect(document.querySelector('.brand-title')?.textContent).toBe('Ayarlar');
    });
  });

  describe('initTopBarEvents bindings', () => {
    it('navigates between classes, history, and settings tabs', () => {
      initTopBarEvents(mockContext);

      document.getElementById('topHistoryBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('history');

      document.getElementById('topSettingsBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('settings');

      mockState.session.currentTab = 'settings';
      document.getElementById('topBackBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('classes');
    });
  });
});
