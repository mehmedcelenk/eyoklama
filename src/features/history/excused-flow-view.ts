/**
 * 3-Step `İzinli Ver` Flow (Zero Past Editing — Future/Today Excused Schedules)
 * 1. "Kim izinli?" (search & tap student)
 * 2. "Kaç gün izinli?" (1..5 cards)
 * 3. "Hangi gün(ler)?" (1 day -> Bugün / Yarın / Tarih Seç; 2+ days -> Multi-select pills + calendar)
 */

import { saveNotebooks } from '../../data/storage/local-storage';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { addDaysLocal, toLocalDateStr, upsertExcusedSchedule } from '../../data/models/excused';
import type { FeatureContext, NotebookMeta } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

type ExcusedStep = 'student' | 'days' | 'dates';

const TR_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const TR_DAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];

const state = {
  step: 'student' as ExcusedStep,
  searchQuery: '',
  studentNo: '',
  fullName: '',
  groupId: '',
  groupName: '',
  dayCount: 1,
  showCalendar: false,
  selectedDates: new Set<string>(),
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth(),
  isSaving: false
};

export function resetExcusedFlow(): void {
  const now = new Date();
  state.step = 'student';
  state.searchQuery = '';
  state.studentNo = '';
  state.fullName = '';
  state.groupId = '';
  state.groupName = '';
  state.dayCount = 1;
  state.showCalendar = false;
  state.selectedDates = new Set<string>();
  state.viewYear = now.getFullYear();
  state.viewMonth = now.getMonth();
  state.isSaving = false;
}

export function stepBackExcusedFlow(): boolean {
  if (state.step === 'dates') {
    state.step = 'days';
    state.showCalendar = false;
    state.selectedDates.clear();
    return true;
  }
  if (state.step === 'days') {
    state.step = 'student';
    return true;
  }
  return false;
}

export function handleExcusedSearchInput(inputEl: HTMLInputElement, context: FeatureContext): void {
  state.searchQuery = inputEl.value;
  const cursor = inputEl.selectionStart ?? inputEl.value.length;
  void context.refresh().then(() => {
    const next = document.getElementById('excusedStudentSearchInput') as HTMLInputElement | null;
    if (next) {
      next.focus();
      next.setSelectionRange(cursor, cursor);
    }
  });
}

