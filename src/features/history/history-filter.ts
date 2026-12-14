/**
 * Step-by-Step `Çıktı Al` (`İşlemler`) Wizard Flow
 * Vision: 1 screen = 1 clear question, zero filter clutter, 1-tap progression.
 * Thin Operator & Reporting Architecture
 */

import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { dayKey } from '../../shared/date';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';
import { downloadAttendanceCsv } from './export-formats';
import { handleExcusedFlowAction, renderExcusedFlowHtml, resetExcusedFlow, stepBackExcusedFlow } from './excused-flow-view';
import { handleAbsenceSummaryAction, renderAbsencesSummaryHtml } from './history-absences-view';
import { handleParentNotifyAction, renderParentNotifyFlowHtml, resetParentNotifyFlow, stepBackParentNotifyFlow } from './parent-notify-view';

export type ExportDatePreset = 'all' | 'today' | 'week' | 'month' | 'custom';
export type HistoryFlowStep = 'home' | 'excused' | 'parent-notify' | 'report-period' | 'report-class' | 'report-format' | 'blank-class' | 'absences' | 'past';

export interface HistoryFilterState {
  datePreset: ExportDatePreset;
  customStart: string;
  customEnd: string;
  selectedGroupId: string;
}

let filterState: HistoryFilterState = { datePreset: 'all', customStart: '', customEnd: '', selectedGroupId: 'all' };
let flowStep: HistoryFlowStep = 'home';

export function getHistoryFilterState(): HistoryFilterState { return filterState; }
export function getHistoryFlowStep(): HistoryFlowStep { return flowStep; }

export function resetHistoryFilterState(): void {
  filterState = { datePreset: 'all', customStart: '', customEnd: '', selectedGroupId: 'all' };
  flowStep = 'home';
  resetExcusedFlow();
  resetParentNotifyFlow();
}

