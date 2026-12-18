import { leaveDuration } from './leave-duration';
/**
 * 3-Step `İzinli Ver` Flow (Multi-Select Students + iOS Wheel Day Picker + Multi-Day Calendar)
 * 1. "Kim izinli?" (multi-select students by default)
 * 2. "Ne kadar izinli?" (iOS-style wheel roller starting at 1)
 * 3. "Hangi gün(ler)?" (1 day -> Bugün / Yarın / Tarih Seç; 2+ days -> Multi-select pills + calendar)
 */

import { renderMultiCalendarHtml } from './leave-calendar';
import { leaveList, saveLeave } from './leave-records';
import type { FeatureContext } from '../../data/models/types';
import { addDaysLocal, toLocalDateStr } from '../../data/models/excused';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

import { renderGroupFilterChipsHtml } from './history-home-menus';
type ExcusedStep = 'student' | 'days' | 'dates';
interface SelectedStudent {
  studentNo: string;
  fullName: string;
  groupId: string;
  groupName: string;
}

const state = {
  step: 'student' as ExcusedStep,
  searchQuery: '',
  filterGroupId: '',
  selectedStudents: new Map<string, SelectedStudent>(),
  dayCount: 1,
  useMinutes: false,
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
  state.filterGroupId = '';
  state.selectedStudents = new Map<string, SelectedStudent>();
  state.dayCount = 1;
  state.useMinutes = false;
  state.showCalendar = false;
  state.selectedDates = new Set<string>();
  state.viewYear = now.getFullYear();
  state.viewMonth = now.getMonth();
  state.isSaving = false;
}

export function stepBackExcusedFlow(): boolean {
  if (state.step === 'dates') { state.step = 'days'; state.showCalendar = false; state.selectedDates.clear(); return true; }
  if (state.step === 'days') { state.step = 'student'; return true; }
  return false;
}

export function handleExcusedSearchInput(inputEl: HTMLInputElement, context: FeatureContext): void {
  state.searchQuery = inputEl.value;
  const cursor = inputEl.selectionStart ?? inputEl.value.length;
  void context.refresh().then(() => {
    const next = document.getElementById('excusedStudentSearchInput') as HTMLInputElement | null;
    if (next) { next.focus(); next.setSelectionRange(cursor, cursor); }
  });
}

function selectedSummaryLabel(): string {
  const arr = [...state.selectedStudents.values()];
  if (arr.length === 1) return `${arr[0]!.fullName} · ${arr[0]!.groupName}`;
  return `${arr.length} öğrenci seçildi`;
}

