/**
 * History Feature View & Accordion Controller (Read-Only)
 * Thin Operator & Reporting Architecture
 * Editing is performed in Google Sheets; this view handles inspection and exports.
 */

import type { FeatureContext } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { buildHistoryGroups, HistoryGroup } from './grouping';
import { historyInfoHtml, renderHistoryCardsHtml } from './history-card';
import { renderHistoryFabHtml } from './history-fab';
import {
  filterHistoryRecords,
  handleHistoryFilterAction,
  renderHistoryFilterBarHtml
} from './history-filter';
import { isSelectionModeActive } from './history-selection';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export const historyGroupCache: Record<string, HistoryGroup> = {};

export { historyInfoHtml, handleHistoryFilterAction };

/**
 * Builds HTML string for ÇIKTI AL section.
 */
export function buildHistorySectionHtml(context: FeatureContext): string {
  const state = context.getState();
  const filteredRecords = filterHistoryRecords(state.history.records);
  const groups = buildHistoryGroups(filteredRecords, state.history.groupingMode, state.history.showArchived);

  Object.keys(historyGroupCache).forEach((k) => delete historyGroupCache[k]);
  (context as unknown as { _historyGroupCache?: Record<string, HistoryGroup> })._historyGroupCache = historyGroupCache;

  const modeEmoji = state.history.groupingMode === 'day' ? '☀️' : state.history.groupingMode === 'week' ? '📅' : '🌙';
  const modeTitle =
    state.history.groupingMode === 'day'
      ? 'Günlük Görünüm (Haftalık için tıklayın)'
      : state.history.groupingMode === 'week'
        ? 'Haftalık Görünüm (Aylık için tıklayın)'
        : 'Aylık Görünüm (Günlük için tıklayın)';

  const cards = renderHistoryCardsHtml(groups, historyGroupCache, context);
  const isSelectionActive = isSelectionModeActive();
  const activeNb = (state.classes.notebooks || []).find(
    (n) => n.fileId === state.classes.activeNotebookId
  );
  const openSheetBtnHtml = activeNb
    ? `<a
        href="https://docs.google.com/spreadsheets/d/${encodeURIComponent(activeNb.fileId)}/edit"
        target="_blank"
        rel="noopener noreferrer"
        class="btn secondary small"
        style="text-decoration:none"
      >
        Google Sheet’te Aç ↗
      </a>`
    : '';

  return `
    <div class="history-section stack">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;gap:8px;flex-wrap:wrap">
        <h2 class="section-title" style="margin:0;font-size:1.05rem;font-weight:800;letter-spacing:-0.01em;color:var(--text)">ÇIKTI AL &amp; GEÇMİŞ RAPORLAR</h2>
        <div style="display:flex;align-items:center;gap:8px">
          ${openSheetBtnHtml}
          <button type="button" class="top-icon-btn ${isSelectionActive ? 'active' : ''}" data-action="toggle-selection-mode" title="${isSelectionActive ? 'İndirme Modunu Kapat' : 'Çıktı & İndirme Modunu Aç'}" style="width:34px;height:34px;color:${isSelectionActive ? 'var(--green)' : 'var(--muted)'}">
            <svg viewBox="0 0 24 24" style="width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
          </button>
          ${
            isSelectionActive
              ? `<button type="button" class="top-icon-btn" data-action="cycle-history-mode" title="${modeTitle}" style="font-size:1.15rem;width:34px;height:34px">
                  ${modeEmoji}
                </button>`
              : ''
          }
          <span data-action="toggle-archive" style="font-size:0.76rem;color:var(--muted);cursor:pointer;user-select:none">
            ${state.history.showArchived ? 'Arşivi gizle' : 'Arşivi göster'}
          </span>
        </div>
      </div>
      ${renderHistoryFilterBarHtml(context, filteredRecords.length)}
      <div class="history">${cards || `<div class="card" style="text-align:center;padding:32px 16px"><p class="muted" style="margin-bottom:4px">Seçili filtrede kaydedilmiş yoklama oturumu bulunmuyor.</p><p class="muted tiny">Yoklamalar sekmesinden bir gruba dokunup yoklama kaydedebilirsiniz.</p></div>`}</div>
      ${renderHistoryFabHtml()}
    </div>
  `;
}

