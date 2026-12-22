import { postTestRequest } from './plus-test';

const messages = new Map([
  ['queued', 'Örnek bildirim kuyruğa alındı.'],
  ['duplicate', 'Bu bildirim daha önce işlendi.'],
  ['submitted', 'Meta gönderim isteğini kabul etti.'],
  ['sent', 'Mesaj gönderildi.'],
  ['delivered', 'Mesaj teslim edildi.'],
  ['read', 'Mesaj okundu.'],
  ['failed', 'Mesaj teslim edilemedi.'],
  ['unconfirmed', 'Gönderim doğrulanamadı.']
]);

export function renderTestNotice(): string {
  return `
    <details class="card stack">
      <summary>Bildirim denemesi</summary>
      <p class="muted">Örnek yoklama kaydı ve test alıcısı kullanılır.</p>
      <div class="row">
        <button type="button" class="btn secondary small" data-action="plus-test-send">Test bildirimi oluştur</button>
        <button type="button" class="btn secondary small" data-action="plus-test-status">Durumu kontrol et</button>
      </div>
      <p class="muted" id="plus-test-notice-status" role="status"></p>
    </details>
  `;
}

export async function handleTestNotice(send: boolean, button: HTMLElement): Promise<void> {
  const output = document.getElementById('plus-test-notice-status');
  if (!output || button.hasAttribute('disabled')) return;
  button.setAttribute('disabled', '');
  output.textContent = 'Kontrol ediliyor…';
  try {
    const response = await postTestRequest(send ? 'notice' : 'notice-status', {
      attendance: 'ders-1', audience: 'manager'
    });
    output.textContent = await noticeMessage(response);
  } catch {
    output.textContent = 'Test sunucusuna ulaşılamadı.';
  } finally {
    button.removeAttribute('disabled');
  }
}

async function noticeMessage(response: Response): Promise<string> {
  if (response.status === 403) return 'Bu defterin Plus üyeliği kapalı.';
  if (response.status === 404) return 'Henüz örnek bildirim yok.';
  const body: { status?: string; error?: string } = await response.json();
  if (body.error === 'notice-unconfirmed') return 'Gönderim doğrulanamadı.';
  return messages.get(body.status || '') || 'Bildirim durumu alınamadı.';
}
