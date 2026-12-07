/**
 * 3-Second Attendance Taking View (`Gelene Tıkla · İzinliye Çift Tıkla`)
 * Apple / Typeform / Duolingo Level Simplicity:
 * - Compact Header: `← Geri`, Class Name, clickable Date/Time pill, and optional `+ Ders/Not` pill
 * - Speed Row: `Tümünü Var (+)` & search icon toggle
 * - Large thumb-friendly student rows (`-` / `+` / `i`)
 * - Fixed Bottom Save Bar with live counter: `Yoklamayı Kaydet · 18 Var, 2 Yok`
 * - Post-Save Bar: `Kaydedildi ✓` + `WhatsApp'a Kopyala` + `PDF İndir`
 * Thin Operator & Reporting Architecture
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
        <span class="student-no-badge">${escapeHtml(studentNo)}</span>
        <strong class="student-tap-name">${escapeHtml(fullName)}</strong>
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

  let presentCount = 0;
  let absentCount = 0;
  let excusedCount = 0;

  for (const stu of activeStudents) {
    const m = takeState.marksByStudentNo[stu.studentNo] || '-';
    if (m === '+') presentCount++;
    else if (m === 'i') excusedCount++;
    else absentCount++;
  }

  const allPresent = activeStudents.length > 0 && presentCount === activeStudents.length;
  const pendingQueueCount = getOfflineAttendanceQueue().length;
  const readableTimeLabel = formatSessionHeaderTitle(takeState.dateTimeLocal || new Date());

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

  const counterSummary =
    excusedCount > 0
      ? `${presentCount} Var, ${absentCount} Yok, ${excusedCount} İzinli`
      : `${presentCount} Var, ${absentCount} Yok`;

  return `
    <section class="stack" style="gap:12px" aria-label="${escapeHtml(group.name)} yoklama alma">
      <div class="card stack" style="padding:12px;gap:10px">
        <div class="take-meta-bar">
          <div class="take-meta-pills">
            <button
              type="button"
              class="take-pill-btn"
              data-action="take-toggle-date-pill"
              aria-label="Tarih ve saati düzenle"
              title="Tarih ve saati düzenle"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
              <span>${escapeHtml(readableTimeLabel)}</span>
            </button>
            <button
              type="button"
              class="take-pill-btn"
              data-action="take-toggle-course-pill"
              aria-label="Ders veya not ekle"
              title="Ders veya not ekle"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              <span>${takeState.courseName ? escapeHtml(takeState.courseName) : 'Ders/Not'}</span>
            </button>
          </div>

          <button
            type="button"
            class="icon-btn ghost"
            data-action="take-toggle-search-box"
            aria-label="Öğrenci ara"
            title="Öğrenci ara"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </div>

        ${
          takeState.showDatePicker
            ? `<div class="field">
                <label for="takeDateTimeInput" class="tiny muted">Yoklama Tarihi ve Saati</label>
                <input
                  type="datetime-local"
                  id="takeDateTimeInput"
                  value="${escapeHtml(takeState.dateTimeLocal)}"
                  style="min-height:40px;padding:7px 10px"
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
                  style="min-height:40px;padding:7px 10px"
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

        <div class="row between" style="gap:8px">
          <button
            type="button"
            class="btn secondary small"
            data-action="take-mark-all"
            data-symbol="${allPresent ? '-' : '+'}"
          >
            ${allPresent ? 'Tümünü Sıfırla (-)' : 'Tümünü Var (+)'}
          </button>
          <span class="tiny muted tabular-nums">${escapeHtml(counterSummary)}</span>
        </div>

        ${
          takeState.showSearchInput || takeState.searchQuery
            ? `<search>
                <input
                  type="search"
                  id="takeStudentSearchInput"
                  name="takeStudentSearchInput"
                  value="${escapeHtml(takeState.searchQuery)}"
                  placeholder="Öğrenci adı veya numarası ara..."
                  aria-label="Öğrenci ara"
                  autocorrect="off"
                  spellcheck="false"
                  style="min-height:40px;padding:8px 12px"
                />
              </search>`
            : ''
        }
      </div>

      ${postSaveMiniBarHtml}
      ${tokenRefreshBannerHtml}
      ${offlineQueueBannerHtml}

      <div class="stack" id="takeStudentList" style="gap:7px">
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

      ${
        canEdit
          ? `<div class="take-sticky-save">
              <button
                type="button"
                class="btn wizard-primary-cta ${takeState.isSaving ? 'loading' : ''}"
                style="width:100%;box-shadow:var(--shadow)"
                data-action="submit-take-attendance"
                ${takeState.isSaving ? 'disabled' : ''}
              >
                ${takeState.isSaving ? 'Kaydediliyor...' : `Kaydet · ${counterSummary}`}
              </button>
            </div>`
          : `<div class="notice" role="status">
              Bu defterde <strong>Sadece İzleyebilir</strong> yetkiniz var. Raporları <strong>Çıktı Al</strong> sekmesinden indirebilirsiniz.
            </div>`
      }
    </section>
  `;
}
