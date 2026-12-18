import type { ConnectedNotebook } from '../../data/index';
import { escapeHtml } from '../../shared/sanitization';
/** Renders clean confirmation screen before removing a notebook from app or trashing in Drive. */
export function renderDeleteConfirmSubViewHtml(
  notebook: ConnectedNotebook,
  isOwner: boolean,
  isBusy: boolean
): string {
  const cleanName = notebook.name.replace(/^eYoklama\s*[—-]\s*/i, '').toLocaleUpperCase('tr-TR');

  if (!isOwner) {
    return `
      <div class="stack" style="gap:16px">
        <div class="ios-preview-card">
          <strong>${escapeHtml(cleanName)}</strong>
          <span class="muted tiny">
            Bu defter cihazındaki listeden kaldırılır; sahibinin Google Drive dosyasını etkilemez.
          </span>
        </div>

        <div class="stack" style="gap:8px">
          <button type="button" class="btn danger wizard-primary-cta" data-action="settings-leave-notebook">
            Listemden Kaldır (Defterden Ayrıl)
          </button>
          <button type="button" class="btn secondary" data-action="settings-back-detail">
            Vazgeç
          </button>
        </div>
      </div>
    `;
  }

  const requiredPhrase = `${cleanName} yoklamasını sil`;
  return `
    <div class="stack" style="gap:16px">
      <div class="ios-preview-card" style="gap:8px">
        <strong>${escapeHtml(cleanName)}</strong>
        <span class="muted tiny">
          Silmeyi onaylamak için aşağıya <strong>${escapeHtml(requiredPhrase)}</strong> yazın.
        </span>
      </div>

      <div class="field">
        <label for="settingsDeleteConfirmInput" class="visually-hidden">Silme onay metni</label>
        <input
          type="text"
          id="settingsDeleteConfirmInput"
          data-required-phrase="${escapeHtml(requiredPhrase)}"
          placeholder="${escapeHtml(requiredPhrase)}"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          ${isBusy ? 'disabled' : ''}
        />
      </div>

      <div class="stack" style="gap:8px">
        <button
          type="button"
          id="settingsConfirmDeleteBtn"
          class="btn danger wizard-primary-cta ${isBusy ? 'loading' : ''}"
          data-action="settings-trash-notebook"
          disabled
        >
          ${isBusy ? 'Siliniyor…' : 'Onaylıyorum, silinsin'}
        </button>
        <button
          type="button"
          class="btn secondary"
          data-action="settings-leave-notebook"
          ${isBusy ? 'disabled' : ''}
        >
          Sadece bu uygulamadan kaldır
        </button>
        <button type="button" class="btn secondary" data-action="settings-back-main" ${isBusy ? 'disabled' : ''}>
          Vazgeç
        </button>
      </div>
    </div>
  `;
}
