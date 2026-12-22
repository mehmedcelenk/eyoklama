/**
 * Settings Feature View (`Ayarlar`) — Clean iOS Settings Simplicity
 * Main screen has zero open forms/inputs and consists of 3 clean sections:
 * 1. Hesabım  2. Yoklama Defterlerim  3. Seçili Defter İşlemleri
 * Thin Operator & Reporting Architecture
 */

import {
  type ConnectedNotebook,
  type FeatureContext,
  saveActiveNotebookId,
  saveNotebooks,
  trashDriveFile
} from '../../data/index';
import {
  renderFaqSubViewHtml,
  renderPlusServicesSubViewHtml,
  renderSettingsFooterSectionHtml
} from './faq-and-plus';
import { changeVisibility } from './group-visibility';
import { managerRow, saveManager } from './manager';
import {
  handlePreferencesAction,
  initPreferencesDraft,
  renderPreferencesView,
  resetPreferencesDraft
} from './preferences';
import { type PrefGuideKey, renderPrefGuideModalHtml } from '../../shared/pref-guides';
import { toast } from '../../shared/toast';
import {
  renderAdvancedSubViewHtml,
  renderDeleteConfirmSubViewHtml,
  renderMainSettingsHtml,
  renderManageGroupsSubViewHtml,
  renderNewNotebookChoiceSubViewHtml,
  renderNotebookDetailSubViewHtml
} from './settings-subviews';
import {
  getSharingStep,
  handleSharingAction,
  openTeachersSubView,
  renderTeachersSubViewHtml,
  resetSharingViewState,
  stepBackSharingView
} from './sharing-view';

type SettingsSubView = 'main' | 'new-notebook' | 'notebook-detail' | 'teachers' | 'advanced' | 'preferences' | 'manage-groups' | 'delete-confirm' | 'faq' | 'plus-services';

let subView: SettingsSubView = 'main';
let inspectedNotebookId = '';
let newNotebookOpen = false;
let isTrashing = false;
let activeHelpGuide: PrefGuideKey | null = null;

export function resetSharingState(): void {
  resetSharingViewState();
  resetPreferencesDraft();
  subView = 'main';
  inspectedNotebookId = '';
  newNotebookOpen = false;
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
  if (subView === 'faq') return 'Sıkça Sorulan Sorular';
  if (subView === 'plus-services') return 'Ek hizmetler';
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
    if (getSharingStep() === 'list') page.insertAdjacentHTML('beforeend', managerRow(targetNotebook));
  } else if (subView === 'advanced' && targetNotebook && isOwner) {
    page.innerHTML = renderAdvancedSubViewHtml(targetNotebook);
  } else if (subView === 'preferences' && targetNotebook && isOwner) {
    page.innerHTML = renderPreferencesView(targetNotebook);
  } else if (subView === 'manage-groups' && targetNotebook && isOwner) {
    page.innerHTML = renderManageGroupsSubViewHtml(
      state.classes.groups || [],
      targetNotebook.meta?.hiddenGroupIds || [],
      targetNotebook.meta?.deletedGroupIds || []
    );
  } else if (subView === 'delete-confirm' && targetNotebook) {
    page.innerHTML = renderDeleteConfirmSubViewHtml(targetNotebook, isOwner, isTrashing);
  } else if (subView === 'faq') {
    page.innerHTML = renderFaqSubViewHtml();
  } else if (subView === 'plus-services') {
    page.innerHTML = renderPlusServicesSubViewHtml();
  } else {
    subView = 'main';
    inspectedNotebookId = '';
    const { displayName, email } = state.session;
    page.innerHTML =
      renderMainSettingsHtml(displayName, email, activeNotebookId, notebooks, newNotebookOpen) +
      renderSettingsFooterSectionHtml();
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

  if (action === 'save-manager' && subView === 'teachers') {
    if (activeNb?.fileId === ds.fileId && activeNb?.ownedByMe) await saveManager(context, activeNb, el);
    return true;
  }
  if (action === 'settings-open-help-guide' && (ds.guide === 'source-sync' || ds.guide === 'bottom-rows' || ds.guide === 'sort-mode')) { activeHelpGuide = ds.guide; await context.refresh(); return true; }
  if (action === 'settings-close-help-guide') { activeHelpGuide = null; await context.refresh(); return true; }
  if (action === 'settings-toggle-new-notebook') { newNotebookOpen = !newNotebookOpen; await context.refresh(); return true; }
  if (action === 'settings-open-new-notebook') { newNotebookOpen = true; await context.refresh(); return true; }

  if (action === 'settings-open-notebook-detail' && ds.fileId) { inspectedNotebookId = ds.fileId; subView = 'notebook-detail'; await context.refresh(); return true; }
  if (action === 'settings-back-detail') { subView = 'notebook-detail'; await context.refresh(); return true; }
  if (action === 'settings-back-main') { inspectedNotebookId = ''; subView = 'main'; await context.refresh(); return true; }
  if (action === 'settings-open-teachers') { if (!activeNb?.ownedByMe) return true; subView = 'teachers'; await openTeachersSubView(activeNb.fileId, context); return true; }
  if (action === 'settings-open-manage-groups') { if (!activeNb?.ownedByMe) return true; subView = 'manage-groups'; await context.refresh(); return true; }
  if (action === 'settings-open-faq') { subView = 'faq'; await context.refresh(); return true; }
  if (action === 'settings-open-plus-services') { subView = 'plus-services'; await context.refresh(); return true; }

  if (await changeVisibility(action, ds, context, activeNb)) return true;
  if (action === 'settings-open-preferences') {
    if (!activeNb?.ownedByMe) return true;
    initPreferencesDraft(activeNb);
    subView = 'preferences';
    await context.refresh();
    return true;
  }

  if (action === 'settings-open-advanced') {
    if (ds.fileId) inspectedNotebookId = ds.fileId;
    const nb = notebooks.find((n) => n.fileId === (ds.fileId || targetId)) || activeNb;
    if (!nb?.ownedByMe) return true;
    initPreferencesDraft(nb);
    subView = 'advanced';
    await context.refresh();
    return true;
  }

  if (await handlePreferencesAction(action, ds, context, activeNb, () => { subView = 'main'; })) return true;

  if (action === 'settings-open-delete') {
    if (ds.fileId) inspectedNotebookId = ds.fileId;
    const nb = notebooks.find((n) => n.fileId === (ds.fileId || targetId)) || activeNb;
    if (!nb) return true;
    subView = 'delete-confirm';
    await context.refresh();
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
