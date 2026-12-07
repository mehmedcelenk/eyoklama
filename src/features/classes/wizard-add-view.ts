import { escapeHtml } from '../../shared/sanitization';
import { GOOGLE_SHEETS_ICON_SVG } from './wizard-intro-view';
import type { SetupWizardState } from './wizard-manual-view';

/** Step 11: "Tabloya bir yoklama daha eklemek ister misin?" */
export function renderStep11AddAnotherHtml(state: SetupWizardState): string {
  const nbTitle = state.notebookName.trim() || 'Yoklamalar Tablosu';
  const existingNames = [
    ...state.stagedBlocks.map((b) => b.groupName),
    ...(state.fixedGroupName.trim() ? [state.fixedGroupName.trim()] : [])
  ];
  const uniqueNames = existingNames.length > 0 ? existingNames : ['İlk Yoklaman'];
  const totalBlocks = uniqueNames.length;
  const finishLabel = state.isBusy
    ? 'Kaydediliyor…'
    : state.appendToNotebookId
      ? `Hayır, Tabloya Ekle${totalBlocks > 1 ? ` (${totalBlocks})` : ''}`
      : `Hayır, Tabloyu Oluştur${totalBlocks > 1 ? ` (${totalBlocks})` : ''}`;

  return `
    <div class="stack wizard-focus-stage">
      <div class="mini-sheet-mockup" aria-hidden="true">
        <div class="mini-sheet-topbar mini-dimmed">
          ${GOOGLE_SHEETS_ICON_SVG}
          <span>${escapeHtml(nbTitle)}</span>
        </div>
        <div class="mini-sheet-grid-hint mini-dimmed">
          <div class="mini-grid-bar" style="width:72%"></div>
          <div class="mini-grid-bar" style="width:54%"></div>
        </div>
        <div class="mini-sheet-tabs">
          <span class="mini-tab mini-dimmed">Öğrenci Özeti</span>
          ${uniqueNames.map((n) => `<span class="mini-tab mini-dimmed">${escapeHtml(n)}</span>`).join('')}
          <span class="mini-tab active glow">+ Yeni Yoklama</span>
        </div>
      </div>

      <h2 id="wizTitle" class="wizard-hero-question">Tabloya bir yoklama daha eklemek ister misin?</h2>

      <div class="stack" style="gap:10px">
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-add-another-block"
          ${state.isBusy ? 'disabled' : ''}
        >
          + Yeni Yoklama Ekle
        </button>
        <button
          type="button"
          class="btn wizard-primary-cta ${state.isBusy ? 'loading' : ''}"
          data-action="wizard-submit-create"
          ${state.isBusy ? 'disabled' : ''}
        >
          ${finishLabel}
        </button>
      </div>
    </div>
  `;
}
