/**
 * Settings Sub-Views: Gelişmiş Ayarlar & Bu Defteri Kaldır / Sil Onay Ekranı
 * Keeps settings-view.ts clean and well under the 350-line file limit.
 * Thin Operator & Reporting Architecture
 */

import type { ConnectedNotebook, NotebookGroup, StudentSortMode } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';

/** Renders main iOS-style Settings screen (Hesabım + Yoklama Defterlerim). */
export function renderMainSettingsHtml(
  displayName: string,
  email: string,
  activeNotebookId: string,
  notebooks: ConnectedNotebook[],
  newNotebookOpen = false
): string {
  const accountHtml = `
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Hesabım</span>
      <div class="ios-settings-group">
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">${escapeHtml(displayName || 'Kullanıcı')}</span>
            ${email ? `<span class="ios-settings-sub">${escapeHtml(email)}</span>` : ''}
          </div>
          <button type="button" class="top-icon-btn danger" style="color:var(--red)" data-action="settings-logout" title="Çıkış Yap" aria-label="Çıkış Yap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></button>
        </div>
      </div>
    </div>
  `;

  const notebookRowsHtml = notebooks
    .map((nb) => {
      const isActive = nb.fileId === activeNotebookId;
      const isOwner = Boolean(nb.ownedByMe);
      const label = nb.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');
      const fid = escapeHtml(nb.fileId);
      const sheetUrl = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(nb.fileId)}/edit`;
      return `
        <div class="ios-settings-row" style="gap:8px">
          <button type="button" class="ios-settings-copy" style="border:0;background:transparent;padding:0;text-align:left;cursor:pointer;min-width:0;flex:1" data-action="switch-active-notebook" data-file-id="${fid}">
            <span class="ios-settings-title" style="display:inline-flex;align-items:center;gap:6px">
              <span>${escapeHtml(label)}</span>
              ${isActive ? '<span class="ios-active-badge" style="font-size:0.68rem">Aktif</span>' : ''}
            </span>
          </button>
          <div class="row" style="gap:2px;flex-wrap:nowrap;flex-shrink:0">
            <a href="${sheetUrl}" target="_blank" rel="noopener noreferrer" class="top-icon-btn" title="Google Sheet’te Aç" aria-label="Google Sheet’te Aç">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="stroke:none;fill:none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" fill="#0F9D58"/><path d="M14 2v6h6l-6-6z" fill="#87CEAC"/><path d="M7.5 11.5h9v1.4h-9zm0 2.6h9v1.4h-9zm0 2.6h9v1.4h-9zM10.8 11.5h1.4v6.6h-1.4z" fill="#fff"/></svg>
            </a>
            ${isOwner ? `
            <button type="button" class="top-icon-btn" data-action="open-add-attendance-to-notebook" data-file-id="${fid}" title="Yeni Yoklama Ekle" aria-label="Yeni Yoklama Ekle">
              <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <button type="button" class="top-icon-btn" data-action="settings-open-advanced" data-file-id="${fid}" title="Ayarlar" aria-label="Ayarlar">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </button>` : ''}
            <button type="button" class="top-icon-btn danger" style="color:var(--red)" data-action="settings-open-delete" data-file-id="${fid}" title="${isOwner ? 'Defteri Sil' : 'Listemden Kaldır'}" aria-label="${isOwner ? 'Defteri Sil' : 'Listemden Kaldır'}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  const inlineNewChoicesHtml = newNotebookOpen
    ? `
      <div class="ios-settings-row" style="gap:8px;padding-top:6px;padding-bottom:10px">
        <button type="button" class="btn small" style="flex:1" data-action="open-create-wizard">Oluştur</button>
        <button type="button" class="btn secondary small" style="flex:1" data-action="connect-shared-notebook">Katıl</button>
      </div>
    `
    : '';

  return `
    <div class="stack" style="gap:20px">
      ${accountHtml}
      <div class="stack" style="gap:6px">
        <span class="ios-section-label">Yoklama Defterlerim</span>
        <div class="ios-settings-group">
          ${notebookRowsHtml || '<div class="ios-settings-row"><span class="muted tiny">Henüz bağlı defter yok.</span></div>'}
          <button type="button" class="ios-list-row" data-action="settings-toggle-new-notebook" aria-expanded="${newNotebookOpen}">
            <span class="ios-list-row-title" style="color:var(--accent)">+ Yeni Defter</span>
            <span class="ios-chevron" aria-hidden="true">${newNotebookOpen ? '▾' : '›'}</span>
          </button>
          ${inlineNewChoicesHtml}
        </div>
      </div>
    </div>
  `;
}

/** Renders "Yeni Defter" choice sub-screen: Oluştur vs Katıl. */
export function renderNewNotebookChoiceSubViewHtml(): string {
  return `
    <div class="stack" style="gap:16px">
      <div class="ios-option-list" style="gap:10px">
        <button type="button" class="ios-option-card" data-action="open-create-wizard">
          <div class="ios-option-copy">
            <span class="ios-option-title">Oluştur</span>
            <span class="ios-option-sub">Yeni bir yoklama defteri kur veya öğrenci listeni aktar.</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-option-card" data-action="connect-shared-notebook">
          <div class="ios-option-copy">
            <span class="ios-option-title">Katıl</span>
            <span class="ios-option-sub">Başka bir hocanın seninle paylaştığı deftere bağlan.</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;
}

/** Renders drill-down screen for a single notebook (actions live in bottom icon dock). */
export function renderNotebookDetailSubViewHtml(
  notebook: ConnectedNotebook,
  isActive: boolean,
  isOwner: boolean
): string {
  const cleanName = notebook.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');
  const fid = escapeHtml(notebook.fileId);
  const roleLabel = isOwner ? 'Senin defterin' : 'Paylaşılan defter';

  const statusHtml = isActive
    ? `<span class="ios-active-badge">Aktif Defter ✓</span>`
    : `<button type="button" class="btn small" data-action="switch-active-notebook" data-file-id="${fid}">Aktif Defter Yap</button>`;

  return `
    <div class="stack" style="gap:16px">
      <div class="ios-preview-card" style="gap:10px">
        <div class="row between" style="gap:8px">
          <strong style="font-size:1.05rem">${escapeHtml(cleanName)}</strong>
          ${statusHtml}
        </div>
        <span class="muted tiny">${roleLabel}</span>
      </div>
    </div>
  `;
}

/** Renders clean zero-input "Ayarlar" menu for a notebook. */
export function renderAdvancedSubViewHtml(notebook: ConnectedNotebook): string {
  const fid = escapeHtml(notebook.fileId);
  return `
    <div class="stack" style="gap:16px">
      <div class="ios-settings-group">
        <button type="button" class="ios-list-row" data-action="settings-open-teachers">
          <div class="ios-list-row-copy">
            <span class="ios-list-row-title">Hocalar ve Erişim</span>
            <span class="ios-list-row-sub">Yoklama alabilecek hocaları ekle veya yönet</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <div class="ios-list-row-with-help">
          <button type="button" class="ios-list-row" data-action="open-roster-update" data-mode="diff" data-file-id="${fid}">
            <div class="ios-list-row-copy">
              <span class="ios-list-row-title">Öğrenci Listesini Güncelle</span>
              <span class="ios-list-row-sub">Kaynak tablodaki değişiklikleri kontrol et</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="help-q-btn" data-action="settings-open-help-guide" data-guide="source-sync" aria-label="Liste güncelleme nedir">?</button>
        </div>
        <button type="button" class="ios-list-row" data-action="settings-open-preferences">
          <div class="ios-list-row-copy">
            <span class="ios-list-row-title">Yoklama Tercihleri</span>
            <span class="ios-list-row-sub">Sıralama, ders/not zorunluluğu ve etiketler</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>

      <div class="ios-settings-group">
        <button type="button" class="ios-list-row" data-action="open-roster-update" data-mode="one-time-add">
          <span class="ios-list-row-title">+ Tek Öğrenci Ekle</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="settings-open-manage-groups">
          <div class="ios-list-row-copy">
            <span class="ios-list-row-title">Yoklamaları Yönet</span>
            <span class="ios-list-row-sub">Uygulamadan kaldır (Google Sheet’ten silinmez)</span>
          </div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;
}

/** Renders focused "Yoklama Tercihleri" sub-screen (Sıralama, Ders/Not, Ders Etiketleri). */
export function renderPreferencesSubViewHtml(
  notebook: ConnectedNotebook,
  sortMode: StudentSortMode,
  requireCourseNote: boolean
): string {
  const currentTags = (notebook.meta?.courseTags || []).join(', ');
  const sortButtons: Array<{ mode: StudentSortMode; label: string }> = [
    { mode: 'kaynak_sira', label: 'Tablodaki sıra' },
    { mode: 'alfabetik', label: 'Alfabetik (A–Z)' },
    { mode: 'ogrenci_no', label: 'Öğrenci No' }
  ];

  return `
    <div class="stack" style="gap:16px">
      <div class="ios-settings-group">
        <div class="ios-settings-row-stack">
          <div class="row between" style="gap:8px">
            <span class="ios-settings-title">Öğrenci Sıralaması</span>
            <button type="button" class="help-q-btn" style="margin-right:0" data-action="settings-open-help-guide" data-guide="sort-mode" aria-label="Sıralama nedir">?</button>
          </div>
          <div class="ios-segmented" role="group" aria-label="Öğrenci sıralaması">
            ${sortButtons.map((b) => `<button type="button" class="ios-segmented-btn ${sortMode === b.mode ? 'active' : ''}" data-action="settings-set-sort-draft" data-sort="${b.mode}" aria-pressed="${sortMode === b.mode}">${b.label}</button>`).join('')}
          </div>
        </div>
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">Ders / Not zorunlu olsun</span>
            <span class="ios-settings-sub">Yoklama ekranında ders veya not alanı açılır.</span>
          </div>
          <button type="button" role="switch" class="ios-switch" aria-checked="${requireCourseNote}" aria-label="Ders veya not zorunlu olsun" data-action="settings-toggle-require-course"></button>
        </div>
        ${
          requireCourseNote
            ? `<div class="ios-settings-row-stack">
                <label for="settingsCourseTagsInput" class="ios-settings-title">Ders Etiketleri (Virgülle ayır)</label>
                <input type="text" id="settingsCourseTagsInput" autocomplete="off" value="${escapeHtml(currentTags)}" placeholder="Matematik, Fizik, Türkçe…" />
              </div>`
            : ''
        }
      </div>
      <button type="button" class="btn wizard-primary-cta" data-action="settings-save-meta-prefs">Tercihleri Kaydet</button>
    </div>
  `;
}

/** Renders "Yoklamaları Yönet" sub-screen with Hide (eye-off) & Delete (trash) icon actions. */
export function renderManageGroupsSubViewHtml(groups: NotebookGroup[], hiddenIds: string[], deletedIds: string[] = []): string {
  const hiddenSet = new Set(hiddenIds);
  const deletedSet = new Set(deletedIds);
  const activeGroups = groups.filter((g) => !deletedSet.has(g.yoklamaId));
  const visible = activeGroups.filter((g) => !hiddenSet.has(g.yoklamaId));
  const hidden = activeGroups.filter((g) => hiddenSet.has(g.yoklamaId));
  const eyeOffSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
  const eyeSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  const trashSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;
  const row = (g: NotebookGroup, isHidden: boolean) => `
    <div class="ios-settings-row" style="gap:8px">
      <span class="ios-settings-title ${isHidden ? 'muted' : ''}">${escapeHtml(g.name)}</span>
      <div class="row" style="gap:2px;flex-wrap:nowrap;flex-shrink:0">
        <button type="button" class="top-icon-btn" data-action="settings-toggle-hide-group" data-yoklama-id="${escapeHtml(g.yoklamaId)}" data-hide="${!isHidden}" title="${isHidden ? 'Geri Al' : 'Gizle'}" aria-label="${isHidden ? 'Geri Al' : 'Gizle'}">${isHidden ? eyeSvg : eyeOffSvg}</button>
        <button type="button" class="top-icon-btn danger" style="color:var(--red)" data-action="settings-delete-group-in-app" data-yoklama-id="${escapeHtml(g.yoklamaId)}" title="Uygulamadan Sil" aria-label="Uygulamadan Sil">${trashSvg}</button>
      </div>
    </div>`;
  return `
    <div class="stack" style="gap:16px">
      <p class="muted tiny" style="margin:0">Gizle veya Sil işlemleri yalnızca bu uygulamayı etkiler; Google Sheet sekmesi silinmez.</p>
      <div class="ios-settings-group">${visible.length ? visible.map((g) => row(g, false)).join('') : '<div class="ios-settings-row"><span class="muted tiny">Aktif yoklama yok.</span></div>'}</div>
      ${hidden.length ? `<div class="stack" style="gap:6px"><span class="ios-section-label">Gizlenen Yoklamalar</span><div class="ios-settings-group">${hidden.map((g) => row(g, true)).join('')}</div></div>` : ''}
    </div>
  `;
}

/** Renders clean confirmation screen before removing a notebook from app or trashing in Drive. */
export function renderDeleteConfirmSubViewHtml(
  notebook: ConnectedNotebook,
  isOwner: boolean,
  isBusy: boolean
): string {
  const cleanName = notebook.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');

  if (!isOwner) {
    return `
      <div class="stack" style="gap:16px">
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

  const requiredPhrase = `${cleanName} yoklamasını sil`;
  return `
    <div class="stack" style="gap:16px">
      <div class="ios-preview-card" style="gap:8px">
        <strong>${escapeHtml(cleanName)}</strong>
        <span class="muted tiny">
          Silmeyi onaylamak için aşağıya <strong>${escapeHtml(requiredPhrase)}</strong> yazın.
        </span>
      </div>

      <div class="field">
        <label for="settingsDeleteConfirmInput" class="visually-hidden">Silme onay metni</label>
        <input
          type="text"
          id="settingsDeleteConfirmInput"
          data-required-phrase="${escapeHtml(requiredPhrase)}"
          placeholder="${escapeHtml(requiredPhrase)}"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          ${isBusy ? 'disabled' : ''}
        />
      </div>

      <div class="stack" style="gap:8px">
        <button
          type="button"
          id="settingsConfirmDeleteBtn"
          class="btn danger wizard-primary-cta ${isBusy ? 'loading' : ''}"
          data-action="settings-trash-notebook"
          disabled
        >
          ${isBusy ? 'Siliniyor…' : 'Onaylıyorum, silinsin'}
        </button>
        <button
          type="button"
          class="btn secondary"
          data-action="settings-leave-notebook"
          ${isBusy ? 'disabled' : ''}
        >
          Sadece bu uygulamadan kaldır
        </button>
        <button type="button" class="btn secondary" data-action="settings-back-main" ${isBusy ? 'disabled' : ''}>
          Vazgeç
        </button>
      </div>
    </div>
  `;
}