function renderMultiCalendarHtml(todayStr: string): string {
  const firstOfMonth = new Date(state.viewYear, state.viewMonth, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
  const cells: string[] = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push('<span class="dtp-cell empty" aria-hidden="true"></span>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const ds = `${state.viewYear}-${String(state.viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isPast = ds < todayStr;
    const isSel = state.selectedDates.has(ds);
    const isToday = ds === todayStr;
    const cls = ['dtp-cell', 'dtp-day', isSel ? 'selected' : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
    cells.push(
      `<button type="button" class="${cls}" data-action="excused-toggle-date" data-date="${ds}" ${isPast ? 'disabled style="opacity:0.25"' : ''} aria-pressed="${isSel}">${day}</button>`
    );
  }

  return `
    <div class="dtp-panel">
      <div class="dtp-head" style="justify-content:center">
        <div class="dtp-nav">
          <button type="button" class="dtp-nav-btn" data-action="excused-cal-prev" aria-label="Önceki ay">‹</button>
          <span class="dtp-month-label">${TR_MONTHS[state.viewMonth]} ${state.viewYear}</span>
          <button type="button" class="dtp-nav-btn" data-action="excused-cal-next" aria-label="Sonraki ay">›</button>
        </div>
      </div>
      <div class="dtp-weekdays" aria-hidden="true">${TR_DAYS.map((d) => `<span>${d}</span>`).join('')}</div>
      <div class="dtp-grid">${cells.join('')}</div>
    </div>
  `;
}

export function renderExcusedFlowHtml(context: FeatureContext): string {
  const groups = context.getState().classes.groups || [];

  if (state.step === 'student') {
    const q = state.searchQuery.trim().toLocaleLowerCase('tr-TR');
    const items: Array<{ studentNo: string; fullName: string; groupId: string; groupName: string }> = [];
    for (const g of groups) {
      for (const s of g.students) {
        if (s.status !== 'aktif') continue;
        if (!q || s.fullName.toLocaleLowerCase('tr-TR').includes(q) || g.name.toLocaleLowerCase('tr-TR').includes(q)) {
          items.push({ studentNo: s.studentNo, fullName: s.fullName, groupId: g.yoklamaId, groupName: g.name });
        }
      }
    }
    const visible = items.slice(0, 40);
    return `
      <div class="stack wizard-focus-stage" style="gap:12px">
        <h2 class="wizard-hero-question" style="margin:0">Kim izinli?</h2>
        <input type="search" id="excusedStudentSearchInput" value="${escapeHtml(state.searchQuery)}" placeholder="Öğrenci adı yaz..." aria-label="Öğrenci ara" autocomplete="off" />
        <div class="ios-settings-group">
          ${visible.length
            ? visible.map((it) => `
              <button type="button" class="ios-list-row" data-action="excused-pick-student" data-student-no="${escapeHtml(it.studentNo)}" data-full-name="${escapeHtml(it.fullName)}" data-group-id="${escapeHtml(it.groupId)}" data-group-name="${escapeHtml(it.groupName)}">
                <div class="ios-list-row-copy">
                  <span class="ios-list-row-title">${escapeHtml(it.fullName)}</span>
                  <span class="ios-list-row-sub">${escapeHtml(it.groupName)}</span>
                </div>
                <span class="ios-chevron" aria-hidden="true">›</span>
              </button>
            `).join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Öğrenci bulunamadı.</span></div>'}
        </div>
      </div>
    `;
  }

  if (state.step === 'days') {
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${escapeHtml(state.fullName)} · ${escapeHtml(state.groupName)}</span>
          <h2 class="wizard-hero-question" style="margin:0">Kaç gün izinli?</h2>
        </div>
        <div class="ios-settings-group">
          ${[1, 2, 3, 4, 5].map((n) => `
            <button type="button" class="ios-list-row" data-action="excused-pick-days" data-days="${n}">
              <span class="ios-list-row-title">${n} Gün</span>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  const todayStr = toLocalDateStr();
  const tomorrowStr = addDaysLocal(1);
  const isSingle = state.dayCount === 1;
  const selCount = state.selectedDates.size;

  if (isSingle && !state.showCalendar) {
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${escapeHtml(state.fullName)} · 1 Gün</span>
          <h2 class="wizard-hero-question" style="margin:0">Hangi gün izinli?</h2>
        </div>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="excused-pick-single-save" data-date="${todayStr}" ${state.isSaving ? 'disabled' : ''}>
            <span class="ios-list-row-title">Bugün</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="excused-pick-single-save" data-date="${tomorrowStr}" ${state.isSaving ? 'disabled' : ''}>
            <span class="ios-list-row-title">Yarın</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="excused-open-calendar">
            <span class="ios-list-row-title">Tarih Seç</span>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage" style="gap:12px">
      <div class="stack" style="gap:4px">
        <span class="onboarding-eyebrow">${escapeHtml(state.fullName)} · ${selCount} / ${state.dayCount} gün seçildi</span>
        <h2 class="wizard-hero-question" style="margin:0">${isSingle ? 'Tarih seç' : `Hangi ${state.dayCount} gün izinli?`}</h2>
      </div>
      <div class="row" style="gap:8px">
        <button type="button" class="ops-pill ${state.selectedDates.has(todayStr) ? 'active' : ''}" data-action="excused-toggle-date" data-date="${todayStr}">Bugün</button>
        <button type="button" class="ops-pill ${state.selectedDates.has(tomorrowStr) ? 'active' : ''}" data-action="excused-toggle-date" data-date="${tomorrowStr}">Yarın</button>
      </div>
      ${renderMultiCalendarHtml(todayStr)}
      <button type="button" class="btn wizard-primary-cta ${state.isSaving ? 'loading' : ''}" data-action="excused-save-selected" ${selCount === 0 || state.isSaving ? 'disabled' : ''}>
        ${state.isSaving ? 'Kaydediliyor…' : `✓ Kaydet (${selCount} gün)`}
      </button>
    </div>
  `;
}

async function persistExcusedDates(dates: string[], context: FeatureContext, onDone: () => void): Promise<void> {
  const appState = context.getState();
  const notebooks = appState.classes.notebooks || [];
  const activeId = appState.classes.activeNotebookId || notebooks[0]?.fileId || '';
  const activeNb = notebooks.find((n) => n.fileId === activeId);
  if (!activeNb) { toast('Aktif defter bulunamadı.'); return; }

  state.isSaving = true;
  await context.refresh();
  try {
    const updatedSchedules = upsertExcusedSchedule(activeNb.meta?.excusedSchedules, {
      studentNo: state.studentNo,
      fullName: state.fullName,
      groupId: state.groupId,
      dates
    });
    const updatedMeta: NotebookMeta = {
      notebookName: activeNb.meta?.notebookName || activeNb.name,
      version: activeNb.meta?.version ?? 4,
      sortMode: activeNb.meta?.sortMode || 'kaynak_sira',
      courseTags: activeNb.meta?.courseTags || [],
      requireCourseNote: activeNb.meta?.requireCourseNote,
      sourceMapping: activeNb.meta?.sourceMapping,
      createdAt: activeNb.meta?.createdAt || new Date().toISOString(),
      excusedSchedules: updatedSchedules
    };
    await writeNotebookMetadata(appState.session.accessToken, activeNb.fileId, updatedMeta);
    const nextNotebooks = notebooks.map((n) => (n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n));
    saveNotebooks(nextNotebooks);
    context.setState({ classes: { notebooks: nextNotebooks } });
    toast(`${state.fullName} — ${dates.length} gün izinli kaydedildi.`);
    resetExcusedFlow();
    onDone();
  } catch (err) {
    state.isSaving = false;
    toast(err instanceof Error ? err.message : 'İzin kaydedilemedi.', 'err');
  }
  await context.refresh();
}

export async function handleExcusedFlowAction(
  action: string,
  ds: DOMStringMap,
  context: FeatureContext,
  onDone: () => void
): Promise<boolean> {
  if (action === 'excused-pick-student' && ds.studentNo && ds.groupId) {
    state.studentNo = ds.studentNo;
    state.fullName = ds.fullName || '';
    state.groupId = ds.groupId;
    state.groupName = ds.groupName || '';
    state.step = 'days';
    await context.refresh();
    return true;
  }
  if (action === 'excused-pick-days' && ds.days) {
    state.dayCount = Math.max(1, Number.parseInt(ds.days, 10) || 1);
    state.selectedDates.clear();
    state.showCalendar = state.dayCount >= 2;
    state.step = 'dates';
    await context.refresh();
    return true;
  }
  if (action === 'excused-open-calendar') {
    state.showCalendar = true;
    await context.refresh();
    return true;
  }
  if (action === 'excused-cal-prev' || action === 'excused-cal-next') {
    const next = new Date(state.viewYear, state.viewMonth + (action === 'excused-cal-prev' ? -1 : 1), 1);
    state.viewYear = next.getFullYear();
    state.viewMonth = next.getMonth();
    await context.refresh();
    return true;
  }
  if (action === 'excused-pick-single-save' && ds.date) {
    await persistExcusedDates([ds.date], context, onDone);
    return true;
  }
  if (action === 'excused-toggle-date' && ds.date) {
    if (state.selectedDates.has(ds.date)) {
      state.selectedDates.delete(ds.date);
    } else {
      if (state.dayCount === 1) state.selectedDates.clear();
      if (state.selectedDates.size >= state.dayCount) {
        toast(`En fazla ${state.dayCount} gün seçebilirsiniz.`);
        return true;
      }
      state.selectedDates.add(ds.date);
    }
    await context.refresh();
    return true;
  }
  if (action === 'excused-save-selected') {
    if (!state.selectedDates.size) return true;
    await persistExcusedDates([...state.selectedDates].sort(), context, onDone);
    return true;
  }
  return false;
}
