/**
 * Setup Wizard Path A Step 13: Optional Extras Asked Step-by-Step
 * Phases: 'ask' -> ('split' -> 'legacy' -> 'studentNo')
 * Keeps every optional decision on its own single clean screen with visual guidance.
 * Thin Operator & Reporting Architecture
 */

import { renderPrefGuideVisualHtml } from '../../shared/pref-guides';
import { escapeHtml } from '../../shared/sanitization';
import type { ColumnOption } from './range-picker';
import type { SetupWizardState } from './wizard-manual-view';
import { renderIosColumnCardsHtml } from './wizard-path-a-view';

/** Renders Step 13 one-question-per-screen optional extras flow. */
export function renderPathAExtrasStepHtml(
  state: SetupWizardState,
  cols: ColumnOption[]
): string {
  if (state.extrasPhase === 'legacy') {
    const legacyColPills = cols
      .map((c) => {
        const active = state.legacyHistoryCols.has(c.colIndex);
        return `
          <button
            type="button"
            class="ios-segmented-btn ${active ? 'active' : ''}"
            style="border:1px solid ${active ? 'var(--accent)' : 'var(--line)'};padding:6px 10px"
            data-action="wizard-toggle-legacy-col"
            data-col="${c.colIndex}"
            aria-pressed="${active}"
          >
            ${escapeHtml(c.headerLabel)}
          </button>
        `;
      })
      .join('');

    return `
      <div class="stack wizard-focus-stage">
        ${renderPrefGuideVisualHtml('legacy-import')}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Eski yoklama (+ / - / i) sütunlarını içeri aktaralım mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Tablonda daha önce alınmış tarih sütunları varsa başlangıç geçmişin olarak alabilirsin.
          </p>
        </div>
        ${
          state.extrasExpanded
            ? `<div class="stack" style="gap:8px">
                <span class="tiny muted" style="font-weight:750">Aktarılacak geçmiş sütunlarını seç:</span>
                <div class="row" style="gap:6px;flex-wrap:wrap">${legacyColPills}</div>
                <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-legacy-next">
                  Seçilenleri Aktar ve Devam Et
                </button>
              </div>`
            : `<div class="stack" style="gap:10px">
                <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-legacy-no">
                  Hayır, Temiz Başla (Önerilen)
                </button>
                <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extras-legacy-expand">
                  Evet, Eski Sütunları Seç
                </button>
              </div>`
        }
      </div>
    `;
  }

  if (state.extrasPhase === 'studentNo') {
    const populatedCols = cols.filter((c) => c.samples.length > 0);
    return `
      <div class="stack wizard-focus-stage">
        ${renderPrefGuideVisualHtml('student-no')}
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Tablonda Öğrenci No sütunu var mı?</h2>
          <p class="muted tiny" style="margin:0;line-height:1.45">
            Numara varsa sütununu seç. Numara yoksa listeyi tek seferlik aktarabilirsin; kaynakla güvenli güncelleme için numara gerekir.
          </p>
        </div>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-studentno-skip">
          Numara yok
        </button>
        ${
          populatedCols.length
            ? `<div class="stack" style="gap:6px">
                <span class="tiny muted" style="font-weight:750">Varsa Öğrenci No sütununa dokun:</span>
                ${renderIosColumnCardsHtml(populatedCols, state.studentNoCol, 'extras-studentNoCol')}
              </div>`
            : ''
        }
      </div>
    `;
  }

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          Eski yoklamaları aktarmak ister misin?
        </h2>
        <p class="muted tiny" style="margin:0;line-height:1.45">
          Çoğu liste için varsayılan ayarlar yeterlidir.
        </p>
      </div>
      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-extras-skip">
          Geç, Gerek Yok
        </button>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-extras-start">
          Evet, Tek Tek Göster
        </button>
      </div>
    </div>
  `;
}
