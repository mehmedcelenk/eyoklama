import type { DrivePermissionItem, DriveShareRole } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';

export type TeacherSubStep = 'list' | 'pick-role' | 'enter-email';

export interface SharingPanelState {
  notebookId: string;
  step: TeacherSubStep;
  permissions: DrivePermissionItem[];
  isLoading: boolean;
  hasLoaded: boolean;
  errorMsg: string;
  roleDraft: DriveShareRole;
}

function formatRoleLabel(role: string): string {
  if (role === 'owner') return 'Sahip';
  if (role === 'writer') return 'Yoklama Alabilir';
  return 'Sadece İzleyebilir';
}

export function renderTeachersHtml(sharingState: SharingPanelState): string {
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
