import { quickMenu } from './quick-attendance';
/**
 * Yoklamalar (Classes & Notebooks) Main View
 * Apple / Typeform / Duolingo Level Simplicity:
 * - Empty State: Clean welcome + two large cards (`+ Yeni Yoklama Oluştur`, `+ Paylaşılan Yoklamaya Bağlan`)
 * - Active State: Minimal notebook header (dropdown only when >1 notebook), single-line search,
 *   starred (★) classes on top, each card showing only Class Name + Student Count + 1-tap attendance start.
 * Thin Operator & Reporting Architecture
 */

import type { FeatureContext, NotebookGroup } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';
import {
  getRosterUpdateState,
  renderRosterUpdateModalHtml
} from './roster-update';
import { getWizardState, renderSetupWizardHtml } from './setup-wizard';
import { getRecoverableLegacyQueueItems, getTakeAttendanceState } from './take-attendance';
import { renderTakeAttendanceViewHtml } from './take-attendance-view';
import { renderOnboardingEntryCardsHtml } from './wizard-view';

export {
  discoverAndLoadInitialNotebooks,
  getWizardState,
  resetWizardState,
  handleConnectSharedNotebook,
  activateAndLoadNotebook
} from './setup-wizard';
export { handleClassesWizardAction } from './wizard-actions';
export { moveWizardBack } from './wizard-back';
export {
  getTakeAttendanceState,
  resetTakeAttendanceState,
  recoverLegacyQueueForActiveAccount
} from './take-attendance';
export {
  renderTakePageActionsHtml,
  resetTakeToolbarUiState
} from './take-attendance-view';
export {
  getRosterUpdateState,
  resetRosterUpdateState
} from './roster-update';

export function renderGroupCardHtml(group: NotebookGroup, isStarred: boolean, canEdit: boolean): string {
  const activeCount = group.students.filter((s) => s.status === 'aktif').length;

  return `
    <article
      class="list-card clickable"
      data-action="open-take-attendance"
      data-yoklama-id="${escapeHtml(group.yoklamaId)}"
    >
      <div class="stack" style="gap:2px">
        <strong style="font-size:1.02rem">${escapeHtml(group.name)}</strong>
        <span class="muted tiny">${activeCount} öğrenci</span>
      </div>
      ${canEdit && activeCount ? quickMenu(group) : ''}
      <button
        type="button"
        class="icon-btn ghost star-btn ${isStarred ? 'star-active' : ''}"
        data-action="toggle-star-group"
        data-yoklama-id="${escapeHtml(group.yoklamaId)}"
        aria-label="${isStarred ? 'Yıldızı Kaldır' : 'Yıldızla'}"
        title="${isStarred ? 'Yıldızı Kaldır' : 'Yıldızla (★)'}"
      >
        ${isStarred ? '★' : '☆'}
      </button>
    </article>
  `;
}

let activeReadDelayTimer: ReturnType<typeof setInterval> | null = null;

function activateReadDelayButtons(container: HTMLElement): void {
  if (activeReadDelayTimer !== null) {
    clearInterval(activeReadDelayTimer);
    activeReadDelayTimer = null;
  }
  const btn = container.querySelector<HTMLButtonElement>('button[data-read-delay]');
  if (!btn) return;
  const delayMs = Number.parseInt(btn.dataset.readDelay || '0', 10);
  if (!Number.isFinite(delayMs) || delayMs <= 0) {
    btn.disabled = false;
    return;
  }
  const baseLabel = (btn.textContent || 'Devam Et').trim();
  const unlockAt = Date.now() + delayMs;
  const tick = () => {
    const remaining = Math.ceil((unlockAt - Date.now()) / 1000);
    if (remaining <= 0) {
      btn.textContent = baseLabel;
      btn.disabled = false;
      if (activeReadDelayTimer !== null) {
        clearInterval(activeReadDelayTimer);
        activeReadDelayTimer = null;
      }
    } else {
      btn.textContent = `${baseLabel} (${remaining})`;
    }
  };
  tick();
  activeReadDelayTimer = setInterval(tick, 250);
}

