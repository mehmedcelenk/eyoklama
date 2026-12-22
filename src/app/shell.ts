import { handlePlusHomeAction, renderPlusHome } from './plus-home';
import { closeReportPreview, handlePreviewAction } from '../features/history/preview';
import { attachHomeSearch, openSearchTarget } from './home-search';
import { cancelMyLast } from '../features/history/cancel-last';
/**
 * Application Shell & Central Event Delegation
 * Thin Operator & Reporting Architecture (3 screens: classes, history, settings)
 */

import type { FeatureContext, TabName } from '../data/index';
import { toast } from '../shared/toast';
import { releaseWakeLock } from '../shared/web-apis';
import {
  closeLandingPreview,
  handleGoogleSignIn,
  handlePwaInstallClick,
  isLandingPreviewMode,
  logout,
  openLandingPreview,
  openQuoteDialog,
  renderLoginMode
} from '../features/auth/auth-view';
import {
  handleTakeAndRosterAction,
  handleTakeAttendanceSearchInput
} from '../features/classes/attendance-actions';
import {
  activateAndLoadNotebook,
  discoverAndLoadInitialNotebooks,
  handleClassesWizardAction,
  renderClassesView,
  resetRosterUpdateState,
  resetTakeAttendanceState,
  resetTakeToolbarUiState,
  resetWizardState
} from '../features/classes/classes-view';
import { handleExcusedSearchInput } from '../features/history/excused-flow-view';
import { handleParentNotifySearchInput } from '../features/history/parent-notify-view';
import {
  renderHistoryView,
  loadHistoryGroup,
  historyGroupCache,
  handleHistoryFilterAction,
  resetHistoryFilterState
} from '../features/history/history-view';
import { nextGroupingMode } from '../features/history/grouping';
import { copyRecords } from '../features/history/export-actions';
import { handleHistoryExportAction } from '../features/history/group-export';
import { toggleExportMenu } from '../features/history/export-menu';
import { renderSettingsView, handleSettingsAction, resetSharingState } from '../features/settings/settings-view';
import { updateTopBar, initTopBarEvents, getPageTitle } from './top-bar';

export { updateTopBar, initTopBarEvents, getPageTitle };

/**
 * Checks whether a clicked `[data-action]` element should be ignored by click delegation
 * so native `<select>`, `<textarea>`, and non-toggle `<input>` elements can be focused/opened cleanly.
 */
export function shouldSkipClickDelegation(el: HTMLElement): boolean {
  const tag = el.tagName.toUpperCase();
  if (tag === 'SELECT' || tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return type !== 'checkbox' && type !== 'radio' && type !== 'button' && type !== 'submit';
  }
  return false;
}

/**
 * Renders active view according to selected tab.
 */
export function renderCurrentTab(tab: TabName, context: FeatureContext): void {
  updateTopBar(context);

  if (tab === 'classes') {
    renderClassesView(context);
    if (renderPlusHome(context)) return;
  } else if (tab === 'history') {
    renderHistoryView(context);
  } else if (tab === 'settings') {
    renderSettingsView(context);
  }
  attachHomeSearch(context);
}

function resetFeatureUiForAccountBoundary(): void {
  resetTakeToolbarUiState();
  resetTakeAttendanceState();
  resetRosterUpdateState();
  resetWizardState('');
  resetHistoryFilterState();
  resetSharingState();
  closeReportPreview();
  releaseWakeLock();
  if (typeof document !== 'undefined') {
    document.querySelectorAll<HTMLDialogElement>('.quick-menu').forEach((d) => d.close());
    for (const id of ['classesPage', 'historyPage', 'settingsPage']) {
      const pageEl = document.getElementById(id);
      if (pageEl) pageEl.innerHTML = '';
    }
  }
  for (const key of Object.keys(historyGroupCache)) {
    delete historyGroupCache[key];
  }
}

let delegationInitialized = false;

/**
 * Attaches central data-action click, change, input, and toggle delegation on the DOM.
 */
