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
  getHistoryFlowStep,
  getHistoryTopBarTitle,
  handleHistoryFilterAction,
  navigateHistoryBack,
  renderHistoryFilterBarHtml,
  resetHistoryFilterState
} from './history-filter';
import { isSelectionModeActive } from './history-selection';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export const historyGroupCache: Record<string, HistoryGroup> = {};

export { historyInfoHtml, handleHistoryFilterAction, getHistoryTopBarTitle, navigateHistoryBack, resetHistoryFilterState };

/**
 * Builds HTML string for ÇIKTI AL section.
 */
export function buildHistorySectionHtml(context: FeatureContext): string {
  const state = context.getState();
  const filteredRecords = filterHistoryRecords(state.history.records);
  const flowStep = getHistoryFlowStep();

  if (flowStep !== 'past') {
    return `<div class="history-section stack" style="gap:18px">${renderHistoryFilterBarHtml(context, filteredRecords.length)}</div>`;
  }

  const groups = buildHistoryGroups(filteredRecords, state.history.groupingMode, state.history.showArchived);

  Object.keys(historyGroupCache).forEach((k) => delete historyGroupCache[k]);
  (context as unknown as { _historyGroupCache?: Record<string, HistoryGroup> })._historyGroupCache = historyGroupCache;

  const cards = renderHistoryCardsHtml(groups, historyGroupCache, context);
  const isSelectionActive = isSelectionModeActive();

  return `
    <div class="history-section stack" style="gap:14px">
      <div class="stack" style="gap:8px">
        <div class="row between" style="padding:0 2px">
          <span class="ios-section-label" style="margin:0">Geçmiş Yoklamalar</span>
          <div class="row" style="gap:4px">
            <button
              type="button"
              class="top-icon-btn ${isSelectionActive ? 'active' : ''}"
              data-action="toggle-selection-mode"
              aria-label="${isSelectionActive ? 'Çoklu seçimi kapat' : 'Çoklu seçim'}"
              title="${isSelectionActive ? 'Çoklu seçimi kapat' : 'Çoklu seçim'}"
              style="width:32px;height:32px"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </button>
          </div>
        </div>
        <div class="history">
          ${cards || `<div class="ios-preview-card" style="text-align:center;padding:24px 16px"><span class="muted tiny">Henüz kayıtlı yoklama yok.</span></div>`}
        </div>
      </div>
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
          g.items[0]
            ? `<button type="button" class="ops-pill" data-action="share-single-pdf" data-attendance-id="${escapeHtml(g.items[0].id)}" aria-label="PDF Paylaş">
                PDF Paylaş
              </button>
              <button type="button" class="ops-pill" data-action="copy-history-all" data-group-key="${key}" aria-label="Kopyala">
                Kopyala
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
                  <button type="button" class="icon-btn ghost h-download-btn summary-icon" data-action="share-single-pdf" data-attendance-id="${escapeHtml(h.id)}"
                    aria-label="${idx + 1}. dersi paylaş" title="${idx + 1}. dersi paylaş">
                    <svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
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
