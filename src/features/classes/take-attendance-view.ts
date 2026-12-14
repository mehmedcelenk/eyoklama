/**
 * 3-Second Attendance Taking View (`Gelene Tıkla · İzinliye Çift Tıkla`)
 * - Compact student rows: name + `+ / - / i` badge only (no OGR-x prefix)
 * - Page actions live in the top-right floating capsule:
 *   Lock Save (`Kaydet` -> `Emin misin?`), Search icon, `...` menu (Date, Course/Note, All -> +/-/i)
 */

import type {
  AttendanceSymbol,
  ConnectedNotebook,
  NotebookGroup,
  StudentSortMode
} from '../../data/index';
import { getOfflineAttendanceQueue } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';
import { formatSessionHeaderTitle } from './matrix-history-bridge';
import type { TakeAttendanceSessionState } from './take-attendance';
import { renderCustomDatePickerHtml } from './take-date-picker';
import { sortNotebookStudents } from './wizard-model';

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

const REPEAT_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`;

export function applyPreviousSessionMarks(group: NotebookGroup, take: TakeAttendanceSessionState): boolean {
  const cols = group.sessionColumns;
  if (!cols || !cols.length) return false;
  const lastCol = cols[cols.length - 1];
  if (!lastCol) return false;
  for (const stu of group.students) {
    if (stu.status !== 'aktif') continue;
    const prev = lastCol[stu.studentNo];
    take.marksByStudentNo[stu.studentNo] = prev === '+' || prev === 'i' || prev === '-' ? prev : '-';
  }
  return true;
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
      </div>`
    : '';

  const copyPrevBtnHtml = canEdit
    ? `<button
        type="button"
        class="top-icon-btn"
        data-action="take-copy-previous"
        aria-label="Önceki dersi kopyala"
        title="Önceki dersi kopyala"
      >
        ${REPEAT_SVG}
      </button>`
    : '';

  return `
    ${dropdownHtml}
    <div class="top-capsule top-page-actions">
      ${saveBtnHtml}
      ${copyPrevBtnHtml}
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

function renderStudentRowHtml(
  studentNo: string,
  fullName: string,
  mark: AttendanceSymbol
): string {
  const statusClass =
    mark === '+' ? 'mark-present' : mark === 'i' ? 'mark-excused' : 'mark-absent';
  const statusLabel = mark === '+' ? 'Var (+)' : mark === 'i' ? 'İzinli (i)' : 'Yok (-)';

  return `
    <button
      type="button"
      class="student-tap-row ${statusClass}"
      data-action="tap-student-mark"
      data-student-no="${escapeHtml(studentNo)}"
      aria-pressed="${mark !== '-'}"
    >
      <div class="student-tap-info">
        <span class="student-tap-name">${escapeHtml(fullName)}</span>
      </div>
      <span class="student-mark-pill ${statusClass}" aria-label="${statusLabel}">
        ${mark}
      </span>
    </button>
  `;
}

export function renderTakeAttendanceViewHtml(params: {
  group: NotebookGroup;
  notebook?: ConnectedNotebook;
  takeState: TakeAttendanceSessionState;
}): string {
  const { group, notebook, takeState } = params;
  const canEdit = notebook ? notebook.canEdit : true;
  const sortMode: StudentSortMode = notebook?.meta?.sortMode || 'alfabetik';
  const courseTags = notebook?.meta?.courseTags || [];

  const activeStudents = sortNotebookStudents(
    group.students.filter((s) => s.status === 'aktif'),
    sortMode
  );

  const query = takeState.searchQuery.trim().toLocaleLowerCase('tr-TR');
  const filteredStudents = query
    ? activeStudents.filter(
        (s) =>
          s.fullName.toLocaleLowerCase('tr-TR').includes(query) ||
          s.studentNo.toLocaleLowerCase('tr-TR').includes(query)
      )
    : activeStudents;

  const pendingQueueCount = getOfflineAttendanceQueue().length;

  const tokenRefreshBannerHtml = takeState.needsTokenRefresh
    ? `
      <div class="notice error row between" role="alert">
        <span>Oturum süresi doldu. Yoklamanız cihazda korundu.</span>
        <button type="button" class="btn small" data-action="refresh-token-and-save">
          Oturumu Yenile ve Kaydet
        </button>
      </div>
    `
    : '';

  const offlineQueueBannerHtml =
    pendingQueueCount > 0
      ? `
      <div class="notice row between" role="status">
        <span>Bekleyen ${pendingQueueCount} çevrimdışı yoklama var.</span>
        <button type="button" class="btn secondary small" data-action="flush-offline-queue">
          Şimdi Gönder
        </button>
      </div>
    `
      : '';

  const requireCourseNote = Boolean(notebook?.meta?.requireCourseNote);
  const courseFieldHtml = requireCourseNote
    ? `
      <div class="card" style="padding:9px 11px">
        <label for="takeCourseInput" class="visually-hidden">Ders veya Kısa Not</label>
        <input
          type="text"
          id="takeCourseInput"
          list="takeCourseTagsList"
          value="${escapeHtml(takeState.courseName)}"
          placeholder="Ders veya not yazın (zorunlu)..."
          required
          style="min-height:38px;padding:7px 10px"
        />
        ${
          courseTags.length
            ? `<datalist id="takeCourseTagsList">
                ${courseTags.map((t) => `<option value="${escapeHtml(t)}"></option>`).join('')}
              </datalist>`
            : ''
        }
      </div>
    `
    : '';

  const readableTime = formatSessionHeaderTitle(takeState.dateTimeLocal || new Date());
  const dateRowHtml = `
    <div class="take-date-row ${toolbarUi.dateConfirmed ? 'is-confirmed' : ''}">
      <button type="button" class="take-date-trigger" data-action="take-open-date-picker" aria-expanded="${takeState.showDatePicker}" title="Tarih ve saati değiştir" aria-label="Tarih ve saati değiştir: ${escapeHtml(readableTime)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span>${escapeHtml(readableTime)}</span>
      </button>
      <button
        type="button"
        class="take-date-confirm-btn ${toolbarUi.dateConfirmed ? 'is-confirmed' : ''}"
        data-action="take-confirm-date"
        aria-pressed="${toolbarUi.dateConfirmed}"
        aria-label="Tarihi onayla"
      >
        ${toolbarUi.dateConfirmed ? '✓ Onaylı' : '✓ Onayla'}
      </button>
    </div>
    ${renderCustomDatePickerHtml(takeState)}
  `;

  return `
    <section class="stack" style="gap:10px" aria-label="${escapeHtml(group.name)} yoklama alma">
      ${dateRowHtml}
      ${courseFieldHtml}
      ${tokenRefreshBannerHtml}
      ${offlineQueueBannerHtml}
      ${
        !canEdit
          ? `<div class="notice" role="status">
              Bu defterde <strong>Sadece İzleyebilir</strong> yetkiniz var. Raporları <strong>İşlemler</strong> sekmesinden indirebilirsiniz.
            </div>`
          : ''
      }

      <div class="stack" id="takeStudentList" style="gap:5px">
        ${
          filteredStudents.length
            ? filteredStudents
                .map((stu) =>
                  renderStudentRowHtml(
                    stu.studentNo,
                    stu.fullName,
                    takeState.marksByStudentNo[stu.studentNo] || '-'
                  )
                )
                .join('')
            : '<div class="card"><p class="muted" style="margin:0">Öğrenci bulunamadı.</p></div>'
        }
      </div>
    </section>
  `;
}
