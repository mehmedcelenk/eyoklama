/**
 * History Batch Export Floating Action Button (FAB)
 * Vibecoding-Safe Native DOM Architecture
 * Features Layer (Layer 2) - History domain
 */

import { getSelectedHistoryCount } from './history-selection';

/**
 * Builds HTML string for the floating batch export button.
 * Automatically displays count of selected attendance records.
 */
export function renderHistoryFabHtml(): string {
  const count = getSelectedHistoryCount();
  const isHidden = count === 0;

  return `
    <div id="historyFabWrap" class="history-fab-container ${isHidden ? 'hidden' : ''}">
      <div id="historyFabMenu" class="history-fab-menu hidden">
        <button type="button" class="btn small" data-action="batch-export-format" data-format="pdf">PDF Önizle</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="blank-pdf">Yedek (Boş) PDF</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="csv">Excel (CSV)</button>
        <button type="button" class="btn small secondary" data-action="batch-export-format" data-format="word">Word (.doc)</button>
      </div>
      <button type="button" id="historyFabBtn" class="history-fab-btn" data-action="toggle-fab-menu"
        title="Seçilen ${count} yoklamayı önizle" aria-label="Seçilen ${count} yoklamayı önizle">
        <svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
        <span class="history-fab-badge">${count}</span>
      </button>
    </div>
  `;
}

/**
 * Updates FAB visibility and badge count dynamically in the DOM.
 */
export function updateHistoryFabDom(): void {
  if (typeof document === 'undefined') return;
  const count = getSelectedHistoryCount();
  const wrap = document.getElementById('historyFabWrap');
  if (!wrap) return;

  if (count === 0) {
    wrap.classList.add('hidden');
    document.getElementById('historyFabMenu')?.classList.add('hidden');
  } else {
    wrap.classList.remove('hidden');
    const badge = wrap.querySelector('.history-fab-badge');
    if (badge) badge.textContent = String(count);
    const btn = document.getElementById('historyFabBtn');
    if (btn) {
      btn.setAttribute('title', `Seçilen ${count} yoklamayı önizle`);
      btn.setAttribute('aria-label', `Seçilen ${count} yoklamayı önizle`);
    }
  }
}