/**
 * Renders the History (Alınanlar) view directly into #historyPage.
 */
export function renderHistoryView(context: FeatureContext): void {
  const html = buildHistorySectionHtml(context);
  const historyPage = $('historyPage');
  if (historyPage) {
    historyPage.innerHTML = html;
  }
}

/**
 * Populates local session details cache (from record entries) and renders accordion body.
 */
export async function loadHistoryGroup(key: string, context: FeatureContext): Promise<void> {
  const g = historyGroupCache[key];
  if (!g) return;
  const body = $(`historyBody-${key}`);
  if (!body) return;

  const state = context.getState();
  const cacheCopy = { ...state.history.sessionDetailsCache };
  let updated = false;

  for (const h of g.items) {
    if (!cacheCopy[h.id] && h.entries) {
      cacheCopy[h.id] = { attendance: h, entries: h.entries };
      updated = true;
    }
  }

  if (updated) {
    context.setState({ history: { sessionDetailsCache: cacheCopy } });
  }

  renderHistoryBody(key, context);
}

/**
 * Renders the read-only student grid, status badges, and copy toolbar inside an open accordion card.
 */
export function renderHistoryBody(key: string, context: FeatureContext): void {
  const g = historyGroupCache[key];
  if (!g) return;
  const body = $(`historyBody-${key}`);
  if (!body) return;

  const state = context.getState();
  const studentMap = new Map<string, { id: string; key: string; firstName: string; lastName: string }>();

  g.items.forEach((h) => {
    const r = state.history.sessionDetailsCache[h.id];
    if (r) {
      r.entries.forEach((e) => {
        const k = e.studentId || `${e.firstName}|${e.lastName}`;
        if (!studentMap.has(k)) {
          studentMap.set(k, { id: e.studentId, key: k, firstName: e.firstName, lastName: e.lastName });
        }
      });
    }
  });

  const students = [...studentMap.values()].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`, 'tr')
  );

  const selectionMode = isSelectionModeActive();

  body.innerHTML = `
    <div class="history-scroll-wrap">
      <div id="historyScroll-${key}" class="history-table-container">
        <div class="history-grid">
          <div class="history-grid-header">
            <span class="muted tiny history-grid-name" style="font-weight:700">Öğrenci</span>
            <div class="history-grid-cols">
              ${g.items.map((_, idx) => `<div class="h-col-head">${idx + 1}</div>`).join('')}
            </div>
          </div>

          ${students
            .map(
              (s) => `
            <div class="history-grid-row">
              <span class="history-grid-name">${escapeHtml(`${s.firstName} ${s.lastName}`)}</span>
              <div class="history-grid-cols">
                ${g.items
                  .map((h) => {
                    const r = state.history.sessionDetailsCache[h.id];
                    const entry = r?.entries.find(
                      (e) => (e.studentId && e.studentId === s.id) || (e.firstName === s.firstName && e.lastName === s.lastName)
                    );
                    if (!entry) return `<span class="h-cell empty">·</span>`;
                    const st = entry.status;
                    const sym = st === 'present' ? '+' : st === 'excused' ? 'i' : '-';
                    return `<span class="h-cell ${st}">${sym}</span>`;
                  })
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
      ${
        g.items.length > 5
          ? `<button type="button" class="history-scroll-right-btn" data-action="scroll-history-right" data-target="historyScroll-${key}" aria-label="Sağa kaydır" title="Sağa kaydır">
              <svg viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>
            </button>`
          : ''
      }
    </div>

    <div class="history-grid-footer">
      <div class="history-group-actions">
        ${
          selectionMode
            ? `<button type="button" class="history-tool summary-icon" data-action="copy-history-all" data-group-key="${key}"
                aria-label="Tümünü kopyala" title="Tümünü kopyala">
                <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>`
            : ''
        }
      </div>
      ${
        selectionMode && g.items.length > 1
          ? `<div class="history-col-actions">
              <div class="history-grid-cols">
                ${g.items
                  .map(
                    (h, idx) => `
                  <button type="button" class="icon-btn ghost h-download-btn summary-icon" data-action="copy-single-attendance" data-attendance-id="${escapeHtml(h.id)}"
                    aria-label="${idx + 1}. dersi kopyala" title="${idx + 1}. dersi kopyala">
                    <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    </div>`;
}
