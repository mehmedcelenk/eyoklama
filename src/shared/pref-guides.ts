/**
 * Shared Visual/Animated Preference Explanations & Modal (`?` Help Guides)
 * Used in Setup Wizard (Steps 10–13) and Ayarlar (`settings-view.ts`).
 * Tier 0 (shared/): zero imports from data/, features/, or app/.
 */

import { escapeHtml } from './sanitization';

export type PrefGuideKey =
  | 'source-sync'
  | 'bottom-rows'
  | 'sort-mode'
  | 'split-groups'
  | 'legacy-import'
  | 'student-no';

interface PrefGuideMeta {
  title: string;
  body: string;
}

const GUIDE_META: Record<PrefGuideKey, PrefGuideMeta> = {
  'source-sync': {
    title: 'Kaynak tablonla bu bağlantı açık kalsın mı?',
    body: 'Sen kendi bilgisayarından Google E-Tablonu açarsın; elle yeni bir öğrenci eklersin, silersin veya adını değiştirirsin → sonra eYoklama’da istersen bu değişiklikler önüne gelir, onaylarsan yoklaman da güncellenir.'
  },
  'bottom-rows': {
    title: 'Listenin altına yeni kişi eklenirse onu da al',
    body: 'Seçtiğin son satırın hemen altına yeni öğrenci yazarsan onu da dahil edelim mi? (Altında başka sınıf bloğu varsa Hayır de.)'
  },
  'sort-mode': {
    title: 'Öğrenci Sıralaması',
    body: 'Tablodaki sıra okul listendeki mevcut dizilişi korur. Alfabetik (A–Z) ise isimleri harf sırasına göre dizerek hızlı arama sağlar.'
  },
  'split-groups': {
    title: 'Farklı sınıfları ayrı yoklamalara böl',
    body: 'Listende 1A ve 1B gibi şubeler tek sütunda yazıyorsa her şubeye ayrı yoklama sayfası açabilir veya hepsini tek listede tutup sadece yanına etiket koyabilirsin.'
  },
  'legacy-import': {
    title: 'Eski yoklama geçmişini aktar',
    body: 'Mevcut Google E-Tablonda daha önce alınmış + / - / i sütunları varsa onları tarih geçmişin olarak tek seferde içeri alabilirsin.'
  },
  'student-no': {
    title: 'Öğrenci No sütunu',
    body: 'Her öğrencinin okul numarası varsa isim değişikliğinde veya sınıf transferinde öğrenci geçmişi kaybolmadan takip edilir. Yoksa otomatik numara üretilir.'
  }
};

/** Renders CSS-animated visual mini diagram explaining a preference setting. */
export function renderPrefGuideVisualHtml(
  key: PrefGuideKey,
  activeSort = 'kaynak_sira'
): string {
  if (key === 'source-sync') {
    return `
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Senin Tablon</div>
            <div class="pref-mini-row">+ Yeni öğrenci eklendi</div>
            <div class="pref-mini-row pref-anim-new">✎ İsim değişti</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">eYoklama (Onayına gelir)</div>
            <div class="pref-mini-row">101 Ayşe Yılmaz</div>
            <div class="pref-mini-row pref-anim-arrive">✓ Onayladın, güncellendi</div>
          </div>
        </div>
      </div>
    `;
  }

  if (key === 'bottom-rows') {
    return `
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-bottom-stage">
          <div class="pref-bottom-box">
            <div class="pref-mini-row">Satır 1 · Ayşe Yılmaz</div>
            <div class="pref-mini-row">Satır 2 · Ali Kaya</div>
            <div class="pref-mini-row">Satır 3 · Mehmet Can <span class="pref-tag-last">Son seçili</span></div>
            <div class="pref-mini-row pref-anim-expand">+ Satır 4 · Yeni Öğrenci (Otomatik dahil)</div>
          </div>
        </div>
      </div>
    `;
  }

  if (key === 'split-groups') {
    return `
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Tek Liste (1A, 1B)</div>
            <div class="pref-mini-row">1A · Ayşe</div>
            <div class="pref-mini-row">1B · Mehmet</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">Ayrı Sekmeler</div>
            <div class="pref-mini-row pref-anim-arrive">[ 1A ] · Ayşe</div>
            <div class="pref-mini-row pref-anim-arrive">[ 1B ] · Mehmet</div>
          </div>
        </div>
      </div>
    `;
  }

  if (key === 'legacy-import') {
    return `
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-sync-stage">
          <div class="pref-mini-doc">
            <div class="pref-mini-doc-head">Eski Sütunlar</div>
            <div class="pref-mini-row">12.11: Var / Yok</div>
            <div class="pref-mini-row">19.11: + / -</div>
          </div>
          <div class="pref-sync-arrow">→</div>
          <div class="pref-mini-doc pref-mini-doc-target">
            <div class="pref-mini-doc-head">eYoklama Geçmişi</div>
            <div class="pref-mini-row pref-anim-arrive">12.11: + / -</div>
            <div class="pref-mini-row pref-anim-arrive">19.11: + / -</div>
          </div>
        </div>
      </div>
    `;
  }

  if (key === 'student-no') {
    return `
      <div class="pref-guide-visual" aria-hidden="true">
        <div class="pref-bottom-box" style="border-color:rgba(59,130,246,0.45);background:rgba(59,130,246,0.06)">
          <div class="pref-mini-row"><span>101 · Ayşe Yılmaz</span><span class="pref-tag-last">Sabit No</span></div>
          <div class="pref-mini-row pref-anim-new"><span>102 · Mehmet Can</span><span class="pref-tag-last">Takip Kolay</span></div>
        </div>
      </div>
    `;
  }

  const isAlpha = activeSort === 'alfabetik';
  return `
    <div class="pref-guide-visual" aria-hidden="true">
      <div class="pref-sort-stage">
        <div class="pref-mini-doc ${!isAlpha ? 'pref-sort-active' : ''}">
          <div class="pref-mini-doc-head">Tablodaki sıra</div>
          <div class="pref-mini-row">1. Zeynep Demir</div>
          <div class="pref-mini-row">2. Ahmet Yılmaz</div>
          <div class="pref-mini-row">3. Burak Kaya</div>
        </div>
        <div class="pref-mini-doc ${isAlpha ? 'pref-sort-active' : ''}">
          <div class="pref-mini-doc-head">Alfabetik (A–Z)</div>
          <div class="pref-mini-row">A · Ahmet Yılmaz</div>
          <div class="pref-mini-row">B · Burak Kaya</div>
          <div class="pref-mini-row">Z · Zeynep Demir</div>
        </div>
      </div>
    </div>
  `;
}

/** Renders the shared `?` help modal dialog for Settings screens. */
export function renderPrefGuideModalHtml(key: PrefGuideKey): string {
  const meta = GUIDE_META[key];
  return `
    <div
      class="pref-help-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefHelpTitle"
    >
      <div class="pref-help-modal card stack" style="gap:14px">
        <div class="row between" style="gap:10px">
          <h3 id="prefHelpTitle" style="margin:0;font-size:1.02rem;font-weight:750">
            ${escapeHtml(meta.title)}
          </h3>
          <button
            type="button"
            class="icon-btn ghost"
            data-action="settings-close-help-guide"
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>
        ${renderPrefGuideVisualHtml(key)}
        <p class="muted tiny" style="margin:0;line-height:1.5">${escapeHtml(meta.body)}</p>
        <button
          type="button"
          class="btn wizard-primary-cta"
          data-action="settings-close-help-guide"
        >
          Tamam, Anladım
        </button>
      </div>
    </div>
  `;
}
