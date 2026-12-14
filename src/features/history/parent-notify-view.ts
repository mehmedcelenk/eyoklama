/**
 * Step-by-Step `Veli Bilgilendir` Flow (Zero Friction, Zero Backend)
 * 1. "Hangi öğrenci?" (search & tap)
 * 2. "Hangi dönem?" (Bugün / Bu Hafta / Bu Ay / Tüm Dönem)
 * 3. "Nasıl yazılsın?" (Kısa Özet / Gelmediği Tarih-Dersler / Tam Özet)
 * 4. Ready message preview + 1-tap Copy for WhatsApp
 */

import type { AttendanceRecord, FeatureContext } from '../../data/models/types';
import { dayKey } from '../../shared/date';
import { escapeHtml } from '../../shared/sanitization';
import { toast } from '../../shared/toast';

type NotifyStep = 'student' | 'period' | 'style' | 'preview';
export type NotifyDatePreset = 'all' | 'today' | 'week' | 'month';
export type ParentMessageStyle = 'summary' | 'absent-details' | 'full';

const PERIOD_LABELS: Record<NotifyDatePreset, string> = {
  today: 'bugün',
  week: 'bu hafta',
  month: 'bu ay',
  all: 'bu dönem'
};

const state = {
  step: 'student' as NotifyStep,
  searchQuery: '',
  studentNo: '',
  fullName: '',
  groupId: '',
  groupName: '',
  period: 'month' as NotifyDatePreset,
  style: 'summary' as ParentMessageStyle
};

export function resetParentNotifyFlow(): void {
  state.step = 'student';
  state.searchQuery = '';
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

function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
}

function filterByPreset(records: AttendanceRecord[], preset: NotifyDatePreset, now = new Date()): AttendanceRecord[] {
  if (preset === 'all') return records;
  const todayStr = dayKey(now.toISOString());
  if (preset === 'today') return records.filter((r) => dayKey(r.takenAt) === todayStr);
  if (preset === 'month') return records.filter((r) => dayKey(r.takenAt).startsWith(todayStr.slice(0, 7)));
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  startOfWeek.setHours(0, 0, 0, 0);
  const weekStartStr = dayKey(startOfWeek.toISOString());
  return records.filter((r) => { const d = dayKey(r.takenAt); return d >= weekStartStr && d <= todayStr; });
}

export function buildParentNotifyMessage(params: {
  fullName: string;
  studentNo: string;
  period: NotifyDatePreset;
  style: ParentMessageStyle;
  records: AttendanceRecord[];
}): string {
  const { fullName, studentNo, period, style, records } = params;
  const periodWord = PERIOD_LABELS[period] || 'bu dönem';
  const filtered = filterByPreset(records, period);

  const matched: Array<{ date: string; group: string; status: 'present' | 'absent' | 'excused' }> = [];
  const normName = fullName.trim().toLocaleLowerCase('tr-TR');

  for (const rec of filtered) {
    const entry = (rec.entries || []).find(
      (e) =>
        (studentNo && e.studentId === studentNo) ||
        `${e.firstName} ${e.lastName}`.trim().toLocaleLowerCase('tr-TR') === normName
    );
    if (entry) {
      matched.push({ date: formatShortDate(rec.takenAt), group: rec.listName, status: entry.status });
    }
  }

  const present = matched.filter((m) => m.status === 'present');
  const absent = matched.filter((m) => m.status === 'absent');
  const excused = matched.filter((m) => m.status === 'excused');

  if (!matched.length) {
    return `Sayın veli, ${fullName} için ${periodWord} kayıtlı yoklama bulunmamaktadır.`;
  }

  if (style === 'summary') {
    if (!absent.length && !excused.length) {
      return `Sayın veli, ${fullName} ${periodWord} yapılan ${present.length} dersin tamamına katılmıştır.`;
    }
    const excPart = excused.length ? ` (${excused.length} izinli)` : '';
    return `Sayın veli, ${fullName} ${periodWord} yapılan ${matched.length} dersten ${absent.length} derse katılmamıştır${excPart}.`;
  }

  if (style === 'absent-details') {
    if (!absent.length && !excused.length) {
      return `Sayın veli, ${fullName} ${periodWord} tüm derslere (${present.length} ders) eksiksiz katılmıştır.`;
    }
    const lines = [`Sayın veli, ${fullName} öğrencimizin ${periodWord} devamsızlık bilgisi:`];
    if (absent.length) {
      lines.push('', `Katılmadığı dersler (${absent.length}):`);
      absent.forEach((m) => lines.push(`- ${m.date} · ${m.group}`));
    }
    if (excused.length) {
      lines.push('', `İzinli olduğu dersler (${excused.length}):`);
      excused.forEach((m) => lines.push(`i ${m.date} · ${m.group}`));
    }
    return lines.join('\n');
  }

  const lines = [
    `Sayın veli, ${fullName} öğrencimizin ${periodWord} yoklama özeti:`,
    `Katıldığı: ${present.length} · Katılmadığı: ${absent.length}${excused.length ? ` · İzinli: ${excused.length}` : ''}`,
    ''
  ];
  matched.forEach((m) => {
    const sym = m.status === 'present' ? '+' : m.status === 'excused' ? 'i' : '-';
    lines.push(`${sym} ${m.date} · ${m.group}`);
  });
  return lines.join('\n');
}

export function renderParentNotifyFlowHtml(context: FeatureContext): string {
  const appState = context.getState();

  if (state.step === 'student') {
    const q = state.searchQuery.trim().toLocaleLowerCase('tr-TR');
    const seen = new Set<string>();
    const items: Array<{ studentNo: string; fullName: string; groupId: string; groupName: string }> = [];
    for (const g of appState.classes.groups || []) {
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
      { id: 'today', title: 'Bugün' },
      { id: 'week', title: 'Bu Hafta' },
      { id: 'month', title: 'Bu Ay' },
      { id: 'all', title: 'Tüm Dönem' }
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
    fullName: state.fullName,
    studentNo: state.studentNo,
    period: state.period,
    style: state.style,
    records: appState.history.records || []
  });

  return `
    <div class="stack wizard-focus-stage" style="gap:14px">
      <div class="stack" style="gap:4px">
        <span class="onboarding-eyebrow">WhatsApp'a Yapıştırmaya Hazır</span>
        <h2 class="wizard-hero-question" style="margin:0">Veli Mesajı</h2>
      </div>
      <div class="ios-preview-card" style="white-space:pre-wrap;font-size:0.88rem;line-height:1.5">${escapeHtml(msg)}</div>
      <button type="button" class="btn wizard-primary-cta" data-action="parent-copy-message">Kopyala</button>
    </div>
  `;
}

export async function handleParentNotifyAction(
  action: string,
  ds: DOMStringMap,
  context: FeatureContext
): Promise<boolean> {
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
      fullName: state.fullName,
      studentNo: state.studentNo,
      period: state.period,
      style: state.style,
      records: context.getState().history.records || []
    });
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(msg);
    }
    toast('Veli mesajı kopyalandı.');
    return true;
  }
  return false;
}
