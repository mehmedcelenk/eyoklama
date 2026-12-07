/**
 * Settings Sub-Views: Gelişmiş Ayarlar & Bu Defteri Kaldır / Sil Onay Ekranı
 * Keeps settings-view.ts clean and well under the 350-line file limit.
 * Thin Operator & Reporting Architecture
 */

import type { ConnectedNotebook, StudentSortMode } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';

/** Renders drill-down settings screen for a single clicked notebook. */
export function renderNotebookDetailSubViewHtml(
  notebook: ConnectedNotebook,
  isActive: boolean,
  isOwner: boolean
): string {
  const cleanName = notebook.name.replace(/^eYoklama\s*[—-]\s*/i, '');
  const fid = escapeHtml(notebook.fileId);

  const activeRowHtml = isActive
    ? `<div class="ios-settings-row">
        <span class="ios-settings-title">Durum</span>
        <span class="ios-active-badge">Aktif Defter ✓</span>
      </div>`
    : `<button type="button" class="ios-list-row" data-action="switch-active-notebook" data-file-id="${fid}">
        <span class="ios-list-row-title" style="color:var(--accent)">Aktif Defter Yap</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>`;

  const ownerRowsHtml = isOwner
    ? `
      <button type="button" class="ios-list-row" data-action="open-add-attendance-to-notebook" data-file-id="${fid}">
        <span class="ios-list-row-title">+ Bu Deftere Yeni Yoklama Ekle</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
      <button type="button" class="ios-list-row" data-action="settings-open-teachers">
        <span class="ios-list-row-title">Hocalar ve Erişim</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
      <div class="ios-list-row-with-help">
        <button type="button" class="ios-list-row" data-action="open-roster-update" data-mode="diff" data-file-id="${fid}">
          <span class="ios-list-row-title">Öğrenci Listesini Güncelle</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button
          type="button"
          class="help-q-btn"
          data-action="settings-open-help-guide"
          data-guide="source-sync"
          aria-label="Liste güncelleme nedir"
        >
          ?
        </button>
      </div>
      <button type="button" class="ios-list-row" data-action="settings-open-advanced">
        <span class="ios-list-row-title">Gelişmiş Ayarlar</span>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>
    `
    : '';

  return `
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-main">
          ← Ayarlar
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">${escapeHtml(cleanName)}</h2>
      </div>

      <div class="ios-settings-group">
        ${activeRowHtml}
        <a
          href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(notebook.fileId)}/edit"
          target="_blank"
          rel="noopener noreferrer"
          class="ios-list-row"
        >
          <span class="ios-list-row-title">Google Sheet’te Aç</span>
          <span class="ios-chevron" aria-hidden="true">↗</span>
        </a>
        ${ownerRowsHtml}
        <button type="button" class="ios-list-row danger" data-action="settings-open-delete">
          <span class="ios-list-row-title">
            ${isOwner ? 'Bu Defteri Kaldır / Sil' : 'Listemden Kaldır (Defterden Ayrıl)'}
          </span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;
}

/** Renders "Gelişmiş Ayarlar" sub-screen (Sort, Course Tags, One-Time Student Add, Edit Columns). */
export function renderAdvancedSubViewHtml(
  notebook: ConnectedNotebook,
  sortMode: StudentSortMode
): string {
  const currentTags = (notebook.meta?.courseTags || []).join(', ');
  const sortButtons: Array<{ mode: StudentSortMode; label: string }> = [
    { mode: 'kaynak_sira', label: 'Tablodaki sıra' },
    { mode: 'alfabetik', label: 'Alfabetik (A–Z)' },
    { mode: 'ogrenci_no', label: 'Öğrenci No' }
  ];

  return `
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-detail">
          ← Geri
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Gelişmiş Ayarlar</h2>
      </div>

      <div class="ios-settings-group">
        <div class="ios-settings-row-stack">
          <div class="row between" style="gap:8px">
            <span class="ios-settings-title">Öğrenci Sıralaması</span>
            <button
              type="button"
              class="help-q-btn"
              style="margin-right:0"
              data-action="settings-open-help-guide"
              data-guide="sort-mode"
              aria-label="Sıralama nedir"
            >
              ?
            </button>
          </div>
          <div class="ios-segmented" role="group" aria-label="Öğrenci sıralaması">
            ${sortButtons
              .map(
                (b) => `
              <button
                type="button"
                class="ios-segmented-btn ${sortMode === b.mode ? 'active' : ''}"
                data-action="settings-set-sort-draft"
                data-sort="${b.mode}"
                aria-pressed="${sortMode === b.mode}"
              >
                ${b.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        ${
          notebook.meta?.sourceMapping
            ? `<div class="ios-settings-row">
                <div class="ios-settings-copy">
                  <span class="ios-settings-title">Altına eklenen yeni satırlar</span>
                  <span class="ios-settings-sub">
                    ${notebook.meta.sourceMapping.includeBottomRows ? 'Açık — yeni eklenen alt satırlar dahil edilir' : 'Kapalı — yalnızca seçilen satır aralığı'}
                  </span>
                </div>
                <button
                  type="button"
                  class="help-q-btn"
                  style="margin-right:0"
                  data-action="settings-open-help-guide"
                  data-guide="bottom-rows"
                  aria-label="Altına yeni kişi ekleme nedir"
                >
                  ?
                </button>
              </div>`
            : ''
        }

        <div class="ios-settings-row-stack">
          <label for="settingsCourseTagsInput" class="ios-settings-title">Ders Etiketleri (Virgülle ayır)</label>
          <input
            type="text"
            id="settingsCourseTagsInput"
            autocomplete="off"
            value="${escapeHtml(currentTags)}"
            placeholder="Matematik, Fizik, Türkçe…"
          />
          <button type="button" class="btn small" data-action="settings-save-meta-prefs">
            Tercihleri Kaydet
          </button>
        </div>
      </div>

      <div class="ios-settings-group">
        <button
          type="button"
          class="ios-list-row"
          data-action="open-roster-update"
          data-mode="one-time-add"
        >
          <span class="ios-list-row-title">+ Tek Öğrenci Ekle</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>

        <button
          type="button"
          class="ios-list-row"
          data-action="open-roster-update"
          data-mode="edit-columns"
        >
          <span class="ios-list-row-title">Sütun Değiştir</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;
}

/** Renders clean confirmation screen before removing a notebook from app or trashing in Drive. */
export function renderDeleteConfirmSubViewHtml(
  notebook: ConnectedNotebook,
  isOwner: boolean,
  isBusy: boolean
): string {
  const cleanName = notebook.name.replace(/^eYoklama\s*[—-]\s*/i, '');

  if (!isOwner) {
    return `
      <div class="stack" style="gap:16px">
        <div class="row between">
          <button type="button" class="btn secondary small" data-action="settings-back-detail">
            ← Geri
          </button>
          <h2 style="margin:0;font-size:1.05rem;font-weight:800">Listemden Kaldır</h2>
        </div>

        <div class="ios-preview-card">
          <strong>${escapeHtml(cleanName)}</strong>
          <span class="muted tiny">
            Bu defter cihazındaki listeden kaldırılır; sahibinin Google Drive dosyasını etkilemez.
          </span>
        </div>

        <div class="stack" style="gap:8px">
          <button type="button" class="btn danger wizard-primary-cta" data-action="settings-leave-notebook">
            Listemden Kaldır (Defterden Ayrıl)
          </button>
          <button type="button" class="btn secondary" data-action="settings-back-detail">
            Vazgeç
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack" style="gap:16px">
      <div class="row between">
        <button type="button" class="btn secondary small" data-action="settings-back-detail" ${isBusy ? 'disabled' : ''}>
          ← Geri
        </button>
        <h2 style="margin:0;font-size:1.05rem;font-weight:800">Bu Defteri Kaldır / Sil</h2>
      </div>

      <div class="ios-preview-card">
        <strong>${escapeHtml(cleanName)}</strong>
        <span class="muted tiny">
          Defteri yalnızca uygulamadan gizleyebilir ya da Google Drive’daki dosyasını çöp kutusuna taşıyabilirsin.
        </span>
      </div>

      <div class="stack" style="gap:8px">
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="settings-leave-notebook"
          ${isBusy ? 'disabled' : ''}
        >
          Sadece bu uygulamadan kaldır
        </button>
        <button
          type="button"
          class="btn danger wizard-primary-cta ${isBusy ? 'loading' : ''}"
          data-action="settings-trash-notebook"
          ${isBusy ? 'disabled' : ''}
        >
          ${isBusy ? 'Siliniyor…' : 'Google Drive’da da çöp kutusuna taşı'}
        </button>
        <button type="button" class="btn secondary" data-action="settings-back-detail" ${isBusy ? 'disabled' : ''}>
          Vazgeç
        </button>
      </div>
    </div>
  `;
}
