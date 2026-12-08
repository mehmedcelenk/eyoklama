/**
 * Modern Floating Glass Notification Toast Utility
 * Vibecoding-Safe Native DOM Architecture
 */

import { escapeHtml } from './sanitization';

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export interface ToastAction {
  label: string;
  action: string;
  dataset?: Record<string, string>;
  iconSvg?: string;
}

/**
 * Displays a transient glass notification toast in the UI.
 * Supports optional error styling ('err') and an inline action button.
 */
export function toast(msg: string, type?: 'err' | 'ok', action?: ToastAction): void {
  if (typeof document === 'undefined') return;

  const toastEl = document.getElementById('toast');
  if (!toastEl) return;

  if (action) {
    const dataAttrs = Object.entries(action.dataset || {})
      .map(([k, v]) => `data-${k}="${escapeHtml(v)}"`)
      .join(' ');
    toastEl.innerHTML = `
      <span class="toast-msg">${escapeHtml(msg)}</span>
      <button type="button" class="toast-action-btn" data-action="${escapeHtml(action.action)}" ${dataAttrs}>
        <span>${escapeHtml(action.label)}</span>
        ${action.iconSvg || ''}
      </button>
    `;
  } else {
    toastEl.textContent = msg;
  }

  toastEl.classList.remove('hidden');
  toastEl.classList.toggle('error', type === 'err');
  toastEl.classList.toggle('has-action', Boolean(action));

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, action ? 6500 : 3200);
}
