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
import { type PrefGuideKey, renderPrefGuideModalHtml } from '../../shared/pref-guides';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';
import {
  renderAdvancedSubViewHtml,
  renderDeleteConfirmSubViewHtml,
  renderNotebookDetailSubViewHtml
} from './settings-subviews';
import {
  handleSharingAction,
  openTeachersSubView,
  renderTeachersSubViewHtml,
  resetSharingViewState
} from './sharing-view';

type SettingsSubView = 'main' | 'notebook-detail' | 'teachers' | 'advanced' | 'delete-confirm';

let subView: SettingsSubView = 'main';
let inspectedNotebookId = '';
let sortDraft: StudentSortMode | null = null;
let isTrashing = false;
let activeHelpGuide: PrefGuideKey | null = null;

export function resetSharingState(): void {
  resetSharingViewState();
  subView = 'main';
  inspectedNotebookId = '';
  sortDraft = null;
  isTrashing = false;
  activeHelpGuide = null;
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

function renderMainSettingsHtml(
  context: FeatureContext,
  activeNotebookId: string,
  notebooks: ConnectedNotebook[]
): string {
  const { displayName, email } = context.getState().session;

  const accountHtml = `
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Hesabım</span>
      <div class="ios-settings-group">
        <div class="ios-settings-row">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">${escapeHtml(displayName || 'Kullanıcı')}</span>
            ${email ? `<span class="ios-settings-sub">${escapeHtml(email)}</span>` : ''}
          </div>
          <button type="button" class="btn danger small" data-action="settings-logout">
            Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  `;

  const notebookRowsHtml = notebooks
    .map((nb) => {
      const isActive = nb.fileId === activeNotebookId;
      const label = nb.name.replace(/^eYoklama\s*[—-]\s*/i, '');
      const roleSub = nb.ownedByMe ? 'Senin defterin' : 'Paylaşılan defter';
      return `
        <button
          type="button"
          class="ios-list-row"
          data-action="settings-open-notebook-detail"
          data-file-id="${escapeHtml(nb.fileId)}"
        >
          <div class="ios-list-row-copy">
            <span class="ios-list-row-title">${escapeHtml(label)}</span>
            <span class="ios-list-row-sub">${roleSub}</span>
          </div>
          <div class="row" style="gap:8px;align-items:center">
            ${isActive ? '<span class="ios-active-badge">Aktif ✓</span>' : ''}
            <span class="ios-chevron" aria-hidden="true">›</span>
          </div>
        </button>
      `;
    })
    .join('');

  const notebooksHtml = `
    <div class="stack" style="gap:6px">
      <span class="ios-section-label">Yoklama Defterlerim</span>
      <div class="ios-settings-group">
        ${notebookRowsHtml || '<div class="ios-settings-row"><span class="muted tiny">Henüz bağlı defter yok.</span></div>'}
        <button type="button" class="ios-list-row" data-action="open-create-wizard">
          <span class="ios-list-row-title" style="color:var(--accent)">+ Yeni Defter Oluştur</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="connect-shared-notebook">
          <span class="ios-list-row-title">Bir Deftere Hoca Olarak Katıl</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  `;

  return `<div class="stack" style="gap:20px">${accountHtml}${notebooksHtml}</div>`;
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

  if (subView === 'notebook-detail' && targetNotebook) {
    page.innerHTML = renderNotebookDetailSubViewHtml(
      targetNotebook,
      targetNotebook.fileId === activeNotebookId,
      isOwner
    );
  } else if (subView === 'teachers' && targetNotebook && isOwner) {
    page.innerHTML = renderTeachersSubViewHtml(targetNotebook.fileId);
  } else if (subView === 'advanced' && targetNotebook && isOwner) {
    const activeSort = sortDraft || targetNotebook.meta?.sortMode || 'kaynak_sira';
    page.innerHTML = renderAdvancedSubViewHtml(targetNotebook, activeSort);
  } else if (subView === 'delete-confirm' && targetNotebook) {
    page.innerHTML = renderDeleteConfirmSubViewHtml(targetNotebook, isOwner, isTrashing);
  } else {
    subView = 'main';
    inspectedNotebookId = '';
    page.innerHTML = renderMainSettingsHtml(context, activeNotebookId, notebooks);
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

  if (action === 'settings-open-help-guide' && (ds.guide === 'source-sync' || ds.guide === 'bottom-rows' || ds.guide === 'sort-mode')) {
    activeHelpGuide = ds.guide;
    await context.refresh();
    return true;
  }

  if (action === 'settings-close-help-guide') {
    activeHelpGuide = null;
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-notebook-detail' && ds.fileId) {
    inspectedNotebookId = ds.fileId;
    subView = 'notebook-detail';
    await context.refresh();
    return true;
  }

  if (action === 'settings-back-detail') {
    subView = 'notebook-detail';
    await context.refresh();
    return true;
  }

  if (action === 'settings-back-main') {
    inspectedNotebookId = '';
    subView = 'main';
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-teachers') {
    if (!activeNb?.ownedByMe) return true;
    subView = 'teachers';
    await openTeachersSubView(activeNb.fileId, context);
    return true;
  }

  if (action === 'settings-open-advanced') {
    if (!activeNb?.ownedByMe) return true;
    sortDraft = activeNb.meta?.sortMode || 'kaynak_sira';
    subView = 'advanced';
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-delete') {
    if (!activeNb) return true;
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
      courseTags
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
