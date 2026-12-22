/**
 * Step-by-Step `Çıktı Al` (`İşlemler`) Wizard Flow
 * Vision: 1 screen = 1 clear question, zero filter clutter, 1-tap progression.
 * Thin Operator & Reporting Architecture
 */

import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { dayKey, weekStartDay } from '../../shared/date';
import { toast } from '../../shared/toast';
import { copyRecords } from './export-actions';
import { quickExport } from './quick-export';
import { handleExcusedFlowAction, renderExcusedFlowHtml, resetExcusedFlow, stepBackExcusedFlow } from './excused-flow-view';
import {
  getUnseenPatternCount,
  handleAbsenceSummaryAction,
  markPatternsSeen,
  renderAbsencesSummaryHtml,
  renderPatternsOnlyHtml
} from './history-absences-view';
import { isReportPurpose, reportFormats, reportPurposes, renderCategoryMenuHtml, renderHistoryHomeHtml, type ReportPurpose } from './history-home-menus';
import { handleParentNotifyAction, renderParentNotifyFlowHtml, resetParentNotifyFlow, stepBackParentNotifyFlow } from './parent-notify-view';

import { renderReportClassHtml, renderReportPeriodHtml, type ExportDatePreset } from './history-report-choices';
export type { ExportDatePreset } from './history-report-choices';
export type HistoryFlowStep = 'home' | 'cat-absence' | 'cat-export' | 'excused' | 'parent-notify' | 'report-purpose' | 'report-period' | 'report-class' | 'report-format' | 'blank-class' | 'patterns' | 'absences' | 'past';

export interface HistoryFilterState {
  datePreset: ExportDatePreset;
  customStart: string;
  customEnd: string;
  selectedGroupId: string;
}

let filterState: HistoryFilterState = { datePreset: 'all', customStart: '', customEnd: '', selectedGroupId: 'all' };
let purpose: ReportPurpose = 'grid';
let flowStep: HistoryFlowStep = 'home';

export function getHistoryFilterState(): HistoryFilterState { return filterState; }
export function getHistoryFlowStep(): HistoryFlowStep { return flowStep; }

export function resetHistoryFilterState(): void {
  filterState = { datePreset: 'all', customStart: '', customEnd: '', selectedGroupId: 'all' };
  flowStep = 'home';
  purpose = 'grid';
  resetExcusedFlow();
  resetParentNotifyFlow();
}

const FLOW_TITLES: Partial<Record<HistoryFlowStep, string>> = {
  'cat-absence': 'Devamsızlık', 'cat-export': 'Çıktı & Belge', excused: 'İzinli Ver',
  'parent-notify': 'Veli Bilgilendir', 'report-purpose': 'Rapor al', 'report-period': 'Dönem Seç', 'report-class': 'Sınıf Seç',
  'report-format': 'Çıktı Türü', 'blank-class': 'Boş Yedek Liste', patterns: 'Düzenli Devamsızlıklar',
  absences: 'Devamsızlık Özeti', past: 'Geçmiş Yoklamalar'
};

export function getHistoryTopBarTitle(): string {
  return FLOW_TITLES[flowStep] || 'İşlemler';
}

export function navigateHistoryBack(context: FeatureContext): boolean {
  if (flowStep === 'home') return false;
  if (flowStep === 'excused' && stepBackExcusedFlow()) {
    void context.refresh();
    return true;
  }
  if (flowStep === 'parent-notify' && stepBackParentNotifyFlow()) {
    void context.refresh();
    return true;
  }
  const lists = context.getState().classes.lists || [];
  if (flowStep === 'report-format') flowStep = lists.length > 1 ? 'report-class' : 'report-period';
  else if (flowStep === 'report-class') flowStep = 'report-period';
  else if (flowStep === 'patterns' || flowStep === 'absences' || flowStep === 'parent-notify' || flowStep === 'past') {
    flowStep = 'cat-absence';
  } else if (flowStep === 'report-period') flowStep = 'report-purpose';
  else if (flowStep === 'report-purpose' || flowStep === 'blank-class') flowStep = 'cat-export';
  else flowStep = 'home';
  void context.refresh();
  return true;
}

