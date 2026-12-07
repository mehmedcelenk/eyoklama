/**
 * Top Navigation Bar Controller (3-Tab Architecture)
 * Thin Operator & Reporting Architecture
 */

import type { AppState, FeatureContext, TabName } from '../data/models/types';
import { getWizardState, resetWizardState } from '../features/classes/classes-view';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

/**
 * Returns human-readable page title according to active tab.
 */
export function getPageTitle(tab: TabName, _state?: AppState): string {
  switch (tab) {
    case 'classes':
      return 'eYoklama';
    case 'history':
      return 'Çıktı Al';
    case 'settings':
      return 'Ayarlar';
    default:
      return 'eYoklama';
  }
}

/**
 * Updates top navigation bar brand/page title and active tab indicators.
 */
export function updateTopBar(context: FeatureContext): void {
  if (typeof document === 'undefined') return;

  const state = context.getState();
  const currentTab = state.session.currentTab;
  const isWizard = currentTab === 'classes' && getWizardState().isOpen;
  const isHome = currentTab === 'classes' && !isWizard;

  const logoEl = $('topBrandLogo') || document.querySelector('#topBrandBtn .login-mark');
  if (logoEl) {
    logoEl.classList.toggle('hidden', !isHome);
  }

  const backBtnEl = $('topBackBtn');
  if (backBtnEl) {
    backBtnEl.classList.toggle('hidden', isHome);
  }

  const brandTitleEl = document.querySelector('.brand-title');
  if (brandTitleEl) {
    brandTitleEl.textContent = isWizard ? 'Ayarlar' : getPageTitle(currentTab, state);
  }

  const topBrandBtn = $('topBrandBtn');
  if (topBrandBtn) {
    topBrandBtn.setAttribute('title', isWizard ? 'Ayarlara Dön' : isHome ? 'Ana Sayfa' : 'Ana Sayfaya Dön');
  }

  const showGlobalActions = !isWizard && (currentTab === 'classes' || currentTab === 'history');
  const navActionsEl = $('topNavActions') || document.querySelector('.top-nav-actions');
  if (navActionsEl) {
    navActionsEl.classList.toggle('hidden', !showGlobalActions);
  }

  $('topClassesBtn')?.classList.toggle('active', currentTab === 'classes');
  $('topHistoryBtn')?.classList.toggle('active', currentTab === 'history');
  $('topSettingsBtn')?.classList.toggle('active', currentTab === 'settings');
}

/**
 * Attaches event listeners for top navigation bar buttons.
 */
export function initTopBarEvents(context: FeatureContext): void {
  if (typeof document === 'undefined') return;

  const navigateBack = (): void => {
    const wiz = getWizardState();
    if (wiz.isOpen) {
      if (wiz.isBusy) return;
      resetWizardState(context.getState().session.accessToken);
      context.navigate('settings');
    } else context.navigate('classes');
  };
  $('topBrandBtn')?.addEventListener('click', navigateBack);
  $('topBackBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    navigateBack();
  });
  $('topClassesBtn')?.addEventListener('click', () => context.navigate('classes'));
  $('topHistoryBtn')?.addEventListener('click', () => context.navigate('history'));
  $('topSettingsBtn')?.addEventListener('click', () => context.navigate('settings'));
}
