import { getGoogleSession, recordSaveTimestamp, type FeatureContext } from '../../data/index';
import { accountEmail, cancelLastAttendance, findLastAttendance } from '../../data/google/last-attendance';
import { toast } from '../../shared/toast';

function confirmCancellation(group: string, header: string, email: string) {
  const dialog = document.createElement('dialog');
  dialog.className = 'quote-dialog';
  dialog.setAttribute('aria-labelledby', 'cancelLastTitle');
  dialog.innerHTML = `<form method="dialog" class="stack">
    <h2 id="cancelLastTitle" class="quote-dialog-title">Son yoklaman iptal edilsin mi?</h2>
    <div class="ios-preview-card"><strong></strong><span class="muted tiny"></span></div>
    <p class="quote-dialog-copy">Bu dersin yoklama işaretleri temizlenecek ve ders raporlardan çıkarılacak.</p>
    <button class="btn secondary" value="back" autofocus>Vazgeç</button>
    <button class="btn danger wizard-primary-cta" value="cancel">Yoklamayı iptal et</button>
  </form>`;
  dialog.querySelector('strong')!.textContent = group + ' · ' + header;
  dialog.querySelector('span')!.textContent = email;
  document.body.append(dialog);
  return new Promise<boolean>(resolve => {
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(dialog.returnValue === 'cancel');
    }, {once: true});
    dialog.showModal();
  });
}

export async function cancelMyLast(context: FeatureContext, button: HTMLElement) {
  const { classes, session } = context.getState();
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  if (!session.isAuthenticated || !book?.canEdit || classes.isLoading || classes.loadError) {
    toast('Önce yoklama alabildiğin bir defter aç.', 'err');
    return false;
  }
  const token = session.accessToken;
  const email = accountEmail(session.email);
  if (!token || !email || button.hasAttribute('disabled')) return false;
  function stillHere() {
    const state = context.getState();
    return state.session.accessToken === token && state.session.isAuthenticated &&
      state.classes.activeNotebookId === book?.fileId && accountEmail(state.session.email) === email &&
      state.classes.notebooks?.some(item => item.fileId === book?.fileId && item.canEdit);
  }

  button.setAttribute('disabled', '');
  try {
    const profile = await getGoogleSession(token);
    if (accountEmail(profile.email) !== email) throw new Error('Google hesabı değişti. Yeniden giriş yap.');
    const target = await findLastAttendance(token, book.fileId, email);
    if (!stillHere() || !button.isConnected) return false;
    if (!target) {
      toast('Bu defterde hesabına ait iptal edilebilir son yoklama bulunamadı.');
      return false;
    }
    const group = classes.groups?.find(item => item.sheetId === target.sheetId);
    if (!group) throw new Error('Sınıf bulunamadı. Defteri yenile.');
    const confirmed = await confirmCancellation(group.name, target.header, email);
    if (!confirmed || !stillHere()) return false;
    await cancelLastAttendance(token, target);
    if (!stillHere()) return false;
    recordSaveTimestamp(book.fileId + '::' + group.yoklamaId, 0);
    toast('Yoklaman iptal edildi.', 'ok');
    return true;
  } catch (error) {
    toast(error instanceof Error ? error.message : 'İptal doğrulanamadı.', 'err');
    return false;
  } finally {
    button.removeAttribute('disabled');
  }
}
