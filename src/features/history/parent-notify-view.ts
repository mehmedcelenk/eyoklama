/**
 * Step-by-Step `Veli Bilgilendir` Flow (Zero Friction, Zero Server Storage)
 * Parent phone numbers are stored exclusively inside the institution's own Google Sheet (`_eYoklamaMeta`).
 */

import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import type { FeatureContext, NotebookMeta } from '../../data/models/types';
import { saveNotebooks } from '../../data/storage/local-storage';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';
import {
  buildParentNotifyMessage,
  normalizeTrWaPhone,
  type NotifyDatePreset,
  type ParentMessageStyle
} from './parent-notify-format';

import { renderGroupFilterChipsHtml } from './history-home-menus';
export { buildParentNotifyMessage, type NotifyDatePreset, type ParentMessageStyle };

type NotifyStep = 'mode' | 'student' | 'period' | 'style' | 'preview';

const state = {
  step: 'mode' as NotifyStep,
  searchQuery: '',
  filterGroupId: '',
  studentNo: '',
  fullName: '',
  groupId: '',
  groupName: '',
  period: 'month' as NotifyDatePreset,
  style: 'summary' as ParentMessageStyle
};

export function resetParentNotifyFlow(): void {
  state.step = 'mode';
  state.searchQuery = '';
  state.filterGroupId = '';
  state.studentNo = '';
  state.fullName = '';
  state.groupId = '';
  state.groupName = '';
  state.period = 'month';
  state.style = 'summary';
}

export function stepBackParentNotifyFlow(): boolean {
  if (state.step === 'preview') { state.step = 'style'; return true; }
  if (state.step === 'style') { state.step = 'period'; return true; }
  if (state.step === 'period') { state.step = 'student'; return true; }
  if (state.step === 'student') { state.step = 'mode'; return true; }
  return false;
}

export function handleParentNotifySearchInput(inputEl: HTMLInputElement, context: FeatureContext): void {
  state.searchQuery = inputEl.value;
  const cursor = inputEl.selectionStart ?? inputEl.value.length;
  void context.refresh().then(() => {
    const next = document.getElementById('parentNotifySearchInput') as HTMLInputElement | null;
    if (next) { next.focus(); next.setSelectionRange(cursor, cursor); }
  });
}