export function renderClassesView(context: FeatureContext): void {
  const page = document.getElementById('classesPage');
  if (!page) return;

  const wiz = getWizardState();
  if (wiz.isOpen) {
    const prevGrid = page.querySelector('.range-grid-wrapper') as HTMLElement | null;
    const savedScrollTop = prevGrid ? prevGrid.scrollTop : 0;
    const savedScrollLeft = prevGrid ? prevGrid.scrollLeft : 0;
    page.innerHTML = renderSetupWizardHtml(wiz);
    activateReadDelayButtons(page);
    const nextGrid = page.querySelector('.range-grid-wrapper') as HTMLElement | null;
    if (nextGrid && (savedScrollTop > 0 || savedScrollLeft > 0)) {
      nextGrid.scrollTop = savedScrollTop;
      nextGrid.scrollLeft = savedScrollLeft;
    }
    return;
  }

  const rosterUpd = getRosterUpdateState();
  if (rosterUpd.isOpen) {
    page.innerHTML = renderRosterUpdateModalHtml(context);
    return;
  }

  const state = context.getState().classes;
  const notebooks = state.notebooks || [];
  const activeNotebookId = state.activeNotebookId || notebooks[0]?.fileId || '';
  const activeNotebook = notebooks.find((n) => n.fileId === activeNotebookId);
  const hiddenSet = new Set([
    ...(activeNotebook?.meta?.hiddenGroupIds || []),
    ...(activeNotebook?.meta?.deletedGroupIds || [])
  ]);
  const groups = (state.groups || []).filter((g) => !hiddenSet.has(g.yoklamaId));
  const starredSet = new Set(state.starredIds || []);

  const takeState = getTakeAttendanceState();
  if (takeState.isOpen) {
    const activeGroup = groups.find((g) => g.yoklamaId === takeState.yoklamaId);
    if (activeGroup) {
      page.innerHTML = renderTakeAttendanceViewHtml({
        group: activeGroup,
        notebook: activeNotebook,
        takeState,
        recoverableLegacyCount: getRecoverableLegacyQueueItems(context).length
      });
      return;
    }
  }

  if (state.isLoading) {
    page.innerHTML = `
      <div class="stack" style="gap:10px" role="status" aria-busy="true" aria-label="Yoklamalar yükleniyor">
        <div class="skeleton-card"><div class="skeleton-line title"></div><div class="skeleton-line sub"></div></div>
        <div class="skeleton-card"><div class="skeleton-line title" style="width:52%"></div><div class="skeleton-line sub"></div></div>
        <div class="skeleton-card"><div class="skeleton-line title" style="width:38%"></div><div class="skeleton-line sub"></div></div>
        <div class="skeleton-card"><div class="skeleton-line title" style="width:45%"></div><div class="skeleton-line sub"></div></div>
      </div>
    `;
    return;
  }

  if (state.loadError) {
    page.innerHTML = `
      <div class="stack" style="gap:16px">
        <div class="card stack" role="alert">
          <h2 class="section-title" style="margin:0">Bağlantı Sorunu</h2>
          <p class="muted" style="margin:0">${escapeHtml(state.loadError)}</p>
          <button type="button" class="btn small" data-action="retry-load-notebooks" style="align-self:flex-start">
            Tekrar Dene
          </button>
        </div>
      </div>
    `;
    return;
  }

  if (!notebooks.length) {
    page.innerHTML = `
      <div class="stack" style="gap:18px;padding-top:10px">
        <div class="stack" style="gap:4px">
          <h2 style="margin:0;font-size:1.35rem;letter-spacing:-0.03em">Hoş Geldiniz</h2>
          <p class="muted tiny" style="margin:0">Yoklama almaya başlamak için bir seçenek belirleyin.</p>
        </div>
        ${renderOnboardingEntryCardsHtml()}
      </div>
    `;
    return;
  }

  const starredGroups = groups.filter((g) => starredSet.has(g.yoklamaId));
  const otherGroups = groups.filter((g) => !starredSet.has(g.yoklamaId));

  const notebookHeaderHtml =
    notebooks.length > 1
      ? `
      <select
        id="activeNotebookSelect"
        name="activeNotebookSelect"
        aria-label="Yoklama defteri seç"
        data-action="switch-active-notebook"
      >
        ${notebooks
          .map(
            (nb) =>
              `<option value="${escapeHtml(nb.fileId)}" ${nb.fileId === activeNotebookId ? 'selected' : ''}>${escapeHtml(nb.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR'))}</option>`
          )
          .join('')}
      </select>
    `
      : '';

  const starredHtml = starredGroups.length
    ? `
      <section class="stack" style="gap:8px">
        <span class="tiny muted" style="font-weight:750">★ Yıldızlı Sınıflarım</span>
        ${starredGroups.map((g) => renderGroupCardHtml(g, true, Boolean(activeNotebook?.canEdit))).join('')}
      </section>
    `
    : '';

  const allGroupsHtml = otherGroups.length
    ? `
      <section class="stack" style="gap:8px">
        ${starredGroups.length ? '<span class="tiny muted" style="font-weight:750">Tüm Sınıflar</span>' : ''}
        ${otherGroups.map((g) => renderGroupCardHtml(g, false, Boolean(activeNotebook?.canEdit))).join('')}
      </section>
    `
    : !starredGroups.length
      ? `<div class="card stack"><p class="muted" style="margin:0">Sınıf bulunamadı.</p></div>`
      : '';

  const recoverableLegacyCount = getRecoverableLegacyQueueItems(context).length;
  const legacyHomeBannerHtml =
    recoverableLegacyCount > 0
      ? `
      <div class="notice row between" role="status">
        <span>Önceki sürümden hesabınıza ait ${recoverableLegacyCount} bekleyen kayıt bulundu.</span>
        <button type="button" class="btn secondary small" data-action="recover-legacy-queue">
          Kontrol Et ve Aktar
        </button>
      </div>
    `
      : '';

  page.innerHTML = `
    <div id="homeLists" class="stack" style="gap:16px">
      ${legacyHomeBannerHtml}
      ${notebookHeaderHtml}
      ${starredHtml}
      ${allGroupsHtml}
    </div>
  `;
}
