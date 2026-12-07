/**
 * History List Card Item Markup Subsystem
 * Vibecoding-Safe Native DOM Architecture
 * Features Layer (Layer 2) - History domain
 */

import type { FeatureContext, AttendanceRecord } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { dayKey, formatHistoryDay, formatCardDate, formatCardTime, getWeekDetails, getMonthDetails } from '../../shared/date';
import { selectedHistoryItem, HistoryGroup } from './grouping';
import { isGroupFullySelected, isSelectionModeActive } from './history-selection';

/**
 * Generates summary card header markup with list title and timestamp badges.
 */
export function historyInfoHtml(h: AttendanceRecord, g: HistoryGroup): string {
  return `<strong>${escapeHtml(h.listName)}${g.archived ? `<span class="archive-tag">ARŞİV</span>` : ''}</strong>
    <div class="history-card-meta">
      <span class="history-card-date">${formatCardDate(h.takenAt)}</span>
      <div class="history-card-times">
        ${g.items.map((it) => `<span class="history-time-badge">${formatCardTime(it.takenAt)}</span>`).join('')}
      </div>
      <span class="history-card-teacher">${escapeHtml(h.takenByName)}</span>
    </div>`;
}

/**
 * Renders date divider header with selection checkbox (only visible in selection mode).
 */
export function renderDateDividerHtml(
  currentGroupKey: string,
  currentGroupLabel: string,
  isBucketChecked: boolean,
  showCheckbox: boolean
): string {
  const checkboxHtml = showCheckbox
    ? `<label class="history-check-wrap" title="${escapeHtml(currentGroupLabel)} grubunu seç / kaldır" style="margin:0;cursor:pointer">
        <input type="checkbox" class="history-checkbox bucket-checkbox" data-action="toggle-bucket-select" data-bucket-key="${escapeHtml(currentGroupKey)}" ${isBucketChecked ? 'checked' : ''} />
      </label>`
    : '';

  return `<div class="history-day" id="dayHeader-${escapeHtml(currentGroupKey)}">
    <div class="history-day-line">
      ${checkboxHtml}
      <span class="history-day-label">${escapeHtml(currentGroupLabel)}</span>
    </div>
  </div>`;
}

/**
 * Builds cards HTML for ALINANLAR accordion list.
 */
export function renderHistoryCardsHtml(
  groups: HistoryGroup[],
  historyGroupCache: Record<string, HistoryGroup>,
  context: FeatureContext
): string {
  const state = context.getState();
  const selectionMode = isSelectionModeActive();
  let lastGroupKey = '';

  // Pre-calculate items in each bucket for bucket checkbox state
  const bucketItemsMap = new Map<string, AttendanceRecord[]>();
  if (selectionMode) {
    groups.forEach((g) => {
      const firstItem = g.items[0];
      if (!firstItem) return;
      let bKey = '';
      if (state.history.groupingMode === 'day') {
        bKey = dayKey(firstItem.takenAt);
      } else if (state.history.groupingMode === 'week') {
        bKey = getWeekDetails(firstItem.takenAt).key;
      } else {
        bKey = getMonthDetails(firstItem.takenAt).key;
      }
      if (!bucketItemsMap.has(bKey)) bucketItemsMap.set(bKey, []);
      bucketItemsMap.get(bKey)!.push(...g.items);
    });
  }

  return groups
    .map((g, i) => {
      const key = `g${i}`;
      historyGroupCache[key] = g;
      const sel = selectedHistoryItem(historyGroupCache, key, state.history.groupIndex);
      const h = sel?.item || g.items[0];
      if (!h) return '';

      let currentGroupKey = '';
      let currentGroupLabel = '';

      if (state.history.groupingMode === 'day') {
        const day = dayKey(h.takenAt);
        currentGroupKey = day;
        currentGroupLabel = formatHistoryDay(day);
      } else if (state.history.groupingMode === 'week') {
        const w = getWeekDetails(h.takenAt);
        currentGroupKey = w.key;
        currentGroupLabel = w.label;
      } else {
        const m = getMonthDetails(h.takenAt);
        currentGroupKey = m.key;
        currentGroupLabel = m.label;
      }

      const bucketItems = bucketItemsMap.get(currentGroupKey) || [];
      const isBucketChecked = selectionMode && isGroupFullySelected(bucketItems);
      const isCardChecked = selectionMode && isGroupFullySelected(g.items);

      const divider =
        currentGroupKey !== lastGroupKey
          ? renderDateDividerHtml(currentGroupKey, currentGroupLabel, isBucketChecked, selectionMode)
          : '';
      lastGroupKey = currentGroupKey;

      const checkboxHtml = selectionMode
        ? `<label class="history-check-wrap" title="Bu dersi seç" style="margin:0;cursor:pointer" data-action="prevent-summary">
            <input type="checkbox" class="history-checkbox card-checkbox" data-action="toggle-card-select" data-group-key="${key}" ${isCardChecked ? 'checked' : ''} />
          </label>`
        : '';

      return `${divider}<details id="historyCard-${key}" class="history-item ${isCardChecked ? 'selected' : ''}" data-action="toggle-history-group" data-group-key="${key}">
        <summary>
          <div class="history-summary">
            ${checkboxHtml}
            <div id="historyInfo-${key}" style="flex:1;min-width:0">${historyInfoHtml(h, g)}</div>
            <div class="history-summary-actions">
              <span class="history-chevron" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
              </span>
            </div>
          </div>
        </summary>
        <div id="historyBody-${key}" class="history-body"><div class="muted tiny">Yükleniyor…</div></div>
      </details>`;
    })
    .join('');
}
