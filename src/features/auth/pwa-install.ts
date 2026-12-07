/**
 * PWA "Ana Ekrana Ekle" (Add to Home Screen) Controller
 * - Android / Chromium: triggers native `beforeinstallprompt`
 * - iOS Safari (and fallback browsers): reveals concise 4-step Turkish guide
 * - Standalone PWA mode: hides install prompt cleanly
 */

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let listenersBound = false;

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const mq = typeof window.matchMedia === 'function'
    ? window.matchMedia('(display-mode: standalone)').matches
    : false;
  return Boolean(nav.standalone) || mq;
}

export function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
}

function updateInstallVisibility(): void {
  if (typeof document === 'undefined') return;
  const wrap = document.getElementById('pwaInstallWrap');
  if (!wrap) return;
  if (isStandalonePwa()) {
    wrap.classList.add('hidden');
  } else {
    wrap.classList.remove('hidden');
  }
}

export function initPwaInstall(): void {
  if (typeof window === 'undefined') return;
  updateInstallVisibility();
  if (listenersBound) return;
  listenersBound = true;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    updateInstallVisibility();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    const wrap = document.getElementById('pwaInstallWrap');
    const guide = document.getElementById('pwaIosGuide');
    wrap?.classList.add('hidden');
    guide?.classList.add('hidden');
  });
}

export async function handlePwaInstallClick(): Promise<void> {
  if (typeof document === 'undefined') return;
  const guide = document.getElementById('pwaIosGuide');

  if (deferredPrompt && !isIosDevice()) {
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === 'accepted') {
        document.getElementById('pwaInstallWrap')?.classList.add('hidden');
      }
      return;
    } catch {
      // Fall through to manual guide
    }
  }

  guide?.classList.toggle('hidden');
}

export function resetPwaInstallStateForTest(): void {
  deferredPrompt = null;
  listenersBound = false;
}
