/**
 * Settings Feature View (`Ayarlar`) — Clean iOS Settings Simplicity
 * Main screen has zero open forms/inputs and consists of 3 clean sections:
 * 1. Hesabım  2. Yoklama Defterlerim  3. Seçili Defter İşlemleri
 * Thin Operator & Reporting Architecture
 */

import {
  type ConnectedNotebook,
  type FeatureContext,
  type NotebookMeta,
  type StudentSortMode,
  saveActiveNotebookId,
  saveNotebooks,
  syncUpdatedGroupsToSheets,
  trashDriveFile
} from '../../data/index';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { type PrefGuideKey, renderPrefGuideModalHtml } from '../../shared/pref-guides';
import { toast } from '../../shared/toast';
import {
  renderAdvancedSubViewHtml,
  renderDeleteConfirmSubViewHtml,
  renderMainSettingsHtml,
  renderManageGroupsSubViewHtml,
  renderNewNotebookChoiceSubViewHtml,
  renderNotebookDetailSubViewHtml,
  renderPreferencesSubViewHtml
} from './settings-subviews';
import {
  getSharingStep,
  handleSharingAction,
  openTeachersSubView,
  renderTeachersSubViewHtml,
  resetSharingViewState,
  stepBackSharingView
} from './sharing-view';

type SettingsSubView = 'main' | 'new-notebook' | 'notebook-detail' | 'teachers' | 'advanced' | 'preferences' | 'manage-groups' | 'delete-confirm';

let subView: SettingsSubView = 'main';
let inspectedNotebookId = '';
let newNotebookOpen = false;
let sortDraft: StudentSortMode | null = null;
let requireCourseDraft: boolean | null = null;
let isTrashing = false;
let activeHelpGuide: PrefGuideKey | null = null;

export function resetSharingState(): void {
  resetSharingViewState();
  subView = 'main';
  inspectedNotebookId = '';
  newNotebookOpen = false;
  sortDraft = null;
  requireCourseDraft = null;
  isTrashing = false;
  activeHelpGuide = null;
}

export function getSettingsTopBarTitle(context: FeatureContext): string {
  const state = context.getState();
  const notebooks = state.classes.notebooks || [];
  const targetId = inspectedNotebookId || state.classes.activeNotebookId || notebooks[0]?.fileId || '';
  const targetNb = notebooks.find((n) => n.fileId === targetId);
  const cleanName = targetNb ? targetNb.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR') : 'DEFTER';

  if (subView === 'new-notebook') return 'Yeni Defter';
  if (subView === 'notebook-detail') return cleanName;
  if (subView === 'teachers') return getSharingStep() === 'list' ? 'Hocalar ve Erişim' : 'Hoca Ekle';
  if (subView === 'advanced') return 'Ayarlar';
  if (subView === 'preferences') return 'Yoklama Tercihleri';
  if (subView === 'manage-groups') return 'Yoklamaları Yönet';
  if (subView === 'delete-confirm') return targetNb?.ownedByMe ? 'Defteri Sil' : 'Listemden Kaldır';
  return 'Profil';
}

export function renderSettingsPageActionsHtml(_context: FeatureContext): string {
  return '';
}

export function navigateSettingsBack(context: FeatureContext): boolean {
  if (isTrashing) return true;
  if (activeHelpGuide) {
    activeHelpGuide = null;
    void context.refresh();
    return true;
  }
  if (subView === 'teachers') {
    if (!stepBackSharingView()) subView = 'advanced';
    void context.refresh();
    return true;
  }
  if (subView === 'preferences' || subView === 'manage-groups') {
    subView = 'advanced';
    void context.refresh();
    return true;
  }
  if (subView !== 'main') {
    inspectedNotebookId = '';
    subView = 'main';
    void context.refresh();
    return true;
  }
  return false;
}

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

