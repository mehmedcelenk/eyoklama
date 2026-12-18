import type { ConnectedNotebook, StudentSortMode, FeatureContext } from '../../data/index';
import { saveNotebooks } from '../../data/index';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { escapeHtml } from '../../shared/sanitization';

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


export async function savePreferences(context: FeatureContext, book: ConnectedNotebook,
  sort: StudentSortMode | null, requireCourse: boolean | null) {
  const state = context.getState();
  const tags = document.querySelector<HTMLInputElement>('#settingsCourseTagsInput');
  const meta = {
    ...book.meta,
    notebookName: book.meta?.notebookName || book.name,
    version: book.meta?.version ?? 4,
    createdAt: book.meta?.createdAt || new Date().toISOString(),
    sortMode: sort || book.meta?.sortMode || 'kaynak_sira',
    courseTags: tags ? tags.value.split(',').map(tag => tag.trim()).filter(Boolean) : book.meta?.courseTags || [],
    requireCourseNote: requireCourse ?? Boolean(book.meta?.requireCourseNote),
  };
  await writeNotebookMetadata(state.session.accessToken, book.fileId, meta);
  if (context.getState().classes.notebooks !== state.classes.notebooks) return;
  const notebooks = (state.classes.notebooks || []).map(item => item.fileId === book.fileId ? { ...item, meta } : item);
  saveNotebooks(notebooks);
  context.setState({ classes: { notebooks } });
}
