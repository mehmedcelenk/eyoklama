import { saveNotebooks, type ConnectedNotebook, type FeatureContext } from '../../data/index';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { managerNumber, plusPilot } from '../../shared/plus';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

export function managerRow(book: ConnectedNotebook) {
  if (!plusPilot || !book.ownedByMe) return '';
  const number = managerNumber(book.meta?.managerPhone || '');
  return `<details class="ios-settings-group manager-phone">
    <summary class="ios-settings-row">
      <span class="ios-settings-title">Yoklama idarecisi</span>
      <span class="muted">${number ? '•••• ' + number.slice(-4) : 'Numara ekle'} ›</span>
    </summary>
    <div class="stack">
      <label for="managerPhone">WhatsApp numarası</label>
      <input id="managerPhone" class="clean-search-input" type="tel" autocomplete="off"
        placeholder="05xx xxx xx xx" value="${number ? '0' + number.slice(2) : ''}">
      <span class="muted tiny">Paylaş düğmesi bu numaraya yoklama özeti hazırlar. Deftere erişenler numarayı görebilir. Kaldırmak için boş bırakıp kaydet.</span>
      <button type="button" class="btn wizard-primary-cta" data-action="save-manager"
        data-file-id="${escapeHtml(book.fileId)}">Kaydet</button>
    </div>
  </details>`;
}

export async function saveManager(context: FeatureContext, book: ConnectedNotebook, button: HTMLElement) {
  const input = document.querySelector<HTMLInputElement>('#managerPhone');
  if (!plusPilot || !book.ownedByMe || !input || input.disabled) return;
  const phone = managerNumber(input.value);
  if (input.value.trim() && !phone) {
    toast('Geçerli bir cep telefonu numarası girin.', 'err');
    input.focus();
    return;
  }
  const { session, classes } = context.getState();
  const meta = {
    notebookName: book.name, version: 4, createdAt: new Date().toISOString(),
    sortMode: 'kaynak_sira' as const, courseTags: [],
    ...book.meta, managerPhone: phone || undefined
  };
  input.disabled = true;
  button.setAttribute('disabled', '');
  try {
    await writeNotebookMetadata(session.accessToken, book.fileId, meta);
    if (context.getState().classes.notebooks !== classes.notebooks) return;
    const notebooks = (classes.notebooks || []).map(item => item.fileId === book.fileId ? { ...item, meta } : item);
    saveNotebooks(notebooks);
    context.setState({ classes: { notebooks } });
    await context.refresh();
    toast(phone ? 'İdareci numarası kaydedildi.' : 'İdareci numarası kaldırıldı.');
  } catch {
    toast('Numara kaydedilemedi. Tekrar deneyin.', 'err');
  } finally {
    input.disabled = false;
    button.removeAttribute('disabled');
  }
}
