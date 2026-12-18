/**
 * Plain-Language Teachers & Access Sub-View (`Hocalar ve Erişim`)
 * - Auto-loads current permissions when opened (no extra "Load" button)
 * - 2-Step Add Flow: 1. "Bu hoca ne yapabilsin?" (chevron cards) -> 2. Email input -> "Hocayı Ekle"
 * Thin Operator & Reporting Architecture
 */

import {
  type DrivePermissionItem,
  type DriveShareRole,
  type FeatureContext,
  listNotebookPermissions,
  removeNotebookPermission,
  refreshSameAccount,
  shareNotebookWithEmail
} from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

type TeacherSubStep = 'list' | 'pick-role' | 'enter-email';

interface SharingPanelState {
  notebookId: string;
  step: TeacherSubStep;
  permissions: DrivePermissionItem[];
  isLoading: boolean;
  hasLoaded: boolean;
  errorMsg: string;
  roleDraft: DriveShareRole;
}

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
    sharingState.permissions = await listNotebookPermissions(token, fileId);
    sharingState.hasLoaded = true;
  } catch (err) {
    sharingState.errorMsg = err instanceof Error ? err.message : 'Hoca listesi alınamadı.';
  } finally {
    sharingState.isLoading = false;
  }
  await context.refresh();
}

function formatRoleLabel(role: string): string {
  if (role === 'owner') return 'Sahip';
  if (role === 'writer') return 'Yoklama Alabilir';
  return 'Sadece İzleyebilir';
}

export function renderTeachersSubViewHtml(_fileId: string): string {
  if (sharingState.step === 'pick-role') {
    return `
      <div class="stack" style="gap:16px">
        <span class="tiny muted tabular-nums" style="font-weight:750">Adım 1 / 2</span>

        <h2 class="wizard-hero-question" style="margin:0">Bu hoca ne yapabilsin?</h2>

        <div class="ios-option-list" style="gap:10px">
          <button
            type="button"
            class="ios-option-card"
            data-action="settings-teacher-pick-role"
            data-role="writer"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Yoklama Alabilir</span>
              <span class="ios-option-sub">Sınıfa girip yoklama alabilir ve rapor çıkarabilir.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>

          <button
            type="button"
            class="ios-option-card"
            data-action="settings-teacher-pick-role"
            data-role="reader"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Sadece İzleyebilir</span>
              <span class="ios-option-sub">Yoklama alamaz, sadece gelen/gelmeyenleri görür ve rapor alır.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  if (sharingState.step === 'enter-email') {
    return `
      <div class="stack" style="gap:16px">
        <span class="tiny muted tabular-nums" style="font-weight:750">Adım 2 / 2</span>

        <div class="stack" style="gap:6px">
          <h2 class="wizard-hero-question" style="margin:0">Hocanın Google e-posta adresini yaz</h2>
          <div><span class="pill">${formatRoleLabel(sharingState.roleDraft)}</span></div>
        </div>

        <div class="field">
          <label for="settingsShareEmailInput" class="visually-hidden">Hocanın Google e-posta adresi</label>
          <input
            type="email"
            id="settingsShareEmailInput"
            class="wizard-hero-input"
            placeholder="hoca@okul.edu.tr…"
            autocomplete="email"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
          />
        </div>

        <button type="button" class="btn wizard-primary-cta" data-action="settings-add-permission">
          Hocayı Ekle
        </button>
      </div>
    `;
  }

  const listBodyHtml = sharingState.isLoading
    ? '<p class="muted tiny" style="margin:0">Hocalar yükleniyor…</p>'
    : sharingState.permissions.length
      ? `<div class="ios-settings-group">
          ${sharingState.permissions
            .map(
              (p) => `
            <div class="ios-settings-row">
              <div class="ios-settings-copy">
                <span class="ios-settings-title">${escapeHtml(p.emailAddress || p.displayName || 'Kullanıcı')}</span>
                <span class="ios-settings-sub">${formatRoleLabel(p.role)}</span>
              </div>
              ${
                p.role !== 'owner'
                  ? `<button
                      type="button"
                      class="btn danger small"
                      data-action="settings-remove-permission"
                      data-permission-id="${escapeHtml(p.id)}"
                    >
                      Kaldır
                    </button>`
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>`
      : '<p class="muted tiny" style="margin:0">Bu defterde henüz başka hoca yok.</p>';

  return `
    <div class="stack" style="gap:16px">
      ${
        sharingState.errorMsg
          ? `<div class="notice error row between" role="alert" style="gap:10px">
              <span>${escapeHtml(sharingState.errorMsg)}</span>
              <button type="button" class="btn small" data-action="settings-refresh-permissions">Yenile</button>
            </div>`
          : ''
      }

      ${listBodyHtml}

      <button type="button" class="btn wizard-primary-cta" data-action="settings-teacher-start-add">
        + Yeni Hoca Ekle
      </button>
    </div>
  `;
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