export function renderParentNotifyFlowHtml(context: FeatureContext): string {
  const appState = context.getState();

  if (state.step === 'mode') {
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <h2 class="wizard-hero-question" style="margin:0">Nasıl bilgilendirmek istersin?</h2>
        <div class="ios-option-list" style="gap:10px">
          <button type="button" class="ios-option-card" data-action="parent-mode-single">
            <div class="ios-option-copy">
              <strong class="ios-option-title">Tek Tek Bilgilendir</strong>
              <span class="ios-option-sub">Öğrenci seç, hazır WhatsApp mesajını kopyala veya gönder</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-option-card" style="opacity:0.72" data-action="open-quote">
            <div class="ios-option-copy">
              <strong class="ios-option-title" style="display:inline-flex;align-items:center;gap:8px">
                <span>🔒 Toplu Bilgilendir</span>
                <span class="smart-col-badge">Kurumsal</span>
              </strong>
              <span class="ios-option-sub">Gelmeyen tüm öğrencilerin velilerine tek tıkla otomatik WhatsApp gönder</span>
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  if (state.step === 'student') {
    const q = state.searchQuery.trim().toLocaleLowerCase('tr-TR');
    const seen = new Set<string>();
    const items: Array<{ studentNo: string; fullName: string; groupId: string; groupName: string }> = [];
    for (const g of appState.classes.groups || []) {
      if (state.filterGroupId && g.yoklamaId !== state.filterGroupId) continue;
      for (const s of g.students) {
        if (s.status !== 'aktif') continue;
        const dedup = `${s.studentNo}::${s.fullName.toLocaleLowerCase('tr-TR')}`;
        if (seen.has(dedup)) continue;
        if (!q || s.fullName.toLocaleLowerCase('tr-TR').includes(q) || g.name.toLocaleLowerCase('tr-TR').includes(q)) {
          seen.add(dedup);
          items.push({ studentNo: s.studentNo, fullName: s.fullName, groupId: g.yoklamaId, groupName: g.name });
        }
      }
    }
    const visible = items.slice(0, 40);
    return `
      <div class="stack wizard-focus-stage" style="gap:12px">
        <h2 class="wizard-hero-question" style="margin:0">Hangi öğrencinin velisi?</h2>
        <input type="search" id="parentNotifySearchInput" class="clean-search-input" value="${escapeHtml(state.searchQuery)}" placeholder="Öğrenci adı yaz..." aria-label="Öğrenci ara" autocomplete="off" />
        ${renderGroupFilterChipsHtml(appState.classes.groups || [], state.filterGroupId, 'parent-filter-group')}
        <div class="ios-settings-group hide-scrollbar" style="max-height:50vh;overflow-y:auto">
          ${visible.length
            ? visible.map((it) => `
              <button type="button" class="ios-list-row" data-action="parent-pick-student" data-student-no="${escapeHtml(it.studentNo)}" data-full-name="${escapeHtml(it.fullName)}" data-group-id="${escapeHtml(it.groupId)}" data-group-name="${escapeHtml(it.groupName)}">
                <div class="ios-list-row-copy"><span class="ios-list-row-title">${escapeHtml(it.fullName)}</span><span class="ios-list-row-sub">${escapeHtml(it.groupName)}</span></div>
                <span class="ios-chevron" aria-hidden="true">›</span>
              </button>`).join('')
            : '<div class="ios-settings-row"><span class="muted tiny">Öğrenci bulunamadı.</span></div>'}
        </div>
      </div>
    `;
  }

  if (state.step === 'period') {
    const items: Array<{ id: NotifyDatePreset; title: string }> = [
      { id: 'today', title: 'Bugün' }, { id: 'week', title: 'Bu Hafta' },
      { id: 'month', title: 'Bu Ay' }, { id: 'all', title: 'Tüm Dönem' }
    ];
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${escapeHtml(state.fullName)}</span>
          <h2 class="wizard-hero-question" style="margin:0">Hangi dönem?</h2>
        </div>
        <div class="ios-settings-group">
          ${items.map((p) => `<button type="button" class="ios-list-row" data-action="parent-pick-period" data-preset="${p.id}"><span class="ios-list-row-title">${p.title}</span><span class="ios-chevron" aria-hidden="true">›</span></button>`).join('')}
        </div>
      </div>
    `;
  }

  if (state.step === 'style') {
    return `
      <div class="stack wizard-focus-stage" style="gap:14px">
        <div class="stack" style="gap:4px">
          <span class="onboarding-eyebrow">${escapeHtml(state.fullName)}</span>
          <h2 class="wizard-hero-question" style="margin:0">Nasıl yazılsın?</h2>
        </div>
        <div class="ios-settings-group">
          <button type="button" class="ios-list-row" data-action="parent-pick-style" data-style="summary">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Kısa Özet (Sadece Adet)</span><span class="ios-list-row-sub">Örn: "3 derse katılmamıştır"</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="parent-pick-style" data-style="absent-details">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Gelmediği Tarih ve Dersler</span><span class="ios-list-row-sub">Hangi gün hangi derse gelmediği listelenir</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="ios-list-row" data-action="parent-pick-style" data-style="full">
            <div class="ios-list-row-copy"><span class="ios-list-row-title">Tam Özet (Geldiği + Gelmediği)</span><span class="ios-list-row-sub">Tüm dersler +, -, i olarak listelenir</span></div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  const msg = buildParentNotifyMessage({
    fullName: state.fullName, studentNo: state.studentNo, period: state.period,
    style: state.style, records: appState.history.records || []
  });
  const notebooks = appState.classes.notebooks || [];
  const activeNb = notebooks.find((n) => n.fileId === (appState.classes.activeNotebookId || notebooks[0]?.fileId));
  const phoneKey = state.studentNo || state.fullName.toLocaleLowerCase('tr-TR');
  const savedPhone = activeNb?.meta?.parentPhones?.[phoneKey] || '';

  return `
    <div class="stack wizard-focus-stage" style="gap:14px">
      <div class="stack" style="gap:4px">
        <span class="onboarding-eyebrow">WhatsApp'a Göndermeye Hazır</span>
        <h2 class="wizard-hero-question" style="margin:0">Veli Mesajı</h2>
      </div>
      <div class="ios-preview-card" style="white-space:pre-wrap;font-size:0.88rem;line-height:1.5">${escapeHtml(msg)}</div>
      ${
        savedPhone
          ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <button type="button" class="btn secondary" data-action="parent-copy-message">Kopyala</button>
              <button type="button" class="btn" data-action="parent-send-whatsapp">WhatsApp'ta Aç</button>
            </div>`
          : `<div class="stack" style="gap:10px">
              <input type="tel" id="parentPhoneInput" class="clean-search-input" placeholder="Veli telefon no (05xx...)" aria-label="Veli telefon numarası" autocomplete="tel" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                <button type="button" class="btn secondary" data-action="parent-copy-message">Kopyala</button>
                <button type="button" class="btn" data-action="parent-save-and-whatsapp">WhatsApp'ta Aç</button>
              </div>
            </div>`
      }
    </div>
  `;
}

export async function handleParentNotifyAction(action: string, ds: DOMStringMap, context: FeatureContext): Promise<boolean> {
  if (action === 'parent-mode-single') {
    state.step = 'student';
    await context.refresh();
    return true;
  }
  if (action === 'parent-filter-group' && ds.groupId) {
    state.filterGroupId = state.filterGroupId === ds.groupId ? '' : ds.groupId;
    await context.refresh();
    return true;
  }
  if (action === 'parent-pick-student' && ds.fullName) {
    state.studentNo = ds.studentNo || '';
    state.fullName = ds.fullName;
    state.groupId = ds.groupId || '';
    state.groupName = ds.groupName || '';
    state.step = 'period';
    await context.refresh();
    return true;
  }
  if (action === 'parent-pick-period' && ds.preset) {
    state.period = ds.preset as NotifyDatePreset;
    state.step = 'style';
    await context.refresh();
    return true;
  }
  if (action === 'parent-pick-style' && ds.style) {
    state.style = ds.style as ParentMessageStyle;
    state.step = 'preview';
    await context.refresh();
    return true;
  }
  if (action === 'parent-copy-message') {
    const msg = buildParentNotifyMessage({
      fullName: state.fullName, studentNo: state.studentNo, period: state.period,
      style: state.style, records: context.getState().history.records || []
    });
    if (typeof navigator !== 'undefined' && navigator.clipboard) await navigator.clipboard.writeText(msg);
    toast('Veli mesajı kopyalandı.');
    return true;
  }
  if (action === 'parent-send-whatsapp' || action === 'parent-save-and-whatsapp') {
    const appState = context.getState();
    const notebooks = appState.classes.notebooks || [];
    const activeNb = notebooks.find((n) => n.fileId === (appState.classes.activeNotebookId || notebooks[0]?.fileId));
    const phoneKey = state.studentNo || state.fullName.toLocaleLowerCase('tr-TR');
    const inputEl = document.getElementById('parentPhoneInput') as HTMLInputElement | null;
    const rawPhone = action === 'parent-save-and-whatsapp' ? (inputEl?.value.trim() || '') : (activeNb?.meta?.parentPhones?.[phoneKey] || '');
    const waPhone = normalizeTrWaPhone(rawPhone);
    if (!waPhone) { toast('Geçerli bir veli telefon numarası girin (05xx...).', 'err'); return true; }

    if (action === 'parent-save-and-whatsapp' && activeNb) {
      const updatedMeta: NotebookMeta = {
        notebookName: activeNb.meta?.notebookName || activeNb.name, version: activeNb.meta?.version ?? 4,
        sortMode: activeNb.meta?.sortMode || 'kaynak_sira', courseTags: activeNb.meta?.courseTags || [],
        requireCourseNote: activeNb.meta?.requireCourseNote, sourceMapping: activeNb.meta?.sourceMapping,
        excusedSchedules: activeNb.meta?.excusedSchedules, hiddenGroupIds: activeNb.meta?.hiddenGroupIds,
        deletedGroupIds: activeNb.meta?.deletedGroupIds,
        parentPhones: { ...(activeNb.meta?.parentPhones || {}), [phoneKey]: rawPhone },
        createdAt: activeNb.meta?.createdAt || new Date().toISOString()
      };
      try {
        await writeNotebookMetadata(appState.session.accessToken, activeNb.fileId, updatedMeta);
        const nextNotebooks = notebooks.map((n) => (n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n));
        saveNotebooks(nextNotebooks);
        context.setState({ classes: { notebooks: nextNotebooks } });
      } catch { /* still open WhatsApp */ }
    }
    const msg = buildParentNotifyMessage({
      fullName: state.fullName, studentNo: state.studentNo, period: state.period,
      style: state.style, records: appState.history.records || []
    });
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    return true;
  }
  return false;
}
