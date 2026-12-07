/**
 * Setup Wizard Path A Steps 10–12: Single-Question Visual/Animated Preference Steps
 * - Step 10: Kaynak tablo bağlantısı (`keepSourceLink`) — Mağara adamı hikayesi
 * - Step 11: Altına yeni eklenen satırlar (`includeBottomRows`) — Yalnızca bağlantı açık + aralık seçimde
 * - Step 12: Öğrenci sıralaması (`sortMode`)
 * Thin Operator & Reporting Architecture
 */

import { renderPrefGuideVisualHtml } from '../../shared/pref-guides';
import type { SetupWizardState } from './wizard-manual-view';

/** Renders Path A single-focus preference steps (10, 11, or 12). */
export function renderPathAPrefStepHtml(state: SetupWizardState): string {
  if (state.step === 10) {
    return `
      <div class="stack wizard-focus-stage">
        ${renderPrefGuideVisualHtml('source-sync')}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Kaynak tablonla bu bağlantı açık kalsın mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.5">
            Bağlı kalırsa değişiklikleri inceleyip onaylayabilirsin; bunun için öğrenci numarası gerekir. Seçtiğin son satırın altındaki yeni öğrenciler, başka listelerle karışma riski nedeniyle otomatik eklenmez; sınır güvenle belirlenemiyor.
          </p>
          ${!state.hasHeaderRow ? '<p class="muted tiny">Başlık seçilmediği için sütunların yer değiştirmesi algılanamayabilir. Kaynak tablodaki sütun sırasını koru.</p>' : ''}
        </div>
        <div class="stack" style="gap:10px">
          <button
            type="button"
            class="btn wizard-primary-cta"
            data-action="wizard-pick-source-link"
            data-val="true"
          >
            Evet, Bağlı Kalsın (Önerilen)
          </button>
          <button
            type="button"
            class="btn secondary wizard-primary-cta"
            data-action="wizard-pick-source-link"
            data-val="false"
          >
            Hayır, Tek Seferlik Olsun
          </button>
        </div>
      </div>
    `;
  }


  return `
    <div class="stack wizard-focus-stage">
      ${renderPrefGuideVisualHtml('sort-mode', state.sortMode)}
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">Öğrenciler hangi sırayla görünsün?</h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Yoklama alırken isimlerin sıralanma şeklini seç. İstersen Ayarlar’dan değiştirebilirsin.
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button
          type="button"
          class="btn wizard-primary-cta"
          data-action="wizard-pick-sort-next"
          data-sort="kaynak_sira"
        >
          Tablodaki sıra (Önerilen)
        </button>
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-pick-sort-next"
          data-sort="alfabetik"
        >
          Alfabetik (A–Z)
        </button>
        ${state.studentNoCol >= 0 ? `<button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-pick-sort-next" data-sort="ogrenci_no">
          Öğrenci numarası
        </button>` : ''}
      </div>
    </div>
  `;
}
