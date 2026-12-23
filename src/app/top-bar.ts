/**
 * Floating Dual-Capsule Top Navigation Bar & Universal Back Controller
 * - Left capsule: Logo + "eYoklama" on home list; "<" + active screen/class name on any sub-screen.
 * - Right capsule: 3-icon navigation group (Yoklamalar, Çıktı Al, Ayarlar).
 * - Single source of truth for back navigation across all views.
 */

import type { AppState, FeatureContext, TabName } from '../data/models/types';
import {
  getRosterUpdateState,
  getTakeAttendanceState,
  getWizardState,
  moveWizardBack,
  renderTakePageActionsHtml,
  resetRosterUpdateState,
  resetTakeAttendanceState,
  resetTakeToolbarUiState,
  resetWizardState
} from '../features/classes/classes-view';
import { getHistoryTopBarTitle, navigateHistoryBack, resetHistoryFilterState } from '../features/history/history-view';
import { getSettingsTopBarTitle, navigateSettingsBack, renderSettingsPageActionsHtml } from '../features/settings/settings-view';
import { releaseWakeLock } from '../shared/web-apis';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

function resolveTopBarModel(context: FeatureContext): {
  isHome: boolean;
  title: string;
  backLabel: string;
} {
  const state = context.getState();
  const tab = state.session.currentTab;

  if (tab === 'classes') {
    const wiz = getWizardState();
    if (wiz.isOpen) {
      const isReady = wiz.path === 'pathA' ? wiz.step >= 15 : wiz.path === 'pathB' && wiz.step >= 6;
      const wizTitle = isReady ? 'Hazır' : wiz.appendToNotebookId ? 'Yoklama Ekle' : 'Kurulum';
      return { isHome: false, title: wizTitle, backLabel: 'Geri' };
    }
    const roster = getRosterUpdateState();
    if (roster.isOpen) {
      return { isHome: false, title: 'Liste Güncelle', backLabel: 'Geri' };
    }
    const take = getTakeAttendanceState();
    if (take.isOpen) {
      const grp = (state.classes.groups || []).find((g) => g.yoklamaId === take.yoklamaId);
      return { isHome: false, title: grp?.name || 'Yoklama Al', backLabel: 'Sınıflara Dön' };
    }
    const notebooks = state.classes.notebooks || [];
    const activeId = state.classes.activeNotebookId || notebooks[0]?.fileId || '';
    const activeNb = notebooks.find((n) => n.fileId === activeId);
    if (document.querySelector<HTMLInputElement>('#homeSearch')?.value.trim()) {
      return { isHome: false, title: 'Arama', backLabel: 'Geri' };
    }
    const homeTitle = activeNb
      ? activeNb.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR')
      : 'eyoklama';
    return { isHome: true, title: homeTitle, backLabel: 'Ana Sayfa' };
  }

  if (tab === 'settings') {
    return { isHome: false, title: getSettingsTopBarTitle(context), backLabel: 'Geri' };
  }

  if (tab === 'history') {
    return { isHome: false, title: getHistoryTopBarTitle(), backLabel: 'Geri' };
  }

  return { isHome: true, title: 'eyoklama', backLabel: 'Ana Sayfa' };
}

/**
 * Returns human-readable page title according to active tab.
 */
export function getPageTitle(tab: TabName, _state?: AppState): string {
  switch (tab) {
    case 'classes':
      return 'eyoklama';
    case 'history':
      return 'İşlemler';
    case 'settings':
      return 'Profil';
    default:
      return 'eyoklama';
  }
}

/**
 * Updates floating dual-capsule top bar brand/subscreen title and active tab indicators.
 */
export function updateTopBar(context: FeatureContext): void {
  if (typeof document === 'undefined') return;

  const state = context.getState();
  const currentTab = state.session.currentTab;
  const { isHome, title, backLabel } = resolveTopBarModel(context);
  const take = getTakeAttendanceState();
  const isTaking =
    currentTab === 'classes' && !getWizardState().isOpen && !getRosterUpdateState().isOpen && take.isOpen;
  const isInlineSearch = isTaking && (take.showSearchInput || Boolean(take.searchQuery));

  const logoEl = $('topBrandLogo') || document.querySelector('#topBrandBtn .login-mark');
  if (logoEl) logoEl.classList.toggle('hidden', !isHome || isInlineSearch);

  const backBtnEl = $('topBackBtn');
  if (backBtnEl) backBtnEl.classList.toggle('hidden', isHome || isInlineSearch);

  const brandTitleEl = document.querySelector('.brand-title');
  if (brandTitleEl) {
    brandTitleEl.textContent = title;
    brandTitleEl.classList.toggle('hidden', isInlineSearch);
  }

  const versionEl = $('topBrandVersion');
  if (versionEl) versionEl.classList.toggle('hidden', !isHome || isInlineSearch);

  const searchWrapEl = $('topSearchWrap');
  if (searchWrapEl) {
    searchWrapEl.classList.toggle('hidden', !isInlineSearch);
    const searchInput = $('takeStudentSearchInput') as HTMLInputElement | null;
    if (searchInput && searchInput.value !== take.searchQuery) {
      searchInput.value = take.searchQuery;
    }
  }

  const topBrandBtn = $('topBrandBtn');
  if (topBrandBtn) {
    topBrandBtn.classList.toggle('is-subscreen', !isHome);
    topBrandBtn.classList.toggle('is-searching', isInlineSearch);
    topBrandBtn.setAttribute('title', isInlineSearch ? 'Öğrenci ara' : backLabel);
    topBrandBtn.setAttribute('aria-label', isHome ? 'eyoklama' : `${backLabel} — ${title}`);
  }

  const pageActionsEl = $('topPageActions');
  if (pageActionsEl) {
    if (isTaking) {
      const notebooks = state.classes.notebooks || [];
      const activeId = state.classes.activeNotebookId || notebooks[0]?.fileId || '';
      const activeNb = notebooks.find((n) => n.fileId === activeId);
      pageActionsEl.innerHTML = renderTakePageActionsHtml({ notebook: activeNb, takeState: take });
      pageActionsEl.classList.remove('hidden');
    } else if (currentTab === 'settings') {
      const settingsDockHtml = renderSettingsPageActionsHtml(context);
      pageActionsEl.innerHTML = settingsDockHtml;
      pageActionsEl.classList.toggle('hidden', !settingsDockHtml);
    } else {
      pageActionsEl.innerHTML = '';
      pageActionsEl.classList.add('hidden');
    }
  }

  const navActionsEl = $('topNavActions') || document.querySelector('.top-nav-actions');
  if (navActionsEl) navActionsEl.classList.remove('hidden');

  $('topClassesBtn')?.classList.toggle('active', currentTab === 'classes');
  $('topHistoryBtn')?.classList.toggle('active', currentTab === 'history');
  $('topSettingsBtn')?.classList.toggle('active', currentTab === 'settings');
}

