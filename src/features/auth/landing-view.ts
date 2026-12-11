/**
 * Single-Screen Landing Interactions: Lead-Capture Quote Dialog & Preview Mode
 */

const QUOTE_ENDPOINT = 'https://formsubmit.co/ajax/mehmedcelenk@gmail.com';

let landingInitialized = false;

function bindQuoteForm(): void {
  const form = document.getElementById('quoteForm') as HTMLFormElement | null;
  if (!form) return;

  form.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();
    const nameInput = document.getElementById('quoteNameInput') as HTMLInputElement | null;
    const phoneInput = document.getElementById('quotePhoneInput') as HTMLInputElement | null;
    const submitBtn = document.getElementById('quoteSubmitBtn') as HTMLButtonElement | null;
    const statusEl = document.getElementById('quoteStatus');

    const name = (nameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    if (!name || !phone || !submitBtn || submitBtn.disabled) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Gönderiliyor…';
    if (statusEl) {
      statusEl.className = 'notice hidden';
      statusEl.textContent = '';
    }

    try {
      const res = await fetch(QUOTE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          _subject: 'eYoklama — Yeni Kurumsal Arama Talebi',
          _captcha: 'false'
        })
      });
      if (!res.ok) throw new Error('Gönderilemedi.');
      form.reset();
      if (statusEl) {
        statusEl.className = 'notice ok';
        statusEl.textContent = 'Numaranız alındı, en kısa sürede sizi arayacağız.';
      }
    } catch {
      if (statusEl) {
        statusEl.className = 'notice error';
        statusEl.textContent = 'Gönderilemedi. İnternetinizi kontrol edip tekrar deneyin.';
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Beni Arayın';
    }
  });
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
  if (typeof document === 'undefined' || landingInitialized) return;
  landingInitialized = true;
  bindQuoteForm();
  bindDialogLightDismissFallback();
}

export function openQuoteDialog(): void {
  if (typeof document === 'undefined') return;
  initLandingView();
  const statusEl = document.getElementById('quoteStatus');
  if (statusEl) {
    statusEl.className = 'notice hidden';
    statusEl.textContent = '';
  }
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
