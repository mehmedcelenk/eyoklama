/**
 * `Çıktı Al` Pill Selectors & 5 Action Cards (Apple / Typeform / Duolingo Level Simplicity)
 * - Top Pill Selectors: "Ne zaman?" (`Bugün`, `Bu Hafta`, `Bu Ay`, `Tümü`) + "Hangi sınıf?" (`Tümü` or class)
 * - 5 Clear Action Cards:
 *   1. `Sınıf Raporu (PDF)`
 *   2. `Günlük Rapor (PDF)`
 *   3. `Genel Çizelge (PDF)`
 *   4. `Boş Yedek Liste (PDF)`
 *   5. `Excel / Word / WhatsApp` (3 buttons in a single clean row)
 * Thin Operator & Reporting Architecture
 */

import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { dayKey } from '../../shared/date';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';
import { downloadAttendanceCsv, downloadAttendanceWord } from './export-formats';

export type ExportDatePreset = 'all' | 'today' | 'week' | 'month' | 'custom';

export interface HistoryFilterState {
  datePreset: ExportDatePreset;
  customStart: string;
  customEnd: string;
  selectedGroupId: string;
}

let filterState: HistoryFilterState = {
  datePreset: 'all',
  customStart: '',
  customEnd: '',
  selectedGroupId: 'all'
};

export function getHistoryFilterState(): HistoryFilterState {
  return filterState;
}

export function resetHistoryFilterState(): void {
  filterState = {
    datePreset: 'all',
    customStart: '',
    customEnd: '',
    selectedGroupId: 'all'
  };
}

export function filterHistoryRecords(
  records: AttendanceRecord[],
  filter: HistoryFilterState = filterState,
  now = new Date()
): AttendanceRecord[] {
  const todayStr = dayKey(now.toISOString());
  const startOfWeek = new Date(now);
  const dow = (now.getDay() + 6) % 7;
  startOfWeek.setDate(now.getDate() - dow);
  startOfWeek.setHours(0, 0, 0, 0);
  const weekStartStr = dayKey(startOfWeek.toISOString());
  const monthPrefix = todayStr.slice(0, 7);

  return records.filter((rec) => {
    if (filter.selectedGroupId !== 'all' && rec.listId !== filter.selectedGroupId) {
      return false;
    }

    const recDay = dayKey(rec.takenAt);
    if (filter.datePreset === 'today') return recDay === todayStr;
    if (filter.datePreset === 'week') return recDay >= weekStartStr && recDay <= todayStr;
    if (filter.datePreset === 'month') return recDay.startsWith(monthPrefix);
    if (filter.datePreset === 'custom') {
      if (filter.customStart && recDay < filter.customStart) return false;
      if (filter.customEnd && recDay > filter.customEnd) return false;
    }
    return true;
  });
}