function removeNotebookLocally(
  targetNb: ConnectedNotebook,
  notebooks: ConnectedNotebook[],
  context: FeatureContext
): void {
  const nextNotebooks = notebooks.filter((n) => n.fileId !== targetNb.fileId);
  const nextActiveId = nextNotebooks[0]?.fileId || '';
  saveNotebooks(nextNotebooks);
  saveActiveNotebookId(nextActiveId);
  resetSharingState();
  context.setState({
    classes: {
      notebooks: nextNotebooks,
      activeNotebookId: nextActiveId,
      groups: [],
      lists: []
    },
    history: { records: [], sessionDetailsCache: {}, groupIndex: {} }
  });
}

export function renderSettingsView(context: FeatureContext): void {
  const page = $('settingsPage');
  if (!page) return;

  const state = context.getState();
  const notebooks = state.classes.notebooks || [];
  const activeNotebookId = state.classes.activeNotebookId || notebooks[0]?.fileId || '';
  const targetId = inspectedNotebookId || activeNotebookId;
  const targetNotebook = notebooks.find((n) => n.fileId === targetId) || notebooks[0];
  const isOwner = Boolean(targetNotebook?.ownedByMe);

  if (subView === 'new-notebook') {
    page.innerHTML = renderNewNotebookChoiceSubViewHtml();
  } else if (subView === 'notebook-detail' && targetNotebook) {
    page.innerHTML = renderNotebookDetailSubViewHtml(
      targetNotebook,
      targetNotebook.fileId === activeNotebookId,
      isOwner
    );
  } else if (subView === 'teachers' && targetNotebook && isOwner) {
    page.innerHTML = renderTeachersSubViewHtml(targetNotebook.fileId);
  } else if (subView === 'advanced' && targetNotebook && isOwner) {
    page.innerHTML = renderAdvancedSubViewHtml(targetNotebook);
  } else if (subView === 'preferences' && targetNotebook && isOwner) {
    const activeSort = sortDraft || targetNotebook.meta?.sortMode || 'kaynak_sira';
    const activeReq = requireCourseDraft ?? Boolean(targetNotebook.meta?.requireCourseNote);
    page.innerHTML = renderPreferencesSubViewHtml(targetNotebook, activeSort, activeReq);
  } else if (subView === 'manage-groups' && targetNotebook && isOwner) {
    page.innerHTML = renderManageGroupsSubViewHtml(
      state.classes.groups || [],
      targetNotebook.meta?.hiddenGroupIds || [],
      targetNotebook.meta?.deletedGroupIds || []
    );
  } else if (subView === 'delete-confirm' && targetNotebook) {
    page.innerHTML = renderDeleteConfirmSubViewHtml(targetNotebook, isOwner, isTrashing);
  } else {
    subView = 'main';
    inspectedNotebookId = '';
    const { displayName, email } = state.session;
    const corporateRowHtml = `
      <div class="stack" style="gap:6px;margin-top:20px">
        <span class="ios-section-label">eYoklama</span>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="open-quote">
            <span class="ios-list-row-title">Kurumsal kurulum ve destek</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
        <div class="tech-trust-row" style="margin-top:10px" aria-label="Altyapı">
          <span class="tech-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18A11.98 11.98 0 0 0 1 12c0 1.94.46 3.77 1.18 5.07l3.66-2.98z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>Google</span>
          <span class="tech-trust-dot" aria-hidden="true">·</span>
          <span class="tech-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0081FB" d="M17.4 6c-1.8 0-3.2 1.2-4.6 3.3L12 10.6l-.8-1.3C9.8 7.2 8.4 6 6.6 6 3.5 6 1.5 9.1 1.5 12.6c0 3.1 1.7 5.4 4.2 5.4 1.8 0 3.1-1.1 4.5-3.2l1.8-2.8 1.8 2.8c1.4 2.1 2.7 3.2 4.5 3.2 2.5 0 4.2-2.3 4.2-5.4C22.5 9.1 20.5 6 17.4 6zm-11.7 9.7c-1.2 0-2-1.3-2-3.1 0-2.1 1.1-4.2 2.9-4.2 1.1 0 2 1 3.1 2.7l.9 1.4-1.3 2c-1.1 1.7-2 1.2-3.6 1.2zm12.6 0c-1.6 0-2.5.5-3.6-1.2l-1.3-2 .9-1.4c1.1-1.7 2-2.7 3.1-2.7 1.8 0 2.9 2.1 2.9 4.2 0 1.8-.8 3.1-2 3.1z"/></svg>Meta</span>
        </div>
      </div>
    `;
    page.innerHTML =
      renderMainSettingsHtml(displayName, email, activeNotebookId, notebooks, newNotebookOpen) + corporateRowHtml;
  }
  if (activeHelpGuide) {
    page.innerHTML += renderPrefGuideModalHtml(activeHelpGuide);
  }

  context.updateTopBar();
}

