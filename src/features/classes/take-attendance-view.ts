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
import { escapeHtml } from '../../shared/sanitization';
import { formatSessionHeaderTitle } from './matrix-history-bridge';
import type { TakeAttendanceSessionState } from './take-attendance';
import { renderCustomDatePickerHtml } from './take-date-picker';
import { sortNotebookStudents } from './wizard-model';

import { getTakeToolbarUiState } from './take-toolbar';
export { getTakeToolbarUiState, resetTakeToolbarUiState, isTakeDateNotToday, renderTakePageActionsHtml, type TakeToolbarUiState } from './take-toolbar';
const toolbarUi = getTakeToolbarUiState();

export function applyPreviousSessionMarks(group: NotebookGroup, take: TakeAttendanceSessionState): boolean {
  const cols = group.sessionColumns;
  if (!cols || !cols.length) return false;
  let index = cols.length - 1;
  while (index >= 0 && group.sessionHeaders?.[index] === '') index--;
  const lastCol = cols[index];
  if (!lastCol) return false;
  for (const stu of group.students) {
    if (stu.status !== 'aktif') continue;
    const prev = lastCol[stu.studentNo];
    take.marksByStudentNo[stu.studentNo] = prev === '+' || prev === 'i' || prev === '-' ? prev : '-';
  }
  return true;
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
  recoverableLegacyCount?: number;
}): string {
  const { group, notebook, takeState, recoverableLegacyCount = 0 } = params;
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

  const tokenRefreshBannerHtml = takeState.needsTokenRefresh
    ? `
      <div class="notice error row between" role="alert">
        <span>Oturum süresi doldu. İşaretlemeleriniz bu sekmede korundu.</span>
        <button type="button" class="btn small" data-action="refresh-token-and-save">
          Oturumu Yenile ve Kaydet
        </button>
      </div>
    `
    : '';

  const saveErrorBannerHtml = takeState.saveErrorMessage
    ? `
      <div class="notice error stack" style="gap:8px" role="alert">
        <div class="row between" style="gap:8px">
          <span>${escapeHtml(takeState.saveErrorMessage)}</span>
          <button type="button" class="btn small" data-action="retry-take-attendance" ${takeState.isSaving ? 'disabled' : ''}>
            Tekrar dene
          </button>
        </div>
        <span class="tiny muted">Açık sekme kapanırsa kaydedilmemiş işaretlemeler kaybolur.</span>
      </div>
    `
    : '';

  const legacyRecoveryBannerHtml =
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
      ${saveErrorBannerHtml}
      ${legacyRecoveryBannerHtml}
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
