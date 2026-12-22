import { escapeHtml } from '../../shared/sanitization';

export type ExportDatePreset = 'all' | 'today' | 'week' | 'month' | 'custom';

export function renderReportPeriodHtml(): string {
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

export function renderReportClassHtml(lists: { id: string; name: string }[], isBlank: boolean): string {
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
