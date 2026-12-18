import type { ConnectedNotebook } from '../../data/index';
import type { TakeAttendanceSessionState } from './take-attendance';

export interface TakeToolbarUiState {
  showMoreMenu: boolean;
  showAllSubmenu: boolean;
  confirmSavePending: boolean;
  dateConfirmed: boolean;
}

const toolbarUi: TakeToolbarUiState = {
  showMoreMenu: false,
  showAllSubmenu: false,
  confirmSavePending: false,
  dateConfirmed: false
};

export function getTakeToolbarUiState(): TakeToolbarUiState {
  return toolbarUi;
}

export function resetTakeToolbarUiState(): void {
  toolbarUi.showMoreMenu = false;
  toolbarUi.showAllSubmenu = false;
  toolbarUi.confirmSavePending = false;
  toolbarUi.dateConfirmed = false;
}

const LUCIDE_LOCK_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
const SEARCH_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const MORE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>`;

export function isTakeDateNotToday(dateTimeLocal: string, now = new Date()): boolean {
  if (!dateTimeLocal || dateTimeLocal.length < 10) return false;
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return dateTimeLocal.slice(0, 10) !== `${yyyy}-${mm}-${dd}`;
}

/**
 * Renders the bottom-center floating capsule for Take Attendance:
 * [Lock Kaydet / Emin misin?] [Search] [...] + dropdown
 */
export function renderTakePageActionsHtml(params: {
  notebook?: ConnectedNotebook;
  takeState: TakeAttendanceSessionState;
}): string {
  const { notebook, takeState } = params;
  const canEdit = notebook ? notebook.canEdit : true;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const saveLabel = takeState.isSaving
    ? 'Kaydediliyor...'
    : toolbarUi.confirmSavePending
      ? 'Eminim'
      : 'Kaydet';
  const confirmClass = isOffline || !toolbarUi.dateConfirmed
    ? 'is-locked-unconfirmed'
    : toolbarUi.confirmSavePending
      ? 'is-confirming'
      : '';

  const saveBtnHtml = canEdit
    ? `<button
        type="button"
        class="top-save-btn ${confirmClass} ${takeState.isSaving ? 'loading' : ''}"
        data-action="submit-take-attendance"
        ${takeState.isSaving || isOffline ? 'disabled' : ''}
      >
        ${LUCIDE_LOCK_SVG}
        <span>${saveLabel}</span>
      </button>`
    : '';

  const allSubmenuHtml = toolbarUi.showAllSubmenu
    ? `<div class="take-menu-sub" role="menu" aria-label="Tümünü işaretle">
        <button type="button" class="take-menu-item" data-action="take-mark-all" data-symbol="+">
          <span>Var (+)</span>
          <span style="color:var(--green);font-weight:800">+</span>
        </button>
        <button type="button" class="take-menu-item" data-action="take-mark-all" data-symbol="-">
          <span>Yok (-)</span>
          <span style="color:var(--red);font-weight:800">-</span>
        </button>
        <button type="button" class="take-menu-item" data-action="take-mark-all" data-symbol="i">
          <span>İzinli (i)</span>
          <span style="color:var(--yellow);font-weight:800">i</span>
        </button>
      </div>`
    : '';

  const dropdownHtml = toolbarUi.showMoreMenu
    ? `<div class="take-more-dropdown" role="menu">
        <button type="button" class="take-menu-item ${toolbarUi.showAllSubmenu ? 'active' : ''}" data-action="take-toggle-all-submenu">
          <span>Tümü</span>
          <span aria-hidden="true">${toolbarUi.showAllSubmenu ? '▾' : '›'}</span>
        </button>
        ${allSubmenuHtml}
        ${canEdit ? '<button type="button" class="take-menu-item" data-action="take-copy-previous">Önceki dersi kopyala</button>' : ''}
      </div>`
    : '';

  return `
    ${dropdownHtml}
    <div class="top-capsule top-page-actions">
      ${saveBtnHtml}
      <button
        type="button"
        class="top-icon-btn ${takeState.showSearchInput || takeState.searchQuery ? 'active' : ''}"
        data-action="take-toggle-search-box"
        aria-label="Öğrenci ara"
        title="Öğrenci ara"
      >
        ${SEARCH_SVG}
      </button>
      <button
        type="button"
        class="top-icon-btn ${toolbarUi.showMoreMenu ? 'active' : ''}"
        data-action="take-toggle-more-menu"
        aria-label="Diğer seçenekler"
        aria-expanded="${toolbarUi.showMoreMenu}"
        title="Seçenekler"
      >
        ${MORE_SVG}
      </button>
    </div>
  `;
}