export function filterHistoryRecords(
  records: AttendanceRecord[],
  filter: HistoryFilterState = filterState,
  now = new Date()
): AttendanceRecord[] {
  const todayStr = dayKey(now.toISOString());
  const weekStartStr = weekStartDay(todayStr);
  const monthPrefix = todayStr.slice(0, 7);

  return records.filter((rec) => {
    if (filter.selectedGroupId !== 'all' && rec.listId !== filter.selectedGroupId) return false;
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

export function renderHistoryFilterBarHtml(context: FeatureContext, filteredCount: number): string {
  const state = context.getState();
  const lists = state.classes.lists || [];
  const totalRecords = state.history.records.length;

  const unseenPatterns = getUnseenPatternCount(state.history.records, state.classes.activeNotebookId || '');

  if (flowStep === 'home') {
    const book = state.classes.notebooks?.find(item => item.fileId === state.classes.activeNotebookId);
    return renderHistoryHomeHtml(totalRecords, unseenPatterns, book?.canEdit);
  }
  if (flowStep === 'cat-absence' || flowStep === 'cat-export') {
    return renderCategoryMenuHtml(flowStep, totalRecords, unseenPatterns);
  }

  if (flowStep === 'excused') return renderExcusedFlowHtml(context);
  if (flowStep === 'parent-notify') return renderParentNotifyFlowHtml(context);
  if (flowStep === 'patterns') {
    return renderPatternsOnlyHtml(state.history.records, state.classes.activeNotebookId || '');
  }
  if (flowStep === 'absences') return renderAbsencesSummaryHtml(state.history.records);

  if (flowStep === 'report-purpose') return reportPurposes();

  if (flowStep === 'report-period') return renderReportPeriodHtml();
  if (flowStep === 'report-class' || flowStep === 'blank-class') {
    return renderReportClassHtml(lists, flowStep === 'blank-class');
  }

  if (flowStep === 'report-format') {
    const grpName = filterState.selectedGroupId === 'all'
      ? 'Tüm Sınıflar'
      : lists.find((l) => l.id === filterState.selectedGroupId)?.name || 'Sınıf';
    return reportFormats(purpose, filterState.datePreset, grpName, filteredCount);
  }

  return '';
}

export async function handleHistoryFilterAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  const lists = context.getState().classes.lists || [];

  if (await handleExcusedFlowAction(action, ds, context, () => { flowStep = 'excused'; })) return true;
  if (await handleParentNotifyAction(action, ds, context, el)) return true;

  if (action === 'clear-pattern-alerts' && flowStep === 'patterns') {
    const state = context.getState();
    const id = state.classes.activeNotebookId;
    if (id) markPatternsSeen(state.history.records, id);
    await context.refresh();
    return true;
  }

  if (action === 'history-past-period' && flowStep === 'past') {
    const mode = ds.mode;
    if (mode !== 'day' && mode !== 'week' && mode !== 'month') return true;
    context.setState({ history: { groupingMode: mode } });
    await context.refresh();
    return true;
  }

  if (action === 'history-copy-today-absent') {
    const todayRecs = filterHistoryRecords(context.getState().history.records.filter(record => !record.archivedAt), {
      datePreset: 'today', customStart: '', customEnd: '', selectedGroupId: 'all'
    });
    if (!todayRecs.length) { toast('Bugün alınmış yoklama kaydı yok.'); return true; }
    await copyRecords(todayRecs, context, el, true);
    return true;
  }

  if (action === 'history-flow-go' && ds.step) {
    const target = ds.step as HistoryFlowStep;
    if (target === 'blank-class' && lists.length <= 1) {
      filterState.selectedGroupId = lists[0]?.id || 'all';
      return handleHistoryFilterAction('history-quick-export', { format: 'blank-pdf' } as DOMStringMap, el, context);
    }
    if (target === 'past') {
      filterState.datePreset = 'all';
      filterState.selectedGroupId = 'all';
    }
    flowStep = target;
    await context.refresh();
    return true;
  }

  if (action === 'history-report-purpose' && isReportPurpose(ds.step)) {
    purpose = ds.step;
    flowStep = 'report-period';
    await context.refresh();
    return true;
  }

  if (action === 'history-flow-pick-period' && ds.preset) {
    filterState.datePreset = ds.preset as ExportDatePreset;
    if (lists.length <= 1) {
      filterState.selectedGroupId = lists[0]?.id || 'all';
      flowStep = 'report-format';
    } else {
      flowStep = 'report-class';
    }
    await context.refresh();
    return true;
  }

  if (action === 'history-flow-pick-class' && ds.groupId) {
    filterState.selectedGroupId = ds.groupId;
    flowStep = 'report-format';
    await context.refresh();
    return true;
  }

  if (action === 'history-flow-pick-blank-class' && ds.groupId) {
    filterState.selectedGroupId = ds.groupId;
    return handleHistoryFilterAction('history-quick-export', { format: 'blank-pdf' } as DOMStringMap, el, context);
  }

  if (action === 'history-set-date-preset' && ds.preset) {
    filterState.datePreset = ds.preset as ExportDatePreset;
    await context.refresh();
    return true;
  }

  if (action === 'history-set-group-pill' && ds.groupId) {
    filterState.selectedGroupId = ds.groupId;
    await context.refresh();
    return true;
  }

  if (action === 'history-quick-export' && ds.format) {
    const state = context.getState();
    const visible = state.history.records.filter((r) => !r.archivedAt || state.history.showArchived);
    const matching = filterHistoryRecords(visible);
    try {
      await quickExport(ds.format, matching, filterState.selectedGroupId, el, context);
    } catch {
      toast('Belge hazırlanamadı.', 'err');
    }
    return true;
  }

  if (await handleAbsenceSummaryAction(action, ds, context, el)) return true;

  return false;
}
