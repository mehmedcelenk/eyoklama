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

export function renderHistoryFilterBarHtml(
  context: FeatureContext,
  filteredCount: number
): string {
  const state = context.getState();
  const lists = state.classes.lists || [];
  const presets: Array<{ id: ExportDatePreset; label: string }> = [
    { id: 'today', label: 'Bugün' },
    { id: 'week', label: 'Bu Hafta' },
    { id: 'month', label: 'Bu Ay' },
    { id: 'all', label: 'Tümü' }
  ];

  return `
    <div class="stack" style="gap:14px;margin-bottom:14px">
      <section class="card stack" style="padding:13px 15px;gap:12px">
        <div class="row between" style="gap:8px">
          <span class="tiny muted" style="font-weight:750">Ne zaman?</span>
          <div class="row" style="gap:6px">
            ${presets
              .map(
                (p) => `
              <button
                type="button"
                class="btn ${filterState.datePreset === p.id ? '' : 'secondary'} small"
                data-action="history-set-date-preset"
                data-preset="${p.id}"
              >
                ${p.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="row between" style="gap:8px">
          <span class="tiny muted" style="font-weight:750">Hangi sınıf?</span>
          <div class="row" style="gap:6px">
            <button
              type="button"
              class="btn ${filterState.selectedGroupId === 'all' ? '' : 'secondary'} small"
              data-action="history-set-group-pill"
              data-group-id="all"
            >
              Tümü
            </button>
            ${lists
              .map(
                (l) => `
              <button
                type="button"
                class="btn ${filterState.selectedGroupId === l.id ? '' : 'secondary'} small"
                data-action="history-set-group-pill"
                data-group-id="${escapeHtml(l.id)}"
              >
                ${escapeHtml(l.name)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <div class="grid" style="gap:10px">
        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="class-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Sınıf Raporu (PDF)</strong>
            <span class="muted tiny">Tek sınıfın devamsızlık özeti</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="day-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Günlük Rapor (PDF)</strong>
            <span class="muted tiny">Günün tüm yoklamaları tek sayfada</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Genel Çizelge (PDF)</strong>
            <span class="muted tiny">Seçili dönemin tam yoklama tablosu (${filteredCount} ders)</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>

        <button
          type="button"
          class="card wizard-choice-card row between"
          data-action="history-quick-export"
          data-format="blank-pdf"
        >
          <div class="stack" style="gap:2px;text-align:left">
            <strong>Boş Yedek Liste (PDF)</strong>
            <span class="muted tiny">Kağıt üzerinde elle yoklama almak için</span>
          </div>
          <span class="pill">PDF ↓</span>
        </button>
      </div>

      <section class="card row between" style="padding:11px 14px;gap:8px">
        <span class="tiny muted" style="font-weight:750">Diğer Formatlar</span>
        <div class="row" style="gap:6px">
          <button type="button" class="btn secondary small" data-action="history-quick-export" data-format="csv">
            Excel
          </button>
          <button type="button" class="btn secondary small" data-action="history-quick-export" data-format="word">
            Word
          </button>
          <button type="button" class="btn small" data-action="history-quick-export" data-format="whatsapp">
            WhatsApp
          </button>
        </div>
      </section>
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
