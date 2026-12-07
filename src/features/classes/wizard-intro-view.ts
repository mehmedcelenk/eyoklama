import { escapeHtml } from '../../shared/sanitization';
import type { SetupWizardState } from './wizard-manual-view';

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
        <span>📊</span>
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
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step1-ack">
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
