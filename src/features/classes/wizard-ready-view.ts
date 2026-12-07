/**
 * Setup Wizard Entry Cards & Plain-Language Ready Screen ("Tablon hazır!")
 * Zero Google Drive jargon (`Paylaş / Düzenleyen / Görüntüleyici` replaced with `Hocayı Ekle / Yoklama Alabilir / Sadece İzleyebilir`).
 * Thin Operator & Reporting Architecture
 */

import { escapeHtml } from '../../shared/sanitization';
import type { SetupWizardState } from './wizard-manual-view';

/** Ready Screen ("Tablon hazır!") — 5-Phase Step-by-Step Teacher Add Flow */
export function renderStep5ReadyHtml(state: SetupWizardState): string {
  const sharesHtml = state.shares.length
    ? `<div class="stack" style="gap:6px">
        ${state.shares
          .map(
            (s) => `
          <div class="row between share-chip-row">
            <span><strong>${escapeHtml(s.email)}</strong> · ${s.role === 'writer' ? 'Yoklama Alabilir' : 'Sadece İzleyebilir & Çıktı Alabilir'}</span>
          </div>
        `
          )
          .join('')}
      </div>`
    : '';

  if (state.readyPhase === 'email') {
    return `
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">Hocanın Google e-posta adresini yaz</h2>
        <div class="field">
          <label for="wizReadyShareEmail" class="visually-hidden">Hoca Google e-posta adresi</label>
          <input
            type="email"
            id="wizReadyShareEmail"
            class="wizard-hero-input"
            value="${escapeHtml(state.shareEmailDraft)}"
            placeholder="hoca@gmail.com…"
            autocomplete="email"
            autocorrect="off"
            autocapitalize="none"
            spellcheck="false"
            enterkeyhint="next"
          />
        </div>
        <div class="stack" style="gap:10px">
          <button type="button" class="btn wizard-primary-cta" data-action="wizard-ready-submit-email">
            Devam Et
          </button>
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back">
            ← Geri
          </button>
        </div>
      </div>
    `;
  }

  if (state.readyPhase === 'role') {
    return `
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">${escapeHtml(state.shareEmailDraft)} bu tabloda ne yapabilsin?</h2>
        <div class="ios-option-list" style="gap:10px">
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-ready-pick-role"
            data-role="writer"
          >
            <div class="ios-option-copy">
              <strong class="ios-option-title">Yoklama Alabilir</strong>
              <span class="ios-option-sub">Sınıfa girip yoklama alabilir ve PDF/Excel çıktı alabilir.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-ready-pick-role"
            data-role="reader"
          >
            <div class="ios-option-copy">
              <strong class="ios-option-title">Sadece İzleyebilir &amp; Çıktı Alabilir</strong>
              <span class="ios-option-sub">Yoklama alma yetkisi yoktur; sadece gelen/gelmeyenleri görür ve PDF/rapor çıkarır.</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back">
          ← Geri
        </button>
      </div>
    `;
  }

  if (state.readyPhase === 'confirm') {
    const roleLabel = state.shareRoleDraft === 'reader' ? 'Sadece İzleyebilir & Çıktı Alabilir' : 'Yoklama Alabilir';
    return `
      <div class="stack wizard-focus-stage">
        <h2 id="wizTitle" class="wizard-hero-question">Hoca eklemeyi onayla</h2>
        <div class="ios-preview-card" style="gap:6px">
          <strong>${escapeHtml(state.shareEmailDraft)}</strong>
          <span class="muted tiny">${roleLabel}</span>
        </div>
        <div class="stack" style="gap:10px">
          <button
            type="button"
            class="btn wizard-primary-cta ${state.isBusy ? 'loading' : ''}"
            data-action="wizard-ready-confirm-add"
            ${state.isBusy ? 'disabled' : ''}
          >
            ${state.isBusy ? 'Ekleniyor…' : 'Hocayı Ekle ✓'}
          </button>
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-back" ${state.isBusy ? 'disabled' : ''}>
            ← Geri
          </button>
        </div>
      </div>
    `;
  }

  if (state.readyPhase === 'another') {
    return `
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <span class="onboarding-eyebrow" style="color:var(--green)">✓ Hoca eklendi!</span>
          <h2 id="wizTitle" class="wizard-hero-question">Başka bir hoca daha eklemek ister misin?</h2>
        </div>
        ${sharesHtml}
        <div class="stack" style="gap:10px">
          <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-ready-start-add">
            + Başka Hoca Ekle
          </button>
          <button type="button" class="btn wizard-primary-cta" data-action="wizard-finish-start">
            Tamam, Yoklamaya Başla
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <span class="onboarding-eyebrow" style="color:var(--green)">✓ Hazır!</span>
        <h2 id="wizTitle" class="wizard-hero-question">Tablon hazır!</h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Yoklama alabilecek hocaların e-posta adreslerini şimdi mi ekleyeceksin? (İstersen sonra Ayarlar'dan da ekleyebilirsin.)
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-ready-start-add">
          Şimdi Hoca Ekle
        </button>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-finish-start">
          Sonra Eklerim, Yoklamaya Başla
        </button>
      </div>
    </div>
  `;
}

export function renderOnboardingEntryCardsHtml(): string {
  return `
    <div class="grid onboarding-grid">
      <article class="card onboarding-card stack" style="justify-content:space-between">
        <div class="stack" style="gap:6px">
          <h3 style="margin:0;font-size:1.15rem">+ Yeni Yoklama Oluştur</h3>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Sıfırdan yeni bir yoklamalar tablosu oluşturmak veya mevcut öğrenci listenizi yüklemek istiyorsanız buraya tıklayın.
          </p>
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="open-create-wizard">
          + Yeni Yoklama Oluştur
        </button>
      </article>

      <article class="card onboarding-card stack" style="justify-content:space-between">
        <div class="stack" style="gap:6px">
          <h3 style="margin:0;font-size:1.15rem">Bir Tabloya Hoca Olarak Katıl</h3>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Başka bir hocanın sizinle paylaştığı yoklamalar tablosuna katılıp yoklama almak istiyorsanız buraya tıklayın.
          </p>
        </div>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="connect-shared-notebook">
          Bir Tabloya Hoca Olarak Katıl
        </button>
      </article>
    </div>
  `;
}
