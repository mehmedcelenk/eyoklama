/**
 * History Card & Single-Session Export Orchestration
 * Vibecoding-Safe Native DOM Architecture
 * Features Layer (Layer 2) - History domain
 */

import type { FeatureContext } from '../../data/models/types';
import { cleanListName } from '../../shared/formatters';
import { pdfCleanDate, dayKey, formatHistoryDay, getWeekDetails, getMonthDetails } from '../../shared/date';
import { toast } from '../../shared/toast';
import { ensurePdfMake } from '../../shared/pdf-loader';
import { downloadAttendanceCsv, downloadAttendanceWord } from './export-formats';
import { closeExportMenu } from './export-menu';
import { selectedHistoryItem, HistoryGroup } from './grouping';
import {
  toggleGroupSelection,
  toggleBucketSelection,
  toggleSelectionMode,
  downloadSelectedExport,
  isGroupFullySelected
} from './history-selection';
import { updateHistoryFabDom } from './history-fab';

/**
 * Downloads class group items in selected format (PDF, CSV, Word).
 */
export async function downloadGroupExport(
  groupKey: string,
  format: 'pdf' | 'csv' | 'word',
  historyGroupCache: Record<string, HistoryGroup>,
  context: FeatureContext
): Promise<void> {
  const sel = selectedHistoryItem(historyGroupCache, groupKey, context.getState().history.groupIndex);
  if (!sel || !sel.group.items.length || !sel.group.items[0]) {
    toast('İndirilecek yoklama kaydı bulunamadı.');
    return;
  }

  const items = sel.group.items;
  const first = items[0];
  if (!first) {
    toast('İndirilecek yoklama kaydı bulunamadı.');
    return;
  }
  const listTitle = cleanListName(first.listName);
  const dateStr = pdfCleanDate(first.takenAt);
  const title = `${listTitle} - ${dateStr}`;

  if (format === 'pdf') {
    const { buildPdfClassSection } = await import('./pdf-class');
    const sec = await buildPdfClassSection(items, context);
    if (sec) {
      const pdfMake = await ensurePdfMake();
      pdfMake
        .createPdf({
          pageSize: 'A4',
          pageMargins: [24, 24, 24, 28],
          defaultStyle: { font: 'Roboto', fontSize: 8.5, color: '#202020' },
          content: sec.content
        })
        .download(`${sec.listName}-${sec.day}.pdf`);
      toast('PDF dosyası indirildi.');
    }
  } else if (format === 'csv') {
    await downloadAttendanceCsv(items, title, context);
  } else if (format === 'word') {
    await downloadAttendanceWord(items, title, context);
  }
}

/**
 * Downloads single attendance session in selected format (PDF, CSV, Word).
 */
export async function downloadSingleExport(
  attendanceId: string,
  format: 'pdf' | 'csv' | 'word',
  context: FeatureContext
): Promise<void> {
  const state = context.getState();
  const record = state.history.records.find((h) => h.id === attendanceId);
  if (!record) {
    toast('Yoklama bulunamadı.');
    return;
  }

  const title = `${cleanListName(record.listName)} - ${pdfCleanDate(record.takenAt)}`;

  if (format === 'pdf') {
    const { downloadSingleAttendancePdf } = await import('./pdf-class');
    await downloadSingleAttendancePdf(attendanceId, context);
  } else if (format === 'csv') {
    await downloadAttendanceCsv([record], title, context);
  } else if (format === 'word') {
    await downloadAttendanceWord([record], title, context);
  }
}

/**
 * Handles export-related data-action clicks from history views using lazy-loaded PDF modules.
 */
