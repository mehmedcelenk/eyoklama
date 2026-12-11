/**
 * Single-Screen Landing Interactions: Quote Dialog & Preview Mode
 */

export const QUOTE_WHATSAPP_NUMBER = '905000000000';
export const QUOTE_EMAIL = 'iletisim@eyoklama.com';

const QUOTE_MESSAGE = 'Merhaba, kurumumuz için eYoklama kurulumu hakkında bilgi ve teklif almak istiyorum.';

let landingInitialized = false;

function bindQuoteChannels(): void {
  const wpLink = document.getElementById('quoteWhatsappLink') as HTMLAnchorElement | null;
  if (wpLink) {
    wpLink.href = `https://wa.me/${QUOTE_WHATSAPP_NUMBER}?text=${encodeURIComponent(QUOTE_MESSAGE)}`;
  }
  const mailLink = document.getElementById('quoteEmailLink') as HTMLAnchorElement | null;
  if (mailLink) {
    const subject = encodeURIComponent('eYoklama Kurumsal Kurulum Teklifi');
    const body = encodeURIComponent(QUOTE_MESSAGE);
    mailLink.href = `mailto:${QUOTE_EMAIL}?subject=${subject}&body=${body}`;
  }
}

function bindDialogLightDismissFallback(): void {
  if (typeof HTMLDialogElement === 'undefined') return;
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const dialog = document.getElementById('quoteDialog') as HTMLDialogElement | null;
  if (!dialog) return;

  const isOutside = (e: PointerEvent): boolean => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e)) dialog.close();
  });
}

export function initLandingView(): void {
  if (typeof document === 'undefined') return;
  bindQuoteChannels();
  if (!landingInitialized) {
    landingInitialized = true;
    bindDialogLightDismissFallback();
  }
}

export function openQuoteDialog(): void {
  if (typeof document === 'undefined') return;
  bindQuoteChannels();
  const dialog = document.getElementById('quoteDialog') as HTMLDialogElement | null;
  if (!dialog || dialog.open) return;
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  }
}

export function isLandingPreviewMode(): boolean {
  if (typeof document === 'undefined') return false;
  return document.getElementById('loginView')?.dataset.preview === 'true';
}

export function openLandingPreview(): void {
  if (typeof document === 'undefined') return;
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');
  if (!loginView || !appView) return;
  loginView.dataset.preview = 'true';
  appView.classList.add('hidden');
  loginView.classList.remove('hidden');
  document.getElementById('landingBackToAppBtn')?.classList.remove('hidden');
  initLandingView();
}

export function closeLandingPreview(): void {
  if (typeof document === 'undefined') return;
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');
  if (!loginView || !appView) return;
  delete loginView.dataset.preview;
  loginView.classList.add('hidden');
  appView.classList.remove('hidden');
  document.getElementById('landingBackToAppBtn')?.classList.add('hidden');
}
