/**
 * Landing Screen Interactions: Floating CTA, Interactive 2-Row Demo & Quote Dialog
 * Keeps auth-view.ts focused on Google sign-in and well under the 350-line limit.
 */

export const QUOTE_WHATSAPP_NUMBER = '905000000000';
export const QUOTE_EMAIL = 'iletisim@eyoklama.com';

const QUOTE_MESSAGE = 'Merhaba, kurumumuz için eYoklama kurulumu hakkında bilgi ve teklif almak istiyorum.';

type DemoStatus = 'present' | 'absent' | 'excused';

const DEMO_NEXT: Record<DemoStatus, DemoStatus> = {
  absent: 'present',
  present: 'excused',
  excused: 'absent'
};

const DEMO_LABEL: Record<DemoStatus, string> = {
  present: 'Var (+)',
  absent: 'Yok (-)',
  excused: 'İzinli (i)'
};

let landingInitialized = false;
let heroObserver: IntersectionObserver | null = null;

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

function bindFloatingBarObserver(): void {
  const hero = document.getElementById('landingHeroCta');
  const floatBar = document.getElementById('landingFloatBar');
  if (!hero || !floatBar) return;

  floatBar.classList.remove('is-visible');
  if (typeof IntersectionObserver === 'undefined') return;

  heroObserver?.disconnect();
  heroObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      floatBar.classList.toggle('is-visible', !entry.isIntersecting);
    },
    { threshold: 0.05 }
  );
  heroObserver.observe(hero);
}

export function initLandingView(): void {
  if (typeof document === 'undefined') return;
  bindQuoteChannels();
  bindFloatingBarObserver();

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

export function handleLandingDemoTap(el: HTMLElement): void {
  const current = (el.dataset.status as DemoStatus) || 'absent';
  const next = DEMO_NEXT[current] || 'present';
  el.dataset.status = next;
  const pill = el.querySelector('.landing-demo-pill');
  if (pill) pill.textContent = DEMO_LABEL[next];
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
  const floatEnterBtn = document.querySelector('#landingFloatBar [data-action="landing-enter"]');
  if (floatEnterBtn) floatEnterBtn.textContent = 'Uygulamaya Dön';
  initLandingView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function closeLandingPreview(): void {
  if (typeof document === 'undefined') return;
  const loginView = document.getElementById('loginView');
  const appView = document.getElementById('appView');
  if (!loginView || !appView) return;
  delete loginView.dataset.preview;
  loginView.classList.add('hidden');
  appView.classList.remove('hidden');
  const floatEnterBtn = document.querySelector('#landingFloatBar [data-action="landing-enter"]');
  if (floatEnterBtn) floatEnterBtn.textContent = 'Giriş Yap';
}
