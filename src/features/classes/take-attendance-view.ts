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
import { sortNotebookStudents } from './wizard-model';

export interface TakeToolbarUiState {
  showMoreMenu: boolean;
  showAllSubmenu: boolean;
  confirmSavePending: boolean;
}

const toolbarUi: TakeToolbarUiState = {
  showMoreMenu: false,
  showAllSubmenu: false,
  confirmSavePending: false
};

export function getTakeToolbarUiState(): TakeToolbarUiState {
  return toolbarUi;
}

export function resetTakeToolbarUiState(): void {
  toolbarUi.showMoreMenu = false;
  toolbarUi.showAllSubmenu = false;
  toolbarUi.confirmSavePending = false;
}

const LUCIDE_LOCK_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
const SEARCH_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const MORE_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>`;

/**
 * Renders the top-right floating capsule for Take Attendance:
 * [Lock Kaydet / Emin misin?] [Search] [...] + dropdown
 */
export function renderTakePageActionsHtml(params: {
  notebook?: ConnectedNotebook;
  takeState: TakeAttendanceSessionState;
}): string {
  const { notebook, takeState } = params;
  const canEdit = notebook ? notebook.canEdit : true;
  const readableTime = formatSessionHeaderTitle(takeState.dateTimeLocal || new Date());
  const saveLabel = takeState.isSaving
    ? 'Kaydediliyor...'
    : toolbarUi.confirmSavePending
      ? 'Emin misin?'
      : 'Kaydet';

  const saveBtnHtml = canEdit
    ? `<button
        type="button"
        class="top-save-btn ${toolbarUi.confirmSavePending ? 'is-confirming' : ''} ${takeState.isSaving ? 'loading' : ''}"
        data-action="submit-take-attendance"
        ${takeState.isSaving ? 'disabled' : ''}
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
        <button type="button" class="take-menu-item ${takeState.showDatePicker ? 'active' : ''}" data-action="take-toggle-date-pill">
          <span>Tarih / Saat</span>
          <span class="take-menu-hint">${escapeHtml(readableTime)}</span>
        </button>
        <button type="button" class="take-menu-item ${takeState.showCourseInput ? 'active' : ''}" data-action="take-toggle-course-pill">
          <span>Ders / Not</span>
          <span class="take-menu-hint">${takeState.courseName ? escapeHtml(takeState.courseName) : 'Ekle'}</span>
        </button>
        <button type="button" class="take-menu-item ${toolbarUi.showAllSubmenu ? 'active' : ''}" data-action="take-toggle-all-submenu">
          <span>Tümü</span>
          <span aria-hidden="true">${toolbarUi.showAllSubmenu ? '▾' : '›'}</span>
        </button>
        ${allSubmenuHtml}
      </div>`
    : '';

  return `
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
    ${dropdownHtml}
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

  const postSaveMiniBarHtml = takeState.lastSavedRecordId
    ? `
      <div class="notice success row between post-save-bar" role="status">
        <strong>Kaydedildi ✓</strong>
        <div class="post-save-actions">
          <button
            type="button"
            class="btn small"
            data-action="copy-single-attendance"
            data-attendance-id="${escapeHtml(takeState.lastSavedRecordId)}"
          >
            Paylaş / Kopyala
          </button>
          <button
            type="button"
            class="btn secondary small"
            data-action="download-single-pdf"
            data-attendance-id="${escapeHtml(takeState.lastSavedRecordId)}"
          >
            PDF
          </button>
        </div>
      </div>
    `
    : '';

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

  const hasOpenPanels =
    takeState.showDatePicker ||
    takeState.showCourseInput ||
    takeState.showSearchInput ||
    Boolean(takeState.searchQuery);

  const openPanelsHtml = hasOpenPanels
    ? `
      <div class="card stack" style="padding:10px 12px;gap:10px">
        ${
          takeState.showSearchInput || takeState.searchQuery
            ? `<search>
                <input
                  type="search"
                  id="takeStudentSearchInput"
                  name="takeStudentSearchInput"
                  value="${escapeHtml(takeState.searchQuery)}"
                  placeholder="Öğrenci ara..."
                  aria-label="Öğrenci ara"
                  autocorrect="off"
                  spellcheck="false"
                  style="min-height:38px;padding:7px 11px"
                />
              </search>`
            : ''
        }
        ${
          takeState.showDatePicker
            ? `<div class="field">
                <label for="takeDateTimeInput" class="tiny muted">Yoklama Tarihi ve Saati</label>
                <input
                  type="datetime-local"
                  id="takeDateTimeInput"
                  value="${escapeHtml(takeState.dateTimeLocal)}"
                  style="min-height:38px;padding:7px 10px"
                />
              </div>`
            : ''
        }
        ${
          takeState.showCourseInput
            ? `<div class="field">
                <label for="takeCourseInput" class="tiny muted">Ders veya Kısa Not</label>
                <input
                  type="text"
                  id="takeCourseInput"
                  list="takeCourseTagsList"
                  value="${escapeHtml(takeState.courseName)}"
                  placeholder="Örn: Matematik"
                  style="min-height:38px;padding:7px 10px"
                />
                ${
                  courseTags.length
                    ? `<datalist id="takeCourseTagsList">
                        ${courseTags.map((t) => `<option value="${escapeHtml(t)}"></option>`).join('')}
                      </datalist>`
                    : ''
                }
              </div>`
            : ''
        }
      </div>
    `
    : '';

  return `
    <section class="stack" style="gap:10px" aria-label="${escapeHtml(group.name)} yoklama alma">
      ${openPanelsHtml}
      ${postSaveMiniBarHtml}
      ${tokenRefreshBannerHtml}
      ${offlineQueueBannerHtml}
      ${
        !canEdit
          ? `<div class="notice" role="status">
              Bu defterde <strong>Sadece İzleyebilir</strong> yetkiniz var. Raporları <strong>Çıktı Al</strong> sekmesinden indirebilirsiniz.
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