const PDF_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>`;

export function renderHistoryFilterBarHtml(
  context: FeatureContext,
  filteredCount: number
): string {
  const state = context.getState();
  const lists = state.classes.lists || [];
  const presets: Array<{ id: ExportDatePreset; label: string }> = [
    { id: 'today', label: 'Bugün' },
    { id: 'week', label: 'Hafta' },
    { id: 'month', label: 'Ay' },
    { id: 'all', label: 'Tümü' }
  ];

  const classPillsHtml =
    lists.length > 1
      ? `<div class="ops-class-pills hide-scrollbar" role="group" aria-label="Sınıf filtresi">
          <button type="button" class="ops-pill ${filterState.selectedGroupId === 'all' ? 'active' : ''}" data-action="history-set-group-pill" data-group-id="all">Tümü</button>
          ${lists
            .map(
              (l) => `<button type="button" class="ops-pill ${filterState.selectedGroupId === l.id ? 'active' : ''}" data-action="history-set-group-pill" data-group-id="${escapeHtml(l.id)}">${escapeHtml(l.name)}</button>`
            )
            .join('')}
        </div>`
      : '';

  return `
    <div class="stack" style="gap:12px">
      <div class="ios-segmented" role="group" aria-label="Dönem filtresi">
        ${presets
          .map(
            (p) => `<button type="button" class="ios-segmented-btn ${filterState.datePreset === p.id ? 'active' : ''}" data-action="history-set-date-preset" data-preset="${p.id}" aria-pressed="${filterState.datePreset === p.id}">${p.label}</button>`
          )
          .join('')}
      </div>

      ${classPillsHtml}

      <div class="stack" style="gap:6px">
        <span class="ios-section-label">PDF Raporlar</span>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="class-pdf">
            <div class="ios-list-row-copy">
              <span class="ios-list-row-title">Sınıf Raporu</span>
              <span class="ios-list-row-sub">Tek sınıfın devamsızlık özeti</span>
            </div>
            <span class="ops-row-icon" aria-hidden="true">${PDF_ICON_SVG}</span>
          </button>
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="day-pdf">
            <div class="ios-list-row-copy">
              <span class="ios-list-row-title">Günlük Rapor</span>
              <span class="ios-list-row-sub">Günün tüm sınıfları tek sayfada</span>
            </div>
            <span class="ops-row-icon" aria-hidden="true">${PDF_ICON_SVG}</span>
          </button>
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="pdf">
            <div class="ios-list-row-copy">
              <span class="ios-list-row-title">Genel Çizelge</span>
              <span class="ios-list-row-sub">Seçili dönemin tam matrisi · ${filteredCount} ders</span>
            </div>
            <span class="ops-row-icon" aria-hidden="true">${PDF_ICON_SVG}</span>
          </button>
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="blank-pdf">
            <div class="ios-list-row-copy">
              <span class="ios-list-row-title">Boş Yedek Liste</span>
              <span class="ios-list-row-sub">Kağıtta elle yoklama almak için</span>
            </div>
            <span class="ops-row-icon" aria-hidden="true">${PDF_ICON_SVG}</span>
          </button>
        </div>
      </div>

      <div class="ops-format-strip">
        <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="csv">Excel</button>
        <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="word">Word</button>
        <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="whatsapp">WhatsApp</button>
      </div>
    </div>
  `;
}

async function copyFilteredWhatsAppSummary(
  records: AttendanceRecord[],
  context: FeatureContext
): Promise<void> {
  if (!records.length) {
    toast('Kopyalanacak yoklama kaydı bulunamadı.');
    return;
  }
  const cache = context.getState().history.sessionDetailsCache;
  const lines: string[] = [];

  for (const rec of records.slice(0, 15)) {
    const entries = cache[rec.id]?.entries || rec.entries || [];
    const absent = entries.filter((e) => e.status === 'absent');
    const excused = entries.filter((e) => e.status === 'excused');
    const dateStr = new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(rec.takenAt));
    lines.push(`${rec.listName} · ${dateStr}`);
    if (!absent.length && !excused.length) {
      lines.push('+');
    } else {
      absent.forEach((e) => lines.push(`- ${e.firstName} ${e.lastName}`.trim()));
      excused.forEach((e) => lines.push(`i ${e.firstName} ${e.lastName}`.trim()));
    }
    lines.push('');
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(lines.join('\n').trim());
  }
  toast(`${records.length} yoklama WhatsApp için kopyalandı.`);
}

export async function handleHistoryFilterAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'history-set-date-preset' && ds.preset) {
    filterState.datePreset = ds.preset as ExportDatePreset;
    await context.refresh();
    return true;
  }

  if (action === 'history-set-custom-date' && ds.bound) {
    const val = (el as HTMLInputElement).value;
    if (ds.bound === 'start') filterState.customStart = val;
    else filterState.customEnd = val;
    await context.refresh();
    return true;
  }

  if (action === 'history-set-group-pill' && ds.groupId) {
    filterState.selectedGroupId = ds.groupId;
    await context.refresh();
    return true;
  }

  if (action === 'history-set-group-filter') {
    filterState.selectedGroupId = (el as HTMLSelectElement).value || 'all';
    await context.refresh();
    return true;
  }

  if (action === 'history-quick-export' && ds.format) {
    const state = context.getState();
    const visible = state.history.records.filter(
      (r) => !r.archivedAt || state.history.showArchived
    );
    const matching = filterHistoryRecords(visible);
    const fmt = ds.format;

    if (fmt === 'blank-pdf') {
      if (filterState.selectedGroupId !== 'all') {
        const grpList = state.classes.lists.find((l) => l.id === filterState.selectedGroupId);
        if (grpList) {
          const { downloadClassBlankPdf } = await import('./pdf-backup');
          await downloadClassBlankPdf(grpList);
          return true;
        }
      }
      if (!matching.length && state.classes.lists.length > 0) {
        const { downloadClassBlankPdf } = await import('./pdf-backup');
        await downloadClassBlankPdf(state.classes.lists[0]!);
        return true;
      }
      const { downloadMasterBlankPdf } = await import('./pdf-backup');
      await downloadMasterBlankPdf(matching, 'Yedek-Yoklama', context);
      return true;
    }

    if (!matching.length) {
      toast('Seçili filtrede indirilecek yoklama kaydı bulunamadı.');
      return true;
    }

    if (fmt === 'class-pdf') {
      const targetListId =
        filterState.selectedGroupId !== 'all'
          ? filterState.selectedGroupId
          : matching[0]?.listId || '';
      const { downloadAllClassPdf } = await import('./pdf-class');
      await downloadAllClassPdf(targetListId, context);
      return true;
    }

    if (fmt === 'day-pdf') {
      const targetDay = dayKey(matching[0]!.takenAt);
      const { downloadDayPdf } = await import('./pdf-day');
      await downloadDayPdf(targetDay, context);
      return true;
    }

    const label = filterState.datePreset === 'today' ? 'Bugün' : 'Genel-Cizelge';
    if (fmt === 'pdf') {
      const { downloadMasterRangePdf } = await import('./pdf-master');
      await downloadMasterRangePdf(matching, label, context);
    } else if (fmt === 'csv') {
      await downloadAttendanceCsv(matching, label, context);
    } else if (fmt === 'word') {
      await downloadAttendanceWord(matching, label, context);
    } else if (fmt === 'whatsapp') {
      await copyFilteredWhatsAppSummary(matching, context);
    }
    return true;
  }

  return false;
}
