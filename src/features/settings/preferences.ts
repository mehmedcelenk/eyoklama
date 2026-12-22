import type { ConnectedNotebook, StudentSortMode, FeatureContext } from '../../data/index';
import { saveNotebooks } from '../../data/index';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

let sortDraft: StudentSortMode | null = null;
let requireCourseDraft: boolean | null = null;
let tagsDraft: string | null = null;

function rememberTags() {
  const input = document.querySelector<HTMLInputElement>('#settingsCourseTagsInput');
  if (input) tagsDraft = input.value;
}

export function resetPreferencesDraft(): void {
  sortDraft = null;
  requireCourseDraft = null;
  tagsDraft = null;
}

export function initPreferencesDraft(notebook: ConnectedNotebook): void {
  tagsDraft = null;
  sortDraft = notebook.meta?.sortMode || 'kaynak_sira';
  requireCourseDraft = Boolean(notebook.meta?.requireCourseNote);
}

export function renderPreferencesView(notebook: ConnectedNotebook): string {
  const activeSort = sortDraft || notebook.meta?.sortMode || 'kaynak_sira';
  const saved = Boolean(notebook.meta?.requireCourseNote);
  const required = requireCourseDraft ?? saved;
  return renderPreferencesSubViewHtml(notebook, activeSort, required);
}

export async function handlePreferencesAction(
  action: string,
  ds: DOMStringMap,
  context: FeatureContext,
  notebook: ConnectedNotebook | undefined,
  onSaved: () => void
): Promise<boolean> {
  if (action === 'settings-toggle-require-course') {
    rememberTags();
    const current = requireCourseDraft ?? Boolean(notebook?.meta?.requireCourseNote);
    requireCourseDraft = !current;
    await context.refresh();
    return true;
  }

  if (action === 'settings-set-sort-draft' && ds.sort) {
    rememberTags();
    sortDraft = ds.sort as StudentSortMode;
    await context.refresh();
    return true;
  }

  if (action === 'settings-save-meta-prefs') {
    if (!notebook?.ownedByMe) return true;
    try {
      await savePreferences(context, notebook, sortDraft, requireCourseDraft);
      toast('Tercihler kaydedildi.');
      onSaved();
      await context.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Tercihler kaydedilemedi.');
    }
    return true;
  }

  return false;
}

/** Renders focused "Yoklama Tercihleri" sub-screen (Sıralama, Ders/Not, Ders Etiketleri). */
export function renderPreferencesSubViewHtml(
  notebook: ConnectedNotebook,
  sortMode: StudentSortMode,
  requireCourseNote: boolean
): string {
  const currentTags = tagsDraft ?? (notebook.meta?.courseTags || []).join(', ');
  const sortButtons: Array<{ mode: StudentSortMode; label: string }> = [
    { mode: 'kaynak_sira', label: 'Tablodaki sıra' },
    { mode: 'alfabetik', label: 'Alfabetik (A–Z)' },
    { mode: 'ogrenci_no', label: 'Öğrenci No' }
  ];

  return `
    <div class="stack" style="gap:16px">
      <div class="ios-settings-group">
        <details class="ios-settings-row-stack preference-choice">
          <summary class="ios-list-row">
            <span class="ios-list-row-title">Öğrenci Sıralaması</span>
            <span class="ios-list-row-sub">${sortButtons.find(item => item.mode === sortMode)?.label || ''}</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </summary>
          <div class="ios-segmented" role="group" aria-label="Öğrenci sıralaması">
            ${sortButtons.map((b) => `<button type="button" class="ios-segmented-btn ${sortMode === b.mode ? 'active' : ''}" data-action="settings-set-sort-draft" data-sort="${b.mode}" aria-pressed="${sortMode === b.mode}">${b.label}</button>`).join('')}
          </div>
        </details>
      </div>
      <div class="ios-settings-group">
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">Ders veya not zorunlu</span>
          </div>
          <button type="button" role="switch" class="ios-switch" aria-checked="${requireCourseNote}" aria-label="Ders veya not zorunlu olsun" data-action="settings-toggle-require-course"></button>
        </div>
        <details class="ios-settings-row-stack preference-choice">
          <summary class="ios-list-row">
            <span class="ios-list-row-title">Ders adları</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </summary>
          <label for="settingsCourseTagsInput" class="ios-settings-sub">Adları virgülle ayır</label>
          <input type="text" id="settingsCourseTagsInput" autocomplete="off" value="${escapeHtml(currentTags)}" placeholder="Matematik, Fizik, Türkçe…" />
        </details>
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
