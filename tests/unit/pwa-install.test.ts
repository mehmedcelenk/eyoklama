import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  handlePwaInstallClick,
  initPwaInstall,
  resetPwaInstallStateForTest
} from '../../src/features/auth/pwa-install';

describe('PWA install controller', () => {
  beforeEach(() => {
    resetPwaInstallStateForTest();
    document.body.innerHTML = `
      <div id="pwaInstallWrap">
        <button id="pwaInstallBtn" type="button" data-action="pwa-install">Ana Ekrana Ekle</button>
        <ol id="pwaIosGuide" class="hidden"><li>Step 1</li></ol>
      </div>
    `;
  });

  afterEach(() => {
    resetPwaInstallStateForTest();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('toggles the iOS 4-step guide when beforeinstallprompt is unavailable', async () => {
    initPwaInstall();
    const guide = document.getElementById('pwaIosGuide');
    expect(guide?.classList.contains('hidden')).toBe(true);

    await handlePwaInstallClick();
    expect(guide?.classList.contains('hidden')).toBe(false);

    await handlePwaInstallClick();
    expect(guide?.classList.contains('hidden')).toBe(true);
  });

  it('invokes native prompt on Android/Chromium when beforeinstallprompt fired', async () => {
    initPwaInstall();
    const promptSpy = vi.fn().mockResolvedValue(undefined);
    const ev = new Event('beforeinstallprompt') as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
    };
    ev.prompt = promptSpy;
    ev.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(ev);

    await handlePwaInstallClick();

    expect(promptSpy).toHaveBeenCalledTimes(1);
    expect(document.getElementById('pwaInstallWrap')?.classList.contains('hidden')).toBe(true);
  });
});
