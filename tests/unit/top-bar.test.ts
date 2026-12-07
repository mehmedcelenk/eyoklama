import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getPageTitle, updateTopBar, initTopBarEvents } from '../../src/app/top-bar';
import { getWizardState, resetWizardState } from '../../src/features/classes/setup-wizard';
import type { AppState, FeatureContext } from '../../src/data/models/types';

describe('Top Bar Branding & 3-Tab Navigation', () => {
  let mockState: AppState;
  let mockContext: FeatureContext;

  beforeEach(() => {
    resetWizardState();
    document.body.innerHTML = `
      <div id="topBrandBtn" class="top-nav-brand">
        <div id="topBrandLogo" class="login-mark small">
          <svg></svg>
        </div>
        <button id="topBackBtn" class="icon-btn ghost hidden">
          <svg></svg>
        </button>
        <span class="brand-title">Initial Brand</span>
      </div>
      <div id="topNavActions" class="top-nav-actions">
        <button id="topClassesBtn"></button>
        <button id="topHistoryBtn"></button>
        <button id="topSettingsBtn"></button>
      </div>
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
    it('returns eYoklama for classes tab', () => {
      expect(getPageTitle('classes', mockState)).toBe('eYoklama');
    });

    it('returns Çıktı Al for history tab', () => {
      expect(getPageTitle('history', mockState)).toBe('Çıktı Al');
    });

    it('returns Ayarlar for settings tab', () => {
      expect(getPageTitle('settings', mockState)).toBe('Ayarlar');
    });
  });

  describe('updateTopBar DOM behavior', () => {
    it('shows logo and eYoklama title on classes home page', () => {
      mockState.session.currentTab = 'classes';
      updateTopBar(mockContext);

      expect(document.getElementById('topBrandLogo')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(false);
      expect(document.querySelector('.brand-title')?.textContent).toBe('eYoklama');
      expect(document.getElementById('topClassesBtn')?.classList.contains('active')).toBe(true);
    });

    it('shows a settings back action while the wizard is open', () => {
      getWizardState().isOpen = true;
      updateTopBar(mockContext);
      expect(document.querySelector('.brand-title')?.textContent).toBe('Ayarlar');
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(true);
      initTopBarEvents(mockContext);
      document.getElementById('topBackBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('settings');
      expect(getWizardState().isOpen).toBe(false);
    });

    it('hides logo and displays Ayarlar on settings page', () => {
      mockState.session.currentTab = 'settings';
      updateTopBar(mockContext);

      expect(document.getElementById('topBrandLogo')?.classList.contains('hidden')).toBe(true);
      expect(document.getElementById('topBackBtn')?.classList.contains('hidden')).toBe(false);
      expect(document.getElementById('topNavActions')?.classList.contains('hidden')).toBe(true);
      expect(document.querySelector('.brand-title')?.textContent).toBe('Ayarlar');
    });
  });

  describe('initTopBarEvents bindings', () => {
    it('navigates between classes, history, and settings tabs', () => {
      initTopBarEvents(mockContext);

      document.getElementById('topBrandBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('classes');

      document.getElementById('topBackBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('classes');

      document.getElementById('topHistoryBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('history');

      document.getElementById('topSettingsBtn')?.click();
      expect(mockContext.navigate).toHaveBeenCalledWith('settings');
    });
  });
});
