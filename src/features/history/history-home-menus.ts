/**
 * Categorized Step-by-Step Menus for `İşlemler` (`Çıktı Al`)
 * 3 top-level categories -> 2-3 focused actions each.
 */

import { escapeHtml } from '../../shared/sanitization';

function menuRow(targetStep: string, title: string, sub: string, action = 'history-flow-go'): string {
  return `
    <button type="button" class="ios-list-row" data-action="${action}" ${targetStep ? `data-step="${targetStep}"` : ''}>
      <div class="ios-list-row-copy">
        <span class="ios-list-row-title">${escapeHtml(title)}</span>
        <span class="ios-list-row-sub">${escapeHtml(sub)}</span>
      </div>
      <span class="ios-chevron" aria-hidden="true">›</span>
    </button>
  `;
}

export function renderHistoryHomeHtml(totalRecords: number): string {
  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Ne yapmak istiyorsun?</h2>
      <div class="ios-settings-group">
        ${menuRow('cat-student', 'Öğrenci & Veli', 'İzinli işaretle, veliye WhatsApp mesajı gönder')}
        ${menuRow('cat-track', 'Takip & İnceleme', totalRecords ? `Bugün gelmeyenler, devamsızlık özeti ve ${totalRecords} kayıt` : 'Bugün gelmeyenler, devamsızlık özeti ve geçmiş kayıtlar')}
        ${menuRow('cat-export', 'Çıktı & Belge', 'PDF, Excel raporu veya kağıt yedek liste indir')}
      </div>
    </div>
  `;
}

export function renderCategoryMenuHtml(
  category: 'cat-student' | 'cat-track' | 'cat-export',
  totalRecords: number
): string {
  if (category === 'cat-student') {
    return `
      <div class="stack wizard-focus-stage" style="gap:16px">
        <h2 class="wizard-hero-question" style="margin:0">Öğrenci & Veli</h2>
        <div class="ios-settings-group">
          ${menuRow('excused', 'İzinli Ver', 'Bugün veya gelecek günler için öğrenciyi izinli işaretle')}
          ${menuRow('parent-notify', 'Veli Bilgilendir', 'Öğrenci seç, hazır WhatsApp mesajını tek tıkla gönder')}
        </div>
      </div>
    `;
  }

  if (category === 'cat-track') {
    return `
      <div class="stack wizard-focus-stage" style="gap:16px">
        <h2 class="wizard-hero-question" style="margin:0">Takip & İnceleme</h2>
        <div class="ios-settings-group">
          ${menuRow('', 'Bugün Gelmeyenler', 'Bugünün devamsızlarını tek tıkla WhatsApp için kopyala', 'history-copy-today-absent')}
          ${menuRow('absences', 'Devamsızlık Özeti', 'Dikkat çeken düzenler ve en çok gelmeyen öğrenciler')}
          ${menuRow('past', 'Geçmiş Yoklamalar', totalRecords ? `${totalRecords} kayıtlı yoklamayı incele veya paylaş` : 'Alınan yoklamaları görüntüle')}
        </div>
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage" style="gap:16px">
      <h2 class="wizard-hero-question" style="margin:0">Çıktı & Belge</h2>
      <div class="ios-settings-group">
        ${menuRow('report-period', 'Rapor / Çıktı Al', 'PDF, Excel veya WhatsApp özeti hazırla')}
        ${menuRow('blank-class', 'Boş Yedek Liste', 'Kağıtta elle yoklama almak için boş PDF indir')}
      </div>
    </div>
  `;
}
