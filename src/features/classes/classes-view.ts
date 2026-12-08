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
import { getTakeAttendanceState } from './take-attendance';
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
  flushOfflineAttendanceQueue
} from './take-attendance';
export {
  renderTakePageActionsHtml,
  resetTakeToolbarUiState
} from './take-attendance-view';
export {
  getRosterUpdateState,
  resetRosterUpdateState
} from './roster-update';

let groupSearchQuery = '';

export function setGroupSearchQuery(query: string): void {
  groupSearchQuery = query;
}

export function getGroupSearchQuery(): string {
  return groupSearchQuery;
}

export function handleGroupSearchInput(
  inputEl: HTMLInputElement,
  context: FeatureContext
): void {
  groupSearchQuery = inputEl.value;
  const cursor = inputEl.selectionStart ?? inputEl.value.length;
  void context.refresh().then(() => {
    const nextInput = document.getElementById('classesGroupSearchInput') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(cursor, cursor);
    }
  });
}

function renderGroupCardHtml(group: NotebookGroup, isStarred: boolean): string {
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
      <button
        type="button"
        class="icon-btn ghost ${isStarred ? 'star-active' : ''}"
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
  const groups = state.groups || [];
  const starredSet = new Set(state.starredIds || []);

  const takeState = getTakeAttendanceState();
  if (takeState.isOpen) {
    const activeGroup = groups.find((g) => g.yoklamaId === takeState.yoklamaId);
    if (activeGroup) {
      page.innerHTML = renderTakeAttendanceViewHtml({
        group: activeGroup,
        notebook: activeNotebook,
        takeState
      });
      return;
    }
  }

  if (state.isLoading) {
    page.innerHTML =
      '<div class="card stack"><p>Yoklamalar hazırlanıyor...</p><progress aria-label="Yükleniyor"></progress></div>';
    return;
  }

  if (state.loadError) {
    page.innerHTML = `
      <div class="stack" style="gap:16px">
        <div class="card stack" role="alert">
          <h2 class="section-title" style="margin:0">Bağlantı Sorunu</h2>
          <p class="muted" style="margin:0">${escapeHtml(state.loadError)}</p>
        </div>
        ${renderOnboardingEntryCardsHtml()}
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

  const cleanSearch = groupSearchQuery.trim().toLocaleLowerCase('tr-TR');
  const filteredGroups = cleanSearch
    ? groups.filter((g) => g.name.toLocaleLowerCase('tr-TR').includes(cleanSearch))
    : groups;

  const starredGroups = filteredGroups.filter((g) => starredSet.has(g.yoklamaId));
  const otherGroups = filteredGroups.filter((g) => !starredSet.has(g.yoklamaId));

  const cleanTitle = (activeNotebook?.name || 'Yoklamalar').replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');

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
      : `<h2 style="margin:0;font-size:1.25rem;letter-spacing:-0.025em">${escapeHtml(cleanTitle)}</h2>`;

  const searchBarHtml =
    groups.length > 3 || cleanSearch
      ? `
      <search>
        <input
          type="search"
          id="classesGroupSearchInput"
          name="classesGroupSearchInput"
          value="${escapeHtml(groupSearchQuery)}"
          placeholder="Sınıf ara..."
          aria-label="Sınıf ara"
          autocorrect="off"
          spellcheck="false"
          style="min-height:42px;padding:9px 13px"
        />
      </search>
    `
      : '';

  const starredHtml = starredGroups.length
    ? `
      <section class="stack" style="gap:8px">
        <span class="tiny muted" style="font-weight:750">★ Yıldızlı Sınıflarım</span>
        ${starredGroups.map((g) => renderGroupCardHtml(g, true)).join('')}
      </section>
    `
    : '';

  const allGroupsHtml = otherGroups.length
    ? `
      <section class="stack" style="gap:8px">
        ${starredGroups.length ? '<span class="tiny muted" style="font-weight:750">Tüm Sınıflar</span>' : ''}
        ${otherGroups.map((g) => renderGroupCardHtml(g, false)).join('')}
      </section>
    `
    : !starredGroups.length
      ? `<div class="card stack"><p class="muted" style="margin:0">Sınıf bulunamadı.</p></div>`
      : '';

  page.innerHTML = `
    <div class="stack" style="gap:16px">
      ${notebookHeaderHtml}
      ${searchBarHtml}
      ${starredHtml}
      ${allGroupsHtml}
    </div>
  `;
}