export async function handleSettingsAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  if (await handleSharingAction(action, ds, el, context)) return true;

  const state = context.getState();
  const token = state.session.accessToken;
  const notebooks = state.classes.notebooks || [];
  const activeId = state.classes.activeNotebookId || notebooks[0]?.fileId || '';
  const targetId = inspectedNotebookId || activeId;
  const activeNb = notebooks.find((n) => n.fileId === targetId) || notebooks.find((n) => n.fileId === activeId);

  if (action === 'settings-open-help-guide' && (ds.guide === 'source-sync' || ds.guide === 'bottom-rows' || ds.guide === 'sort-mode')) { activeHelpGuide = ds.guide; await context.refresh(); return true; }
  if (action === 'settings-close-help-guide') { activeHelpGuide = null; await context.refresh(); return true; }
  if (action === 'settings-toggle-new-notebook') { newNotebookOpen = !newNotebookOpen; await context.refresh(); return true; }
  if (action === 'settings-open-new-notebook') { newNotebookOpen = true; await context.refresh(); return true; }

  if (action === 'settings-open-notebook-detail' && ds.fileId) { inspectedNotebookId = ds.fileId; subView = 'notebook-detail'; await context.refresh(); return true; }
  if (action === 'settings-back-detail') { subView = 'notebook-detail'; await context.refresh(); return true; }
  if (action === 'settings-back-main') { inspectedNotebookId = ''; subView = 'main'; await context.refresh(); return true; }
  if (action === 'settings-open-teachers') { if (!activeNb?.ownedByMe) return true; subView = 'teachers'; await openTeachersSubView(activeNb.fileId, context); return true; }
  if (action === 'settings-open-manage-groups') { if (!activeNb?.ownedByMe) return true; subView = 'manage-groups'; await context.refresh(); return true; }

  if ((action === 'settings-toggle-hide-group' || action === 'settings-delete-group-in-app') && ds.yoklamaId && activeNb?.ownedByMe) {
    const hidden = new Set(activeNb.meta?.hiddenGroupIds || []);
    const deleted = new Set(activeNb.meta?.deletedGroupIds || []);
    if (action === 'settings-delete-group-in-app') { deleted.add(ds.yoklamaId); hidden.delete(ds.yoklamaId); }
    else if (ds.hide === 'true') hidden.add(ds.yoklamaId);
    else hidden.delete(ds.yoklamaId);
    const updatedMeta: NotebookMeta = {
      notebookName: activeNb.meta?.notebookName || activeNb.name, version: activeNb.meta?.version ?? 4,
      sortMode: activeNb.meta?.sortMode || 'kaynak_sira', courseTags: activeNb.meta?.courseTags || [],
      requireCourseNote: activeNb.meta?.requireCourseNote, sourceMapping: activeNb.meta?.sourceMapping,
      excusedSchedules: activeNb.meta?.excusedSchedules, hiddenGroupIds: [...hidden], deletedGroupIds: [...deleted],
      createdAt: activeNb.meta?.createdAt || new Date().toISOString()
    };
    try {
      await writeNotebookMetadata(token, activeNb.fileId, updatedMeta);
      const nextNotebooks = notebooks.map((n) => (n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n));
      saveNotebooks(nextNotebooks);
      context.setState({ classes: { notebooks: nextNotebooks } });
      toast(action === 'settings-delete-group-in-app' ? 'Yoklama uygulamadan silindi (Sheet korundu).' : ds.hide === 'true' ? 'Yoklama gizlendi.' : 'Yoklama geri alındı.');
      await context.refresh();
    } catch (err) { toast(err instanceof Error ? err.message : 'İşlem kaydedilemedi.', 'err'); }
    return true;
  }

  if (action === 'settings-open-preferences') {
    if (!activeNb?.ownedByMe) return true;
    sortDraft = activeNb.meta?.sortMode || 'kaynak_sira';
    requireCourseDraft = Boolean(activeNb.meta?.requireCourseNote);
    subView = 'preferences';
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-advanced') {
    if (ds.fileId) inspectedNotebookId = ds.fileId;
    const nb = notebooks.find((n) => n.fileId === (ds.fileId || targetId)) || activeNb;
    if (!nb?.ownedByMe) return true;
    sortDraft = nb.meta?.sortMode || 'kaynak_sira';
    requireCourseDraft = Boolean(nb.meta?.requireCourseNote);
    subView = 'advanced';
    await context.refresh();
    return true;
  }

  if (action === 'settings-toggle-require-course') {
    const current = requireCourseDraft ?? Boolean(activeNb?.meta?.requireCourseNote);
    requireCourseDraft = !current;
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-delete') {
    if (ds.fileId) inspectedNotebookId = ds.fileId;
    const nb = notebooks.find((n) => n.fileId === (ds.fileId || targetId)) || activeNb;
    if (!nb) return true;
    subView = 'delete-confirm';
    await context.refresh();
    return true;
  }

  if (action === 'settings-set-sort-draft' && ds.sort) {
    sortDraft = ds.sort as StudentSortMode;
    await context.refresh();
    return true;
  }

  if (action === 'settings-save-meta-prefs') {
    if (!activeNb?.ownedByMe) return true;
    const tagsEl = $('settingsCourseTagsInput') as HTMLInputElement | null;
    const sortMode = sortDraft || activeNb.meta?.sortMode || 'kaynak_sira';
    const courseTags = (tagsEl?.value || '').split(',').map((t) => t.trim()).filter(Boolean);

    const updatedMeta: NotebookMeta = {
      notebookName: activeNb.meta?.notebookName || activeNb.name,
      version: activeNb.meta?.version ?? 4,
      createdAt: activeNb.meta?.createdAt || new Date().toISOString(),
      sourceMapping: activeNb.meta?.sourceMapping,
      sortMode,
      courseTags,
      requireCourseNote: requireCourseDraft ?? Boolean(activeNb.meta?.requireCourseNote)
    };
    const groups = state.classes.groups || [];
    const existingIds = new Set(groups.map((g) => g.sheetId));
    try {
      await syncUpdatedGroupsToSheets(token, activeNb.fileId, existingIds, groups, updatedMeta);
      const nextNotebooks = notebooks.map((n) =>
        n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n
      );
      saveNotebooks(nextNotebooks);
      context.setState({ classes: { notebooks: nextNotebooks } });
      toast('Tercihler kaydedildi.');
      subView = 'main';
      await context.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Tercihler kaydedilemedi.');
    }
    return true;
  }

  if (action === 'settings-leave-notebook') {
    if (!activeNb) return true;
    removeNotebookLocally(activeNb, notebooks, context);
    toast(`"${activeNb.name}" listeden kaldırıldı.`);
    await context.refresh();
    return true;
  }

  if (action === 'settings-trash-notebook') {
    if (!activeNb?.ownedByMe || isTrashing) return true;
    isTrashing = true;
    await context.refresh();
    try {
      await trashDriveFile(token, activeNb.fileId);
      const cleanName = activeNb.name.replace(/^eYoklama\s*[—-]\s*/i, '');
      removeNotebookLocally(activeNb, notebooks, context);
      toast(`"${cleanName}" Google Drive çöp kutusuna taşındı.`);
    } catch (err) {
      isTrashing = false;
      toast(err instanceof Error ? err.message : 'Defter silinemedi.');
    }
    await context.refresh();
    return true;
  }

  return false;
}