export function getHistoryTopBarTitle(): string {
  if (flowStep === 'excused') return 'İzinli Ver';
  if (flowStep === 'parent-notify') return 'Veli Bilgilendir';
  if (flowStep === 'report-period') return 'Dönem Seç';
  if (flowStep === 'report-class') return 'Sınıf Seç';
  if (flowStep === 'report-format') return 'Çıktı Türü';
  if (flowStep === 'blank-class') return 'Boş Yedek Liste';
  if (flowStep === 'absences') return 'Devamsızlık Özeti';
  if (flowStep === 'past') return 'Geçmiş Yoklamalar';
  return 'İşlemler';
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
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  startOfWeek.setHours(0, 0, 0, 0);
  const weekStartStr = dayKey(startOfWeek.toISOString());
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

const PRESET_LABELS: Record<ExportDatePreset, string> = {
  today: 'Bugün', week: 'Bu Hafta', month: 'Bu Ay', all: 'Tüm Zamanlar', custom: 'Özel'
};

export function renderHistoryFilterBarHtml(context: FeatureContext, filteredCount: number): string {
  const state = context.getState();
  const lists = state.classes.lists || [];
  const totalRecords = state.history.records.length;

  if (flowStep === 'home') {
    const row = (step: string, title: string, sub: string, act = 'history-flow-go') => `
      <button type="button" class="ios-option-card" data-action="${act}" ${step ? `data-step="${step}"` : ''}>
        <div class="ios-option-copy"><strong class="ios-option-title">${title}</strong><span class="ios-option-sub">${sub}</span></div>
        <span class="ios-chevron" aria-hidden="true">›</span>
      </button>`;
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <h2 class="wizard-hero-question" style="margin:0">Ne yapmak istiyorsun?</h2>
        <div class="ios-option-list" style="gap:10px">
          ${row('excused', 'İzinli Ver', 'Bugün veya gelecek günler için öğrenciyi izinli işaretle')}
          ${row('parent-notify', 'Veli Bilgilendir', 'Öğrenci seç, hazır WhatsApp mesajını tek tıkla kopyala')}
          ${row('', 'Bugün Gelmeyenler', 'Bugünün devamsızlarını tek tıkla WhatsApp için kopyala', 'history-copy-today-absent')}
          ${row('report-period', 'Rapor / Çıktı Al', 'PDF, Excel veya WhatsApp özeti hazırla')}
          ${row('absences', 'Devamsızlık Özeti', 'En çok gelmeyen öğrencileri tek listede gör')}
          ${row('blank-class', 'Boş Yedek Liste', 'Kağıtta elle yoklama almak için boş PDF indir')}
          ${row('past', 'Geçmiş Yoklamalar', totalRecords ? `${totalRecords} kayıtlı yoklamayı incele veya paylaş` : 'Alınan yoklamaları görüntüle')}
        </div>
      </div>
    `;
  }

  if (flowStep === 'excused') return renderExcusedFlowHtml(context);
  if (flowStep === 'parent-notify') return renderParentNotifyFlowHtml(context);
  if (flowStep === 'absences') return renderAbsencesSummaryHtml(state.history.records);

  if (flowStep === 'report-period') {
    const items: Array<{ id: ExportDatePreset; title: string; sub: string }> = [
      { id: 'today', title: 'Bugün', sub: 'Sadece bugün alınan yoklamalar' },
      { id: 'week', title: 'Bu Hafta', sub: 'Pazartesiden bugüne kadar' },
      { id: 'month', title: 'Bu Ay', sub: 'İçinde bulunduğumuz ayın tamamı' },
      { id: 'all', title: 'Tümü', sub: 'Kayıtlı tüm yoklamalar' }
    ];
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <h2 class="wizard-hero-question" style="margin:0">Hangi dönemi alalım?</h2>
        <div class="ios-settings-group">
          ${items.map((p) => `
            <button type="button" class="ios-list-row" data-action="history-flow-pick-period" data-preset="${p.id}">
              <div class="ios-list-row-copy">
                <span class="ios-list-row-title">${p.title}</span>
                <span class="ios-list-row-sub">${p.sub}</span>
              </div>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (flowStep === 'report-class' || flowStep === 'blank-class') {
    const isBlank = flowStep === 'blank-class';
    const act = isBlank ? 'history-flow-pick-blank-class' : 'history-flow-pick-class';
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <h2 class="wizard-hero-question" style="margin:0">${isBlank ? 'Hangi sınıfın boş listesi?' : 'Hangi sınıf?'}</h2>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="${act}" data-group-id="all">
            <span class="ios-list-row-title">Tüm Sınıflar</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          ${lists.map((l) => `
            <button type="button" class="ios-list-row" data-action="${act}" data-group-id="${escapeHtml(l.id)}">
              <span class="ios-list-row-title">${escapeHtml(l.name)}</span>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (flowStep === 'report-format') {
    const grpName = filterState.selectedGroupId === 'all'
      ? 'Tüm Sınıflar'
      : lists.find((l) => l.id === filterState.selectedGroupId)?.name || 'Sınıf';
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${PRESET_LABELS[filterState.datePreset]} · ${escapeHtml(grpName)} · ${filteredCount} ders</span>
          <h2 class="wizard-hero-question" style="margin:0">Nasıl indirmek istersin?</h2>
        </div>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="class-pdf">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Sınıf Raporu (PDF)</span><span class="ios-list-row-sub">Tek sınıfın devamsızlık özeti</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="day-pdf">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Günlük Rapor (PDF)</span><span class="ios-list-row-sub">Günün tüm sınıfları tek sayfada</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="pdf">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Genel Çizelge (PDF)</span><span class="ios-list-row-sub">Seçili dönemin tam matrisi</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
        <div class="ops-format-strip">
          <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="csv">Excel</button>
          <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="whatsapp">WhatsApp</button>
        </div>
      </div>
    `;
  }

  return '';
}

async function copyFilteredWhatsAppSummary(records: AttendanceRecord[], context: FeatureContext): Promise<void> {
  if (!records.length) { toast('Kopyalanacak yoklama kaydı bulunamadı.'); return; }
  const cache = context.getState().history.sessionDetailsCache;
  const lines: string[] = [];
  for (const rec of records.slice(0, 15)) {
    const entries = cache[rec.id]?.entries || rec.entries || [];
    const absent = entries.filter((e) => e.status === 'absent');
    const excused = entries.filter((e) => e.status === 'excused');
    const dateStr = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(rec.takenAt));
    lines.push(`${rec.listName} · ${dateStr}`);
    if (!absent.length && !excused.length) lines.push('+');
    else {
      absent.forEach((e) => lines.push(`- ${e.firstName} ${e.lastName}`.trim()));
      excused.forEach((e) => lines.push(`i ${e.firstName} ${e.lastName}`.trim()));
    }
    lines.push('');
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard) await navigator.clipboard.writeText(lines.join('\n').trim());
  toast(`${records.length} yoklama WhatsApp için kopyalandı.`);
}

export async function handleHistoryFilterAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  const lists = context.getState().classes.lists || [];

  if (await handleExcusedFlowAction(action, ds, context, () => { flowStep = 'home'; })) return true;
  if (await handleParentNotifyAction(action, ds, context)) return true;

  if (action === 'history-copy-today-absent') {
    const todayRecs = filterHistoryRecords(context.getState().history.records, {
      datePreset: 'today', customStart: '', customEnd: '', selectedGroupId: 'all'
    });
    if (!todayRecs.length) { toast('Bugün alınmış yoklama kaydı yok.'); return true; }
    await copyFilteredWhatsAppSummary(todayRecs, context);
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
    const fmt = ds.format;

    if (fmt === 'blank-pdf') {
      if (filterState.selectedGroupId !== 'all') {
        const grpList = state.classes.lists.find((l) => l.id === filterState.selectedGroupId);
        if (grpList) { const { downloadClassBlankPdf } = await import('./pdf-backup'); await downloadClassBlankPdf(grpList); return true; }
      }
      if (!matching.length && state.classes.lists.length > 0) {
        const { downloadClassBlankPdf } = await import('./pdf-backup'); await downloadClassBlankPdf(state.classes.lists[0]!); return true;
      }
      const { downloadMasterBlankPdf } = await import('./pdf-backup');
      await downloadMasterBlankPdf(matching, 'Yedek-Yoklama', context);
      return true;
    }

    if (!matching.length) { toast('Seçili filtrede indirilecek yoklama kaydı bulunamadı.'); return true; }

    if (fmt === 'class-pdf') {
      const targetListId = filterState.selectedGroupId !== 'all' ? filterState.selectedGroupId : matching[0]?.listId || '';
      const { downloadAllClassPdf } = await import('./pdf-class');
      await downloadAllClassPdf(targetListId, context);
      return true;
    }
    if (fmt === 'day-pdf') {
      const { downloadDayPdf } = await import('./pdf-day');
      await downloadDayPdf(dayKey(matching[0]!.takenAt), context);
      return true;
    }
    const label = filterState.datePreset === 'today' ? 'Bugün' : 'Genel-Cizelge';
    if (fmt === 'pdf') { const { downloadMasterRangePdf } = await import('./pdf-master'); await downloadMasterRangePdf(matching, label, context); }
    else if (fmt === 'csv') await downloadAttendanceCsv(matching, label, context);
    else if (fmt === 'whatsapp') await copyFilteredWhatsAppSummary(matching, context);
    return true;
  }

  if (await handleAbsenceSummaryAction(action, ds, context)) return true;

  return false;
}
