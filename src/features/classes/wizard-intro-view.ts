import { escapeHtml } from '../../shared/sanitization';
import type { SetupWizardState } from './wizard-manual-view';

export const GOOGLE_SHEETS_ICON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="flex:0 0 18px"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" fill="#0F9D58"/><path d="M14 2v6h6l-6-6z" fill="#87CEAC"/><path d="M7.5 11.5h9v1.4h-9zm0 2.6h9v1.4h-9zm0 2.6h9v1.4h-9zM10.8 11.5h1.4v6.6h-1.4z" fill="#fff"/></svg>`;

export function renderWizardTopBar(state: SetupWizardState): string {
  const isFirstStep = (state.step === 1 && state.step1Phase === 'intro') ||
    (Boolean(state.appendToNotebookId) && state.step === 2);
  const isReady = state.path === 'pathA' ? state.step >= 15 : state.path === 'pathB' && state.step >= 6;
  return `<div class="row between">
    ${isFirstStep || isReady ? '<span></span>' : `<button type="button" class="btn secondary small" data-action="wizard-prev-step" ${state.isBusy ? 'disabled' : ''}>← Geri</button>`}
    <span class="tiny muted">${state.path === 'pathA' && state.step >= 15 ? 'Tamamlandı ✓' : 'Kurulum'}</span>
  </div>`;
}

/** Step 1: 2-Phase Interactive Mini Sheet Intro -> Glowing Notebook Title Input */
export function renderStep1NameHtml(state: SetupWizardState): string {
  const previewTitle = state.notebookName.trim() || 'Yoklamalar Tablosu';
  const isNamePhase = state.step1Phase === 'name';
  const dimTabsClass = isNamePhase ? 'mini-dimmed' : '';
  const mockupHtml = `
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${isNamePhase ? 'glow' : ''}">
        ${GOOGLE_SHEETS_ICON_SVG}
        <span id="wizMiniSheetTopTitle">${escapeHtml(previewTitle)}</span>
      </div>
      <div class="mini-sheet-grid-hint ${isNamePhase ? 'mini-dimmed' : ''}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        
        <span class="mini-tab ${dimTabsClass}">Matematik</span>
        <span class="mini-tab ${dimTabsClass}">Türkçe</span>
        <span class="mini-tab ${dimTabsClass}">Edebiyat</span>
      </div>
    </div>
  `;

  if (!isNamePhase) {
    return `
      <div class="stack wizard-focus-stage">
        ${mockupHtml}
        <p id="wizTitle" style="margin:0;line-height:1.5;font-size:0.95rem">
          eYoklama, Google E-Tablolar ile çalışır. Bir tablonun içinde farklı sayfalar bulunur. Yoklamalarını tek tabloda, ayrı sayfalarda toplarız. Şimdi Google Drive’ında bir tablo oluşturup yoklamalarını ekleyeceğiz.
        </p>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step1-ack" data-read-delay="1800" disabled>
          Anladım, Devam Et
        </button>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage">
      ${mockupHtml}
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Yoklamalar tablosuna ne ad verelim?</h2>
        <p class="muted tiny" style="margin:0">Kurum veya dönem adı yazabilirsin.</p>
      </div>
      <div class="field">
        <label for="wizNotebookName" class="visually-hidden">Yoklamalar Tablosu Adı</label>
        <input type="text" id="wizNotebookName" name="wizNotebookName" class="wizard-hero-input" autocomplete="off" value="${escapeHtml(state.notebookName)}" placeholder="Örn: İBKK 2026 Bahar…" enterkeyhint="next" required />
      </div>
      <button type="button" class="btn wizard-primary-cta ${state.isBusy ? 'loading' : ''}" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `;
}

/** Step 3: Source & Method Pick ("Öğrencileri nereden alalım?") */
