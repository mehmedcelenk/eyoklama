/**
 * Profil -> Ek hizmetler & Sıkça Sorulan Sorular sub-views.
 * Kept in a dedicated module to keep settings-view.ts concise and readable.
 */

import { escapeHtml } from '../../shared/sanitization';

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    question: 'Verilerim nerede tutuluyor?',
    answer:
      'Yoklama defterleriniz kendi Google Drive’ınızdaki Google E-Tablolar dosyasında tutulur; yalnızca paylaştığınız kişiler erişebilir. Cihazınızda sadece son seçilen defter ve yıldızlı sınıflar gibi küçük tercihler saklanır.'
  },
  {
    question: 'Google hesabıma ne kadar erişiyorsunuz?',
    answer:
      'Yalnızca temel profil bilginize ve eYoklama’nın oluşturduğu ya da sizin Google Seçici’den özellikle seçtiğiniz dosyalara erişilir. Drive’ınızdaki diğer dosya ve klasörler görülmez.'
  },
  {
    question: 'Uygulamayı kullanmayı bırakırsam kayıtlarıma ne olur?',
    answer:
      'Kayıtlarınız kendi Google Drive’ınızdaki tablolarda olduğu gibi kalır. eYoklama’yı kullanmayı bıraksanız da tüm geçmiş yoklamaları Google E-Tablolar üzerinden açıp dışa aktarabilirsiniz.'
  },
  {
    question: 'İnternet kesilirse ne olur?',
    answer:
      'Yoklama kaydı yalnızca internet bağlantısı varken Google E-Tablolar’a yazılır; bağlantı yoksa kayıt gönderilmez ve uyarı gösterilir. Bağlantı geri geldiğinde aynı ekrandan yeniden kaydedebilirsiniz.'
  },
  {
    question: 'AI öğrenci bilgilerimi görüyor mu?',
    answer:
      'Hayır; öğrenci adları, numaraları ve yoklama kayıtlarınız dış modele gönderilmez, soru içindeki isimler cihazınızda maskelenir. Tüm sayım ve kayıt işlemleri kendi tarayıcınızda yapılır.'
  }
];

/** Renders the bottom "eYoklama" section on the main Profil screen. */
export function renderSettingsFooterSectionHtml(): string {
  return `
    <div class="stack" style="gap:6px;margin-top:20px">
      <span class="ios-section-label">eYoklama</span>
      <div class="ios-settings-group">
        <button type="button" class="ios-list-row" data-action="settings-open-plus-services">
          <span class="ios-list-row-copy">
            <span class="ios-list-row-title">Ek hizmetler</span>
            <span class="ios-list-row-sub">İsteğe bağlı Plus asistanı ve otomatik bildirimler</span>
          </span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="settings-open-faq">
          <span class="ios-list-row-copy">
            <span class="ios-list-row-title">Sıkça Sorulan Sorular</span>
          </span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
        <button type="button" class="ios-list-row" data-action="open-quote">
          <span class="ios-list-row-title">Kurumsal kurulum ve destek</span>
          <span class="ios-chevron" aria-hidden="true">›</span>
        </button>
      </div>
      <div class="tech-trust-row" style="margin-top:10px" aria-label="Altyapı">
        <span class="tech-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09a6.97 6.97 0 0 1 0-4.18V7.07H2.18A11.98 11.98 0 0 0 1 12c0 1.94.46 3.77 1.18 5.07l3.66-2.98z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>Google</span>
        <span class="tech-trust-dot" aria-hidden="true">·</span>
        <span class="tech-trust-item"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0081FB" d="M17.4 6c-1.8 0-3.2 1.2-4.6 3.3L12 10.6l-.8-1.3C9.8 7.2 8.4 6 6.6 6 3.5 6 1.5 9.1 1.5 12.6c0 3.1 1.7 5.4 4.2 5.4 1.8 0 3.1-1.1 4.5-3.2l1.8-2.8 1.8 2.8c1.4 2.1 2.7 3.2 4.5 3.2 2.5 0 4.2-2.3 4.2-5.4C22.5 9.1 20.5 6 17.4 6zm-11.7 9.7c-1.2 0-2-1.3-2-3.1 0-2.1 1.1-4.2 2.9-4.2 1.1 0 2 1 3.1 2.7l.9 1.4-1.3 2c-1.1 1.7-2 1.2-3.6 1.2zm12.6 0c-1.6 0-2.5.5-3.6-1.2l-1.3-2 .9-1.4c1.1-1.7 2-2.7 3.1-2.7 1.8 0 2.9 2.1 2.9 4.2 0 1.8-.8 3.1-2 3.1z"/></svg>Meta</span>
      </div>
    </div>
  `;
}

/** Renders the 5-item FAQ screen inside Profil. */
export function renderFaqSubViewHtml(): string {
  const itemsHtml = FAQ_ENTRIES.map(
    (entry) => `
      <div class="ios-settings-row" style="align-items:flex-start;padding:14px 16px">
        <div class="ios-settings-copy" style="gap:6px">
          <span class="ios-settings-title">${escapeHtml(entry.question)}</span>
          <span class="ios-settings-sub" style="line-height:1.45">${escapeHtml(entry.answer)}</span>
        </div>
      </div>
    `
  ).join('');

  return `
    <div class="stack" style="gap:16px">
      <div class="ios-settings-group">${itemsHtml}</div>
    </div>
  `;
}

/** Renders the optional Plus services overview inside Profil. */
export function renderPlusServicesSubViewHtml(): string {
  const services = [
    ['Ücretsiz kullanım', 'Kullanılabilir', 'Yoklama, izin, rapor ve WhatsApp taslakları.'],
    ['Türkçe AI Asistanı', 'Demo', 'Örnek deftere devamsızlık ve katılım soruları sor.'],
    ['Otomatik WhatsApp bildirimi', 'Hazırlanıyor', 'Veli ve idareciye otomatik bildirim.']
  ];
  return `
    <div class="stack">
      <div class="ios-settings-group">
        ${services.map(([name, status, detail]) => `
          <div class="ios-settings-row">
            <div class="ios-settings-copy">
              <span class="ios-settings-title">${name}</span>
              <span class="ios-settings-sub">${detail}</span>
            </div>
            <span class="brand-version">${status}</span>
          </div>`).join('')}
      </div>
      <button type="button" class="btn secondary" data-action="open-quote">Kurumsal destek</button>
    </div>
  `;
}
