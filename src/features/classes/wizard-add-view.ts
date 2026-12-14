import { escapeHtml } from '../../shared/sanitization';
import { GOOGLE_SHEETS_ICON_SVG } from './wizard-intro-view';
import type { SetupWizardState } from './wizard-manual-view';

/** Step 11: "Tabloya bir yoklama daha eklemek ister misin?" (Evet / Hayır + Final Confirmation) */
export function renderStep11AddAnotherHtml(state: SetupWizardState): string {
  const nbTitle = (state.notebookName.trim() || 'Yoklamalar Tablosu').toLocaleUpperCase('tr-TR');
  const addedNames = [
    ...state.stagedBlocks.map((b) => b.groupName),
    ...(state.fixedGroupName.trim() ? [state.fixedGroupName.trim()] : [])
  ];
  const allTabs = [
    ...(state.existingGroupNames || []),
    ...addedNames
  ];
  const previewTabs = allTabs.slice(-4);
  const uniqueNames = previewTabs.length > 0 ? previewTabs : ['İlk Yoklaman'];

  const mockupHtml = `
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
        ${state.confirmFinish ? '' : '<span class="mini-tab active glow">+ Yeni</span>'}
      </div>
    </div>
  `;

  if (state.confirmFinish) {
    const appendTargetLabel =
      addedNames.length === 1
        ? `"${addedNames[0]}" yoklamasını`
        : addedNames.length > 1
          ? `${addedNames.map((n) => `"${n}"`).join(', ')} yoklamalarını`
          : 'Yeni yoklamayı';
    const confirmQuestion = state.appendToNotebookId
      ? `${appendTargetLabel} ${nbTitle} tablosuna ekleyeyim mi?`
      : `${nbTitle} tablosunu oluşturayım mı?`;
    return `
      <div class="stack wizard-focus-stage">
        ${mockupHtml}
        <h2 id="wizTitle" class="wizard-hero-question">${escapeHtml(confirmQuestion)}</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <button type="button" class="btn secondary" data-action="wizard-confirm-finish-cancel" ${state.isBusy ? 'disabled' : ''}>
            Vazgeç
          </button>
          <button type="button" class="btn ${state.isBusy ? 'loading' : ''}" data-action="wizard-submit-create" ${state.isBusy ? 'disabled' : ''}>
            ${state.isBusy ? 'Kaydediliyor…' : '✓ Onayla'}
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage">
      ${mockupHtml}
      <h2 id="wizTitle" class="wizard-hero-question">Tabloya bir yoklama daha eklemek ister misin?</h2>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button type="button" class="btn secondary" data-action="wizard-add-another-block" ${state.isBusy ? 'disabled' : ''}>
          Evet
        </button>
        <button type="button" class="btn" data-action="wizard-confirm-finish-ask" ${state.isBusy ? 'disabled' : ''}>
          Hayır
        </button>
      </div>
    </div>
  `;
}
