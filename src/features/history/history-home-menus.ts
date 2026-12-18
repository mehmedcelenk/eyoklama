/**
 * Categorized Step-by-Step Menus for `İşlemler` (`Çıktı Al`)
 * 3 top-level items: İzinli Ver (direct), Devamsızlık, Çıktı & Belge.
 */

import { copyRow } from './copy';
import { escapeHtml } from '../../shared/sanitization';

function badgeHtml(count: number): string {
  if (count <= 0) return '';
  return `<span style="display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:var(--red);color:#fff;font-size:11px;font-weight:800;margin-right:4px">${count}</span>`;
}

export function menuRow(targetStep: string, title: string, sub: string, action = 'history-flow-go', badge = 0): string {
  const copy = action.startsWith('history-copy-');
  const button = `
    <button type="button" class="ios-list-row" data-action="${action}" ${targetStep ? `data-step="${targetStep}"` : ''}>
      <div class="ios-list-row-copy">
        <span class="ios-list-row-title">${escapeHtml(title)}</span>
        <span class="ios-list-row-sub">${escapeHtml(sub)}</span>
      </div>
      ${copy ? '' : `<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
        ${badgeHtml(badge)}
        <span class="ios-chevron" aria-hidden="true">›</span>
      </div>`}
    </button>`;
  return copy ? copyRow(button) : button;
}

export function renderHistoryHomeHtml(totalRecords: number, unseenPatterns: number, canEdit = false): string {
  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Ne yapmak istiyorsun?</h2>
      <div class="ios-settings-group">
        ${menuRow('excused', 'İzinli Ver', 'Bugün veya gelecek günler için öğrenciyi izinli işaretle')}
        ${menuRow('cat-absence', 'Devamsızlık', totalRecords ? `Gelmeyenler, düzenli devamsızlıklar, veli ve ${totalRecords} kayıt` : 'Gelmeyenler, düzenli devamsızlıklar ve veli bilgilendirme', 'history-flow-go', unseenPatterns)}
        ${menuRow('cat-export', 'Çıktı & Belge', 'PDF, Excel raporu veya kağıt yedek liste indir')}
        ${canEdit ? menuRow('', 'Son aldığım yoklamayı iptal et', 'Bu defterde yalnızca kendi son kaydın', 'cancel-my-last') : ''}
      </div>
    </div>
  `;
}

export function renderCategoryMenuHtml(
  category: 'cat-absence' | 'cat-export',
  totalRecords: number,
  unseenPatterns: number
): string {
  if (category === 'cat-absence') {
    return `
      <div class="stack wizard-focus-stage" style="gap:16px">
        <h2 class="wizard-hero-question" style="margin:0">Devamsızlık</h2>
        <div class="ios-settings-group">
          ${menuRow('', 'Bugün Gelmeyenleri Kopyala', 'Derslere göre, izinliler hariç', 'history-copy-today-absent')}
          ${menuRow('patterns', 'Düzenli Devamsızlıklar', 'Üst üste veya belirli günlerde sık gelmeyenler', 'history-flow-go', unseenPatterns)}
          ${menuRow('absences', 'Devamsızlık Özeti', 'En çok gelmeyen öğrencileri tek listede gör')}
          ${menuRow('parent-notify', 'Veli Bilgilendir', 'Öğrenci seç, hazır WhatsApp mesajını gönder')}
          ${menuRow('past', 'Geçmiş Yoklamalar', totalRecords ? `${totalRecords} kayıtlı yoklamayı incele veya paylaş` : 'Alınan yoklamaları görüntüle')}
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Çıktı & Belge</h2>
      <div class="ios-settings-group">
        ${menuRow('', 'Haftalık Özeti Kopyala', 'İdare için katılım, gelmeyenler ve izinliler', 'history-copy-weekly-admin')}
        ${menuRow('report-period', 'Rapor / Çıktı Al', 'PDF, Excel, Word veya metin özeti')}
        ${menuRow('blank-class', 'Boş Yedek Liste', 'Kağıtta elle yoklama almak için boş PDF hazırla')}
      </div>
    </div>
  `;
}

export function renderGroupFilterChipsHtml(
  groups: Array<{ yoklamaId: string; name: string }>,
  selectedGroupId: string,
  action: string
): string {
  if (groups.length <= 1) return '';
  return `
    <div class="hide-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding:2px 0;-webkit-overflow-scrolling:touch">
      ${groups
        .map((g) => {
          const active = selectedGroupId === g.yoklamaId;
          return `<button type="button" data-action="${action}" data-group-id="${escapeHtml(g.yoklamaId)}" aria-pressed="${active}" style="flex-shrink:0;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:650;cursor:pointer;border:1px solid ${active ? 'var(--text)' : 'var(--line)'};background:${active ? 'var(--text)' : 'rgba(255,255,255,.04)'};color:${active ? '#000' : 'var(--muted)'}">${escapeHtml(g.name)}</button>`;
        })
        .join('')}
    </div>
  `;
}

const PRESET_LABELS = {
  today: 'Bugün', week: 'Bu Hafta', month: 'Bu Ay', all: 'Tüm Zamanlar', custom: 'Özel'
};

export function reportFormats(period: keyof typeof PRESET_LABELS, group: string, count: number) {
  return `
    <div class="stack wizard-focus-stage" style="gap:14px">
      <div class="stack" style="gap:4px">
        <span class="onboarding-eyebrow">${PRESET_LABELS[period]} · ${escapeHtml(group)} · ${count} ders</span>
        <h2 class="wizard-hero-question" style="margin:0">Hangi çıktıyı istersin?</h2>
      </div>
      <div class="ios-settings-group">
        <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="class-pdf">
          <div class="ios-list-row-copy"><span class="ios-list-row-title">Sınıf Raporu (PDF)</span><span class="ios-list-row-sub">Sınıf bazında devamsızlık ve izinler</span></div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="day-pdf">
          <div class="ios-list-row-copy"><span class="ios-list-row-title">Günlük Rapor (PDF)</span><span class="ios-list-row-sub">Seçilen sınıfların gün gün özeti</span></div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="history-quick-export" data-format="pdf">
          <div class="ios-list-row-copy"><span class="ios-list-row-title">Genel Çizelge (PDF)</span><span class="ios-list-row-sub">Seçilen tüm dersler ve öğrenciler</span></div>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
      <div class="ops-format-strip">
        <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="csv">Excel</button>
        <button type="button" class="ops-format-btn" data-action="history-quick-export" data-format="word">Word</button>
      </div>
      <div class="ios-settings-group">
        ${copyRow('<button type="button" class="ios-list-row" data-action="history-quick-export" data-format="whatsapp"><span class="ios-list-row-title">Yoklama Özetini Kopyala</span></button>')}
      </div>
    </div>
  `;
}