export function initEventDelegation(context: FeatureContext): void {
  if (typeof document === 'undefined') return;
  if (delegationInitialized) return;
  delegationInitialized = true;

  initTopBarEvents(context);

  window.addEventListener('offline', () => {
    toast('İnternet bağlantınız yok. Yoklamanız henüz kaydedilmedi.', 'err');
    updateTopBar(context);
  });
  window.addEventListener('online', () => {
    toast('İnternet bağlantısı yeniden kuruldu.');
    updateTopBar(context);
  });

  document.addEventListener('click', async (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const el = target.closest('[data-action]') as HTMLElement | null;
    if (!el || !el.dataset.action) return;
    if (shouldSkipClickDelegation(el)) return;

    const a = el.dataset.action;
    if (a.startsWith('plus-') && await handlePlusHomeAction(a, el, context)) return;
    if (a === 'demo-question') {
      const input = document.querySelector<HTMLInputElement>('#homeSearch');
      if (!input) return;
      input.value = el.querySelector('.ios-list-row-title')?.textContent || '';
      input.dispatchEvent(new Event('input'));
      return;
    }
    if (a === 'preview-download' || a === 'preview-share') return handlePreviewAction(el);
    const ds = el.dataset;
    if (ds.searchTab) openSearchTarget(ds.searchTab, context);

    if (a === 'cancel-my-last') {
      const fileId = context.getState().classes.activeNotebookId;
      if (fileId && await cancelMyLast(context, el)) await activateAndLoadNotebook(fileId, context);
    } else if (a === 'landing-enter' && isLandingPreviewMode()) {
      closeLandingPreview();
    } else if (a === 'open-landing-preview') {
      openLandingPreview();
    } else if (a === 'google-login' || a === 'google-login-remembered' || a === 'google-login-switch' || a === 'landing-enter') {
      const rememberedWrap = document.getElementById('rememberedAccountWrap');
      const hasRemembered = Boolean(rememberedWrap && !rememberedWrap.classList.contains('hidden'));
      const mode =
        a === 'google-login-remembered' || (a === 'landing-enter' && hasRemembered)
          ? 'remembered'
          : a === 'google-login-switch'
            ? 'switch'
            : 'default';
      await handleGoogleSignIn(context, mode);
      if (context.getState().session.isAuthenticated) {
        resetFeatureUiForAccountBoundary();
        await discoverAndLoadInitialNotebooks(context);
      }
    } else if (a === 'open-quote') {
      openQuoteDialog();
    } else if (a === 'pwa-install') {
      await handlePwaInstallClick();
    } else if (a === 'settings-logout') {
      await logout(context);
      if (!context.getState().session.isAuthenticated) {
        resetFeatureUiForAccountBoundary();
        renderLoginMode();
      }
    } else if (await handleClassesWizardAction(a, ds, el, context)) {
      // handled by classes & setup wizard subsystem
    } else if (await handleTakeAndRosterAction(a, ds, el, context)) {
      // handled by take-attendance & controlled roster diff subsystem
    } else if (await handleSettingsAction(a, ds, el, context)) {
      // handled by settings & sharing subsystem
    } else if (await handleHistoryFilterAction(a, ds, el, context)) {
      // handled by Çıktı Al filter & quick export subsystem
    } else if (a === 'switch-tab') {
      context.navigate((ds.tab || 'classes') as TabName);
    } else if (a === 'cycle-history-mode') {
      context.setState({
        history: { groupingMode: nextGroupingMode(context.getState().history.groupingMode) }
      });
      renderCurrentTab(context.getState().session.currentTab, context);
    } else if (a === 'toggle-archive') {
      context.setState({
        history: { showArchived: !context.getState().history.showArchived }
      });
      renderCurrentTab(context.getState().session.currentTab, context);
    } else if (a === 'copy-history-all' && ds.groupKey) {
      await copyRecords(historyGroupCache[ds.groupKey]?.items || [], context, el);
    } else if (a === 'copy-single-attendance' && ds.attendanceId) {
      const records = context.getState().history.records.filter(item => item.id === ds.attendanceId);
      await copyRecords(records, context, el);
    } else if (a === 'scroll-history-right' && ds.target) {
      document.getElementById(ds.target)?.scrollBy({ left: 160, behavior: 'smooth' });
    } else if (a === 'toggle-export-menu' && ds.target) {
      toggleExportMenu(ds.target);
    } else if (await handleHistoryExportAction(a, ds, historyGroupCache, context)) {
      // handled by history export subsystem
    }
  });

  document.addEventListener('change', async (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const el = target.closest(
      'select[data-action], input[type="date"][data-action], input[type="datetime-local"][data-action]'
    ) as HTMLElement | null;
    if (!el || !el.dataset.action) return;
    const a = el.dataset.action;
    const ds = el.dataset;
    if (await handleClassesWizardAction(a, ds, el, context)) return;
    if (await handleTakeAndRosterAction(a, ds, el, context)) return;
    if (await handleSettingsAction(a, ds, el, context)) return;
    await handleHistoryFilterAction(a, ds, el, context);
  });

  document.addEventListener('input', (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (target?.id === 'takeStudentSearchInput') {
      handleTakeAttendanceSearchInput(target as HTMLInputElement, context);
    } else if (target?.id === 'excusedStudentSearchInput') {
      handleExcusedSearchInput(target as HTMLInputElement, context);
    } else if (target?.id === 'parentNotifySearchInput') {
      handleParentNotifySearchInput(target as HTMLInputElement, context);
    } else if (target?.id === 'wizNotebookName') {
      const topTitle = document.getElementById('wizMiniSheetTopTitle');
      if (topTitle) {
        const val = (target as HTMLInputElement).value.trim();
        topTitle.textContent = val || 'Yoklamalar Tablosu';
      }
    } else if (target?.id === 'wizCurrentGroupName') {
      const tabEl = document.getElementById('wizMiniTabActiveName');
      if (tabEl) {
        const val = (target as HTMLInputElement).value.trim();
        tabEl.textContent = val || tabEl.dataset.fallback || 'İlk Yoklaman';
      }
    } else if (target?.id === 'settingsDeleteConfirmInput') {
      const inp = target as HTMLInputElement;
      const required = (inp.dataset.requiredPhrase || '').trim().toLocaleLowerCase('tr-TR');
      const typed = inp.value.trim().toLocaleLowerCase('tr-TR');
      const btn = document.getElementById('settingsConfirmDeleteBtn') as HTMLButtonElement | null;
      if (btn) btn.disabled = !required || typed !== required;
    }
  });

  document.addEventListener(
    'toggle',
    async (event: Event) => {
      const details = event.target as HTMLDetailsElement | null;
      if (details?.dataset?.action === 'toggle-history-group') {
        const key = details.dataset.groupKey;
        if (key && details.open) {
          await loadHistoryGroup(key, context);
        }
      }
    },
    true
  );
}
