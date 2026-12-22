/**
 * Plain-Language Teachers & Access Sub-View (`Hocalar ve Erişim`)
 * - Auto-loads current permissions when opened (no extra "Load" button)
 * - 2-Step Add Flow: 1. "Bu hoca ne yapabilsin?" (chevron cards) -> 2. Email input -> "Hocayı Ekle"
 * Thin Operator & Reporting Architecture
 */

import {
  type FeatureContext,
  listNotebookPermissions,
  removeNotebookPermission,
  refreshSameAccount,
  shareNotebookWithEmail
} from '../../data/index';
import { toast } from '../../shared/toast';
import {
  renderTeachersHtml,
  type SharingPanelState,
  type TeacherSubStep
} from './sharing-html';

function createInitialState(): SharingPanelState {
  return {
    notebookId: '',
    step: 'list',
    permissions: [],
    isLoading: false,
    hasLoaded: false,
    errorMsg: '',
    roleDraft: 'writer'
  };
}

let sharingState: SharingPanelState = createInitialState();

export function resetSharingViewState(): void {
  sharingState = createInitialState();
}

export function getSharingStep(): TeacherSubStep {
  return sharingState.step;
}

export function stepBackSharingView(): boolean {
  if (sharingState.step === 'enter-email') {
    sharingState.step = 'pick-role';
    return true;
  }
  if (sharingState.step === 'pick-role') {
    sharingState.step = 'list';
    return true;
  }
  return false;
}

export async function openTeachersSubView(
  fileId: string,
  context: FeatureContext
): Promise<void> {
  sharingState = { ...createInitialState(), notebookId: fileId };
  const token = context.getState().session.accessToken;
  if (!token || !fileId) {
    await context.refresh();
    return;
  }

  sharingState.isLoading = true;
  await context.refresh();

  try {
    const permissions = await listNotebookPermissions(token, fileId);
    if (context.getState().session.accessToken !== token) return;
    sharingState.permissions = permissions;
    sharingState.hasLoaded = true;
  } catch (err) {
    if (context.getState().session.accessToken !== token) return;
    sharingState.errorMsg = err instanceof Error ? err.message : 'Hoca listesi alınamadı.';
  } finally {
    if (context.getState().session.accessToken === token) {
      sharingState.isLoading = false;
    }
  }
  if (context.getState().session.accessToken !== token) return;
  await context.refresh();
}

export function renderTeachersSubViewHtml(_fileId: string): string {
  return renderTeachersHtml(sharingState);
}

export async function handleSharingAction(
  action: string,
  ds: DOMStringMap,
  _el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  const state = context.getState();
  const token = state.session.accessToken;
  const activeId = sharingState.notebookId || state.classes.activeNotebookId || '';

  if (action === 'settings-refresh-permissions') {
    try {
      const account = context.getState().session;
      const freshToken = await refreshSameAccount(account.email);
      if (context.getState().session.email !== account.email) throw new Error('Hesap değişti.');
      context.setState({ session: { accessToken: freshToken, isAuthenticated: true } });
      await openTeachersSubView(activeId, context);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Oturum yenilenemedi.', 'err');
    }
    return true;
  }

  if (action === 'settings-teacher-start-add') {
    sharingState.step = 'pick-role';
    await context.refresh();
    return true;
  }

  if (action === 'settings-teacher-pick-role' && (ds.role === 'writer' || ds.role === 'reader')) {
    sharingState.roleDraft = ds.role;
    sharingState.step = 'enter-email';
    await context.refresh();
    return true;
  }

  if (action === 'settings-teacher-back') {
    sharingState.step = sharingState.step === 'enter-email' ? 'pick-role' : 'list';
    await context.refresh();
    return true;
  }

  if (action === 'settings-add-permission') {
    const input = document.getElementById('settingsShareEmailInput') as HTMLInputElement | null;
    const email = input?.value.trim() || '';
    if (!email || !email.includes('@')) {
      toast('Geçerli bir e-posta adresi girin.');
      return true;
    }
    try {
      const added = await shareNotebookWithEmail(token, activeId, email, sharingState.roleDraft);
      sharingState.permissions = [...sharingState.permissions.filter((p) => p.id !== added.id), added];
      sharingState.hasLoaded = true;
      sharingState.step = 'list';
      toast(`${added.emailAddress} eklendi.`);
      await context.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Hoca eklenemedi.');
    }
    return true;
  }

  if (action === 'settings-remove-permission' && ds.permissionId) {
    try {
      await removeNotebookPermission(token, activeId, ds.permissionId);
      sharingState.permissions = sharingState.permissions.filter((p) => p.id !== ds.permissionId);
      toast('Erişim kaldırıldı.');
      await context.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erişim kaldırılamadı.');
    }
    return true;
  }

  return false;
}