function handleUniversalBack(context: FeatureContext): void {
  const state = context.getState();
  const tab = state.session.currentTab;

  const activeSearch = document.querySelector<HTMLInputElement>('#homeSearch');
  if (activeSearch?.value && !getWizardState().isOpen) {
    activeSearch.value = '';
    activeSearch.dispatchEvent(new Event('input'));
    activeSearch.blur();
    return;
  }

  if (tab === 'classes') {
    const wiz = getWizardState();
    if (wiz.isOpen) {
      if (wiz.isBusy) return;
      if (wiz.readyPhase === 'confirm') {
        wiz.readyPhase = 'role';
        void context.refresh();
        return;
      }
      if (wiz.readyPhase === 'role') {
        wiz.readyPhase = 'email';
        void context.refresh();
        return;
      }
      if (wiz.readyPhase === 'email') {
        wiz.readyPhase = 'ask';
        void context.refresh();
        return;
      }
      const isFirstStep =
        (wiz.step === 1 && wiz.step1Phase === 'intro') ||
        (Boolean(wiz.appendToNotebookId) && wiz.step === 2);
      const isReady = wiz.path === 'pathA' ? wiz.step >= 15 : wiz.path === 'pathB' && wiz.step >= 6;
      if (!isFirstStep && !isReady) {
        moveWizardBack(wiz);
        void context.refresh();
        return;
      }
      resetWizardState(state.session.accessToken);
      context.navigate('settings');
      return;
    }

    const roster = getRosterUpdateState();
    if (roster.isOpen) {
      if (roster.isBusy) return;
      resetRosterUpdateState();
      context.navigate('settings');
      return;
    }

    const take = getTakeAttendanceState();
    if (take.isOpen) {
      resetTakeToolbarUiState();
      resetTakeAttendanceState();
      releaseWakeLock();
      void context.refresh();
      return;
    }

    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (tab === 'settings') {
    if (navigateSettingsBack(context)) return;
    context.navigate('classes');
    return;
  }

  if (tab === 'history') {
    if (navigateHistoryBack(context)) return;
    context.navigate('classes');
    return;
  }

  context.navigate('classes');
}

function switchTopTab(target: TabName, context: FeatureContext): void {
  const wiz = getWizardState();
  if (wiz.isOpen) {
    if (wiz.isBusy) return;
    resetWizardState(context.getState().session.accessToken);
  }
  const roster = getRosterUpdateState();
  if (roster.isOpen) {
    if (roster.isBusy) return;
    resetRosterUpdateState();
  }
  if (getTakeAttendanceState().isOpen) {
    resetTakeToolbarUiState();
    resetTakeAttendanceState();
    releaseWakeLock();
  }
  if (target === 'history') {
    resetHistoryFilterState();
  }
  context.navigate(target);
}

/**
 * Attaches event listeners for floating top bar capsules.
 */
export function initTopBarEvents(context: FeatureContext): void {
  if (typeof document === 'undefined') return;

  const brandEl = $('topBrandBtn');
  brandEl?.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('#topSearchWrap') || target?.closest('#topMenuBtn')) return;
    if (document.querySelector('#classesPage:not(.hidden) > .plus-home')) {
      $('topMenuBtn')?.click();
      return;
    }
    handleUniversalBack(context);
  });
  brandEl?.addEventListener('keydown', (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('#topSearchWrap') || target?.closest('#topMenuBtn')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (document.querySelector('#classesPage:not(.hidden) > .plus-home')) {
        $('topMenuBtn')?.click();
        return;
      }
      handleUniversalBack(context);
    }
  });
  $('topBackBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleUniversalBack(context);
  });
  $('topClassesBtn')?.addEventListener('click', () => switchTopTab('classes', context));
  $('topHistoryBtn')?.addEventListener('click', () => switchTopTab('history', context));
  $('topSettingsBtn')?.addEventListener('click', () => switchTopTab('settings', context));
}
