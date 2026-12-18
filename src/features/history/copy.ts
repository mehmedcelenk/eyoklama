import { toast } from '../../shared/toast';

export const whatsappIcon = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
  <path d="M21 11.5a9.4 9.4 0 0 1-13.9 8.3L2.5 21l1.3-4.6A9.4 9.4 0 1 1 21 11.5Z"/>
  <path fill="currentColor" stroke="none" d="M8 6.8c.4-.1.9-.1 1.1.4l1 2.2c.2.5-.4 1-.9 1.6.8 1.6 1.9 2.5 3.6 3.1l1-1.2c.2-.3.5-.3.9-.1l2 1c.5.3.2 1.5-.3 2.1-.7.8-2.1 1.1-3.5.6-2.8-1-5-3-6.1-5.4C6 9.3 6.5 7.4 8 6.8Z"/>
</svg>`;

export function copyRow(button: string) {
  return `<div class="copy-row">${button}
    <a class="icon-btn copy-whatsapp" href="https://wa.me/?text=%20" target="_blank" rel="noopener noreferrer"
      title="WhatsApp’ta alıcı seçip yapıştır" aria-label="WhatsApp’ta alıcı seçip yapıştır" hidden>${whatsappIcon}</a>
  </div>`;
}

let lastCopy = 0;

export async function copyText(button: HTMLElement, text: string) {
  const attempt = ++lastCopy;
  document.querySelectorAll<HTMLElement>('.copy-whatsapp').forEach(link => link.hidden = true);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    toast('Kopyalanamadı. Tarayıcının pano iznini kontrol edin.', 'err');
    return;
  }
  if (attempt !== lastCopy || !button.isConnected) return;
  const link = button.closest('.copy-row')?.querySelector<HTMLElement>('.copy-whatsapp');
  if (link) link.hidden = false;
  toast('Kopyalandı. WhatsApp’ta alıcı seçip yapıştırın.', 'ok');
}