export async function handleHistoryExportAction(
  action: string,
  ds: DOMStringMap,
  historyGroupCache: Record<string, HistoryGroup>,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'download-history-pdf' && ds.groupKey) {
    await downloadGroupExport(ds.groupKey, 'pdf', historyGroupCache, context);
    return true;
  }
  if (action === 'download-single-pdf' && ds.attendanceId) {
    const { downloadSingleAttendancePdf } = await import('./pdf-class');
    await downloadSingleAttendancePdf(ds.attendanceId, context);
    return true;
  }
  if (action === 'share-single-pdf' && ds.attendanceId) {
    const { downloadSingleAttendancePdf } = await import('./pdf-class');
    await downloadSingleAttendancePdf(ds.attendanceId, context, 'share');
    return true;
  }
  if (action === 'download-day-pdf' && ds.day) {
    const { downloadDayPdf } = await import('./pdf-day');
    await downloadDayPdf(ds.day, context);
    return true;
  }
  if (action === 'download-group-range-pdf' && ds.rangeKey) {
    const matching = context.getState().history.records.filter(
      (h) => !h.archivedAt || context.getState().history.showArchived
    );
    const { downloadMasterRangePdf } = await import('./pdf-master');
    await downloadMasterRangePdf(matching, ds.rangeKey, context);
    return true;
  }
  if (action === 'export-format' && ds.format) {
    closeExportMenu(ds.target);
    const records = context.getState().history.records;
    const fmt = ds.format as 'pdf' | 'csv' | 'word';
    if (ds.day) {
      const matching = records.filter((h) => !h.archivedAt && dayKey(h.takenAt) === ds.day);
      const dayLabel = formatHistoryDay(ds.day);
      if (fmt === 'pdf') {
        const { downloadDayPdf } = await import('./pdf-day');
        await downloadDayPdf(ds.day, context);
      } else if (fmt === 'csv') await downloadAttendanceCsv(matching, dayLabel, context);
      else if (fmt === 'word') await downloadAttendanceWord(matching, dayLabel, context);
    } else if (ds.rangeKey) {
      const matching = records.filter((h) => !h.archivedAt || context.getState().history.showArchived);
      if (fmt === 'pdf') {
        const { downloadMasterRangePdf } = await import('./pdf-master');
        await downloadMasterRangePdf(matching, ds.rangeKey, context);
      } else if (fmt === 'csv') await downloadAttendanceCsv(matching, ds.rangeKey, context);
      else if (fmt === 'word') await downloadAttendanceWord(matching, ds.rangeKey, context);
    } else if (ds.groupKey) {
      await downloadGroupExport(ds.groupKey, fmt, historyGroupCache, context);
    } else if (ds.attendanceId) {
      await downloadSingleExport(ds.attendanceId, fmt, context);
    }
    return true;
  }
  if (action === 'toggle-card-select' && ds.groupKey) {
    const sel = selectedHistoryItem(historyGroupCache, ds.groupKey, context.getState().history.groupIndex);
    if (sel && sel.group.items.length) {
      toggleGroupSelection(sel.group.items);
      updateHistoryFabDom();
      const card = document.getElementById(`historyCard-${ds.groupKey}`);
      if (card) {
        const isChecked = isGroupFullySelected(sel.group.items);
        const checkbox = card.querySelector('.card-checkbox') as HTMLInputElement | null;
        if (checkbox) checkbox.checked = isChecked;
        card.classList.toggle('selected', isChecked);
      }
    }
    return true;
  }
  if (action === 'toggle-bucket-select' && ds.bucketKey) {
    const state = context.getState();
    const matching = state.history.records.filter((h) => {
      if (h.archivedAt && !state.history.showArchived) return false;
      if (state.history.groupingMode === 'day') return dayKey(h.takenAt) === ds.bucketKey;
      if (state.history.groupingMode === 'week') {
        return getWeekDetails(h.takenAt).key === ds.bucketKey;
      }
      return getMonthDetails(h.takenAt).key === ds.bucketKey;
    });
    toggleBucketSelection(matching);
    updateHistoryFabDom();
    context.navigate('history');
    return true;
  }
  if (action === 'toggle-selection-mode') {
    toggleSelectionMode();
    context.navigate('history');
    return true;
  }
  if (action === 'toggle-fab-menu') {
    const menu = document.getElementById('historyFabMenu');
    menu?.classList.toggle('hidden');
    return true;
  }
  if (action === 'batch-export-format' && ds.format) {
    document.getElementById('historyFabMenu')?.classList.add('hidden');
    await downloadSelectedExport(ds.format as 'pdf' | 'csv' | 'word' | 'blank-pdf', context);
    return true;
  }
  return false;
}