export function renderExcusedFlowHtml(context: FeatureContext): string {
  const groups = context.getState().classes.groups || [];

  if (state.step === 'student') {
    const q = state.searchQuery.trim().toLocaleLowerCase('tr-TR');
    const items: SelectedStudent[] = [];
    for (const g of groups) {
      if (state.filterGroupId && g.yoklamaId !== state.filterGroupId) continue;
      for (const s of g.students) {
        if (s.status !== 'aktif') continue;
        if (!q || s.fullName.toLocaleLowerCase('tr-TR').includes(q) || g.name.toLocaleLowerCase('tr-TR').includes(q)) {
          items.push({ studentNo: s.studentNo, fullName: s.fullName, groupId: g.yoklamaId, groupName: g.name });
        }
      }
    }
    const visible = items.slice(0, 50);
    const selCount = state.selectedStudents.size;
    return `
      <div class="stack wizard-focus-stage" style="gap:12px">
        <div class="stack" style="gap:4px">
          <h2 class="wizard-hero-question" style="margin:0">Kimler izinli?</h2>
          <p class="muted tiny" style="margin:0">Bir veya birden fazla öğrenci seçebilirsin.</p>
        </div>
        ${leaveList(context)}
        <input type="search" id="excusedStudentSearchInput" class="clean-search-input" value="${escapeHtml(state.searchQuery)}" placeholder="Öğrenci adı yaz..." aria-label="Öğrenci ara" autocomplete="off" />
        ${renderGroupFilterChipsHtml(groups, state.filterGroupId, 'excused-filter-group')}
        <div class="ios-settings-group hide-scrollbar" style="max-height:46vh;overflow-y:auto">
          ${visible.length
            ? visible.map((it) => {
              const key = `${it.groupId}::${it.studentNo}`;
              const isSel = state.selectedStudents.has(key);
              return `
                <button type="button" class="ios-list-row ${isSel ? 'excused-row-selected' : ''}" data-action="excused-toggle-student" data-student-no="${escapeHtml(it.studentNo)}" data-full-name="${escapeHtml(it.fullName)}" data-group-id="${escapeHtml(it.groupId)}" data-group-name="${escapeHtml(it.groupName)}" aria-pressed="${isSel}">
                  <div class="ios-list-row-copy">
                    <span class="ios-list-row-title">${escapeHtml(it.fullName)}</span>
                    <span class="ios-list-row-sub">${escapeHtml(it.groupName)}</span>
                  </div>
                  <span class="excused-check ${isSel ? 'checked' : ''}" aria-hidden="true">${isSel ? '✓' : ''}</span>
                </button>`;
            }).join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Öğrenci bulunamadı.</span></div>'}
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="excused-confirm-students" ${selCount === 0 ? 'disabled' : ''}>
          Devam Et${selCount > 0 ? ` (${selCount} kişi)` : ''}
        </button>
      </div>
    `;
  }

  if (state.step === 'days') return leaveDuration(selectedSummaryLabel(), state);

  const todayStr = toLocalDateStr();
  const tomorrowStr = addDaysLocal(1);
  const isSingle = state.dayCount === 1;
  const selCount = state.selectedDates.size;

  if (isSingle && !state.showCalendar) {
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${escapeHtml(selectedSummaryLabel())} · 1 Gün</span>
          <h2 class="wizard-hero-question" style="margin:0">Hangi gün izinli?</h2>
        </div>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="excused-pick-single-save" data-date="${todayStr}" ${state.isSaving ? 'disabled' : ''}>
            <span class="ios-list-row-title">Bugün</span><span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="excused-pick-single-save" data-date="${tomorrowStr}" ${state.isSaving ? 'disabled' : ''}>
            <span class="ios-list-row-title">Yarın</span><span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="excused-open-calendar">
            <span class="ios-list-row-title">Tarih Seç</span><span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage" style="gap:12px">
      <div class="stack" style="gap:4px">
        <span class="onboarding-eyebrow">${escapeHtml(selectedSummaryLabel())} · ${selCount} / ${state.dayCount} gün</span>
        <h2 class="wizard-hero-question" style="margin:0">${isSingle ? 'Tarih seç' : `Hangi ${state.dayCount} gün izinli?`}</h2>
      </div>
      <div class="row" style="gap:8px">
        <button type="button" class="ops-pill ${state.selectedDates.has(todayStr) ? 'active' : ''}" data-action="excused-toggle-date" data-date="${todayStr}">Bugün</button>
        <button type="button" class="ops-pill ${state.selectedDates.has(tomorrowStr) ? 'active' : ''}" data-action="excused-toggle-date" data-date="${tomorrowStr}">Yarın</button>
      </div>
      ${renderMultiCalendarHtml(todayStr, state)}
      <button type="button" class="btn wizard-primary-cta ${state.isSaving ? 'loading' : ''}" data-action="excused-save-selected" ${selCount === 0 || state.isSaving ? 'disabled' : ''}>
        ${state.isSaving ? 'Kaydediliyor…' : `✓ Kaydet (${selCount} gün)`}
      </button>
    </div>
  `;
}

async function persistExcusedDates(dates: string[], context: FeatureContext, onDone: () => void, minutes = 0): Promise<void> {
  const appState = context.getState();
  const notebooks = appState.classes.notebooks || [];
  const activeId = appState.classes.activeNotebookId || notebooks[0]?.fileId || '';
  const activeNb = notebooks.find((n) => n.fileId === activeId);
  if (!activeNb) { toast('Aktif defter bulunamadı.'); return; }

  const chosen = [...state.selectedStudents.values()];
  if (!chosen.length) return;

  state.isSaving = true;
  await context.refresh();
  try {
    await saveLeave(context, chosen, dates, minutes);
    toast(`${chosen.length === 1 ? chosen[0]!.fullName : `${chosen.length} öğrenci`} — ${minutes ? minutes + ' dakika' : dates.length + ' gün'} izinli kaydedildi.`);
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
  if (action === 'leave-unit') {
    state.useMinutes = ds.unit === '1';
    await context.refresh();
    return true;
  }
  if (action === 'minute-step') {
    const input = document.querySelector<HTMLInputElement>('#leaveMinutes');
    if (input) input.valueAsNumber = Math.max(1, Math.min(1440, (input.valueAsNumber || 0) + Number(ds.delta)));
    return true;
  }
  if (action === 'excused-minutes' && state.step === 'days' && !state.isSaving) {
    const minutes = document.querySelector<HTMLInputElement>('#leaveMinutes')?.valueAsNumber || 0;
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) toast('1–1440 dakika girin.', 'err');
    else await persistExcusedDates([], context, onDone, minutes);
    return true;
  }
  if (action === 'excused-filter-group' && ds.groupId) { state.filterGroupId = state.filterGroupId === ds.groupId ? '' : ds.groupId; await context.refresh(); return true; }
  if (action === 'excused-toggle-student' && ds.studentNo && ds.groupId) {
    const key = `${ds.groupId}::${ds.studentNo}`;
    if (state.selectedStudents.has(key)) state.selectedStudents.delete(key);
    else state.selectedStudents.set(key, { studentNo: ds.studentNo, fullName: ds.fullName || '', groupId: ds.groupId, groupName: ds.groupName || '' });
    await context.refresh();
    return true;
  }
  if (action === 'excused-confirm-students') { if (!state.selectedStudents.size) return true; state.step = 'days'; await context.refresh(); return true; }
  if (action === 'excused-step-days' && ds.delta) {
    state.dayCount = Math.min(30, Math.max(1, state.dayCount + Number.parseInt(ds.delta, 10)));
    await context.refresh();
    return true;
  }
  if (action === 'excused-set-day-count' && ds.days) {
    state.dayCount = Math.min(30, Math.max(1, Number.parseInt(ds.days, 10) || 1));
    await context.refresh();
    return true;
  }
  if (action === 'excused-confirm-days') {
    state.selectedDates.clear();
    state.showCalendar = state.dayCount >= 2;
    state.step = 'dates';
    await context.refresh();
    return true;
  }
  if (action === 'excused-open-calendar') { state.showCalendar = true; await context.refresh(); return true; }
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
    if (state.selectedDates.has(ds.date)) state.selectedDates.delete(ds.date);
    else {
      if (state.dayCount === 1) state.selectedDates.clear();
      if (state.selectedDates.size >= state.dayCount) { toast(`En fazla ${state.dayCount} gün seçebilirsiniz.`); return true; }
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
