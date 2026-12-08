/**
 * Lightweight, Zero-Dependency Progressive Web API Helpers (Tier 0: shared)
 * - Haptic feedback (`navigator.vibrate`)
 * - Screen Wake Lock (`navigator.wakeLock`)
 * - Web Share API with Clipboard fallback (`navigator.share`)
 * - PWA App Badging (`navigator.setAppBadge`)
 * - View Transitions API (`document.startViewTransition`) with accessibility focus routing
 */

export type HapticPattern = 'tap' | 'double' | 'success';

export function triggerHaptic(pattern: HapticPattern = 'tap'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (pattern === 'double') navigator.vibrate([12, 28, 12]);
    else if (pattern === 'success') navigator.vibrate([14, 34, 18]);
    else navigator.vibrate(10);
  } catch {
    // Ignore restricted/unsupported vibration calls
  }
}

interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
}

let activeWakeLock: WakeLockSentinelLike | null = null;
let wakeLockWanted = false;
let wakeVisibilityBound = false;

async function requestWakeLockInternal(): Promise<void> {
  if (typeof navigator === 'undefined') return;
  const wl = (navigator as Navigator & {
    wakeLock?: { request(type: 'screen'): Promise<WakeLockSentinelLike> };
  }).wakeLock;
  if (!wl || typeof wl.request !== 'function') return;
  try {
    activeWakeLock = await wl.request('screen');
  } catch {
    activeWakeLock = null;
  }
}

export function acquireWakeLock(): void {
  wakeLockWanted = true;
  if (typeof document !== 'undefined' && !wakeVisibilityBound) {
    wakeVisibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && wakeLockWanted && (!activeWakeLock || activeWakeLock.released)) {
        void requestWakeLockInternal();
      }
    });
  }
  void requestWakeLockInternal();
}

export function releaseWakeLock(): void {
  wakeLockWanted = false;
  if (activeWakeLock && !activeWakeLock.released) {
    void activeWakeLock.release().catch(() => {});
  }
  activeWakeLock = null;
}

export async function shareOrCopyText(params: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied' | 'cancelled'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: params.title, text: params.text });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(params.text);
  }
  return 'copied';
}

export async function shareFileOrDownload(params: {
  blob: Blob;
  fileName: string;
  title: string;
}): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File !== 'undefined') {
    const file = new File([params.blob], params.fileName, { type: params.blob.type || 'application/pdf' });
    const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };
    if (!nav.canShare || nav.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: params.title });
        return 'shared';
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
      }
    }
  }
  if (typeof document !== 'undefined' && typeof URL !== 'undefined') {
    const url = URL.createObjectURL(params.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = params.fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  return 'downloaded';
}

export function updateOfflineAppBadge(pendingCount: number): void {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as Navigator & {
    setAppBadge?: (count?: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  try {
    if (pendingCount > 0 && typeof nav.setAppBadge === 'function') {
      void nav.setAppBadge(pendingCount).catch(() => {});
    } else if (pendingCount <= 0 && typeof nav.clearAppBadge === 'function') {
      void nav.clearAppBadge().catch(() => {});
    }
  } catch {
    // Ignore unsupported badge environments
  }
}

export function runViewTransition(updateDom: () => void, focusTargetId?: string): void {
  const routeFocus = (): void => {
    if (!focusTargetId || typeof document === 'undefined') return;
    const el = document.getElementById(focusTargetId);
    if (el) el.focus({ preventScroll: true });
  };

  if (typeof document === 'undefined') {
    updateDom();
    return;
  }

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (typeof doc.startViewTransition !== 'function') {
    updateDom();
    routeFocus();
    return;
  }

  const transition = doc.startViewTransition(() => {
    updateDom();
  });
  void transition.finished.finally(routeFocus);
}
