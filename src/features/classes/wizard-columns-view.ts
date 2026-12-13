/**
 * Setup Wizard Path A Steps 5–7: Mini-Table Name Mode & Vertical Sheet-Slice Column Cards
 * - Step 5 (Adım 5A): "Tablonda ad ve soyad nasıl yazıyor?" (2 cards with 3x3 mini tables + chevron)
 * - Step 6 (Adım 5B): Vertical Sheet-Slice Column Cards (filtering empty columns, single or Ad -> Soyad)
 * - Step 7: Optional Class/Label Vertical Column Cards + Skip
 * Thin Operator & Reporting Architecture
 */

import { escapeHtml } from '../../shared/sanitization';
import { type ColumnOption, extractRangeColumns, normalizeCellRange } from './range-picker';
import { describeSourceColumns } from './wizard-source-columns';
import type { SetupWizardState } from './wizard-manual-view';

/** Renders vertical Google-Sheets-style mini-column cards, hiding empty & already-selected columns. */
export function renderSheetColumnCardsHtml(
  cols: ColumnOption[],
  action: string,
  excludedCols?: Set<number>,
  recommendedCol?: number
): string {
  const populatedCols = cols.filter(
    (c) => c.samples.length > 0 && !(excludedCols && excludedCols.has(c.colIndex))
  );
  if (!populatedCols.length) {
    return '<div class="notice tiny">Seçilen satırlarda uygun sütun bulunamadı. Lütfen satır aralığını kontrol edin.</div>';
  }

  return `
    <div class="sheet-col-grid">
      ${populatedCols
        .map((c) => {
          const isRec = recommendedCol !== undefined && recommendedCol >= 0 && c.colIndex === recommendedCol;
          const cellsHtml = c.samples
            .slice(0, 3)
            .map((val) => `<div class="sheet-col-cell">${escapeHtml(val)}</div>`)
            .join('');

          return `
            <button
              type="button"
              class="sheet-col-card ${isRec ? 'selected' : ''}"
              data-action="${escapeHtml(action)}"
              data-col="${c.colIndex}"
            >
              <div class="sheet-col-head">
                <span>Sütun ${escapeHtml(c.letter)}${isRec ? ' <span class="smart-col-badge">Önerilen</span>' : ''}</span>
                <span class="ios-chevron" aria-hidden="true">›</span>
              </div>
              ${cellsHtml}
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderSmartConfirmHtml(state: SetupWizardState, cols: ColumnOption[]): string {
  const det = state.smartDetected;
  if (!det) return '';
  const colMap = new Map(cols.map((c) => [c.colIndex, c]));
  const rows: Array<{ role: string; col?: ColumnOption }> =
    det.nameMode === 'split'
      ? [
          { role: 'Ad', col: colMap.get(det.firstNameCol) },
          { role: 'Soyad', col: colMap.get(det.lastNameCol) }
        ]
      : [{ role: 'Ad Soyad', col: colMap.get(det.firstNameCol) }];
  if (det.studentNoCol >= 0) rows.push({ role: 'Öğrenci No', col: colMap.get(det.studentNoCol) });
  if (det.labelCol >= 0) rows.push({ role: 'Etiket', col: colMap.get(det.labelCol) });

  const itemsHtml = rows
    .filter((r) => r.col)
    .map((r) => {
      const c = r.col!;
      const preview = c.samples.slice(0, 2).join(', ');
      return `
        <div class="ios-settings-row" style="gap:10px">
          <div class="ios-settings-copy">
            <span class="ios-settings-title">${escapeHtml(r.role)}</span>
            <span class="ios-settings-sub">${escapeHtml(preview)}</span>
          </div>
          <span class="smart-col-pill">Sütun ${escapeHtml(c.letter)}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <span class="onboarding-eyebrow">Otomatik Algılandı</span>
        <h2 id="wizTitle" class="wizard-hero-question">Sütunları doğru bulduk mu?</h2>
        <p class="muted tiny" style="margin:0">
          ${det.nameMode === 'split' ? 'Ad ve soyad ayrı sütunlarda görünüyor.' : 'Ad ve soyad tek sütunda görünüyor.'}
        </p>
      </div>
      <div class="ios-settings-group">${itemsHtml}</div>
      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-smart-accept">
          Evet, doğru ✓
        </button>
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-smart-manual">
          Hayır, kendim seçeyim
        </button>
      </div>
    </div>
  `;
}

function renderMiniExampleTableHtml(mode: 'single' | 'split'): string {
  if (mode === 'single') {
    return `
      <table class="mini-sheet-table" aria-hidden="true">
        <thead><tr><th>A</th><th class="mini-hl">B</th><th>C</th></tr></thead>
        <tbody>
          <tr><td>1A</td><td class="mini-hl">Ahmet Yılmaz</td><td>101</td></tr>
          <tr><td>1B</td><td class="mini-hl">Mehmet Demir</td><td>102</td></tr>
        </tbody>
      </table>
    `;
  }
  return `
    <table class="mini-sheet-table" aria-hidden="true">
      <thead><tr><th>A</th><th class="mini-hl">B</th><th class="mini-hl">C</th></tr></thead>
      <tbody>
        <tr><td>1A</td><td class="mini-hl">Ahmet</td><td class="mini-hl">Yılmaz</td></tr>
        <tr><td>1B</td><td class="mini-hl">Mehmet</td><td class="mini-hl">Demir</td></tr>
      </tbody>
    </table>
  `;
}

/** Renders Path A steps 6..8 (Name structure mini-tables & vertical column cards). */
export function renderPathAColumnStepHtml(state: SetupWizardState): string {
  const start = state.startCell || { row: 0, col: 0 };
  const end = state.endCell || { row: Math.min(state.previewGrid.length - 1, 20), col: 4 };
  const bounds = normalizeCellRange(start, end);
  const cols = describeSourceColumns(extractRangeColumns(
    state.previewGrid,
    bounds,
    state.hasHeaderRow,
    state.selectedRows.size > 0 ? state.selectedRows : undefined
  ), state.extraSources);

  // Step 6: Smart 1-tap confirmation OR Single vs Split visual mini-table choice cards
  if (state.step === 6) {
    if (state.smartConfirmOpen && state.smartDetected && state.smartDetected.firstNameCol >= 0) {
      return renderSmartConfirmHtml(state, cols);
    }
    return `
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">Tablonda ad ve soyad nasıl yazıyor?</h2>
          <p class="muted tiny" style="margin:0">Tablona en uygun düzeni seç.</p>
        </div>

        <div class="ios-option-list" style="gap:12px">
          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-choose-name-mode"
            data-mode="single"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Tek Sütunda Birlikte</span>
              <span class="ios-option-sub">Ad ve soyad aynı hücrede yazıyor.</span>
              ${renderMiniExampleTableHtml('single')}
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>

          <button
            type="button"
            class="ios-option-card"
            data-action="wizard-choose-name-mode"
            data-mode="split"
          >
            <div class="ios-option-copy">
              <span class="ios-option-title">Ad ve Soyad Ayrı Sütunlarda</span>
              <span class="ios-option-sub">Ad bir sütunda, soyad yan sütunda duruyor.</span>
              ${renderMiniExampleTableHtml('split')}
            </div>
            <span class="ios-chevron" aria-hidden="true">›</span>
          </button>
        </div>
      </div>
    `;
  }

  // Step 7: Vertical Google-Sheets-style column slice cards
  if (state.step === 7) {
    const isSplitLast = state.nameMode === 'split' && state.namePickPhase === 'last';
    const pickedFirstLetter = cols.find((c) => c.colIndex === state.firstNameCol)?.letter || '';
    const title =
      state.nameMode === 'single'
        ? 'İsim (Ad Soyad) sütununu seç'
        : isSplitLast
          ? 'Soyad sütununu seç'
          : 'Ad sütununu seç';
    const excluded = isSplitLast ? new Set<number>([state.firstNameCol]) : undefined;

    return `
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <h2 id="wizTitle" class="wizard-hero-question">${title}</h2>
          <p class="muted tiny" style="margin:0">
            ${
              isSplitLast
                ? `Ad için <strong>Sütun ${escapeHtml(pickedFirstLetter)}</strong> seçildi. Şimdi soyad sütununa tıkla.`
                : state.nameMode === 'split'
                  ? 'Sonraki adımda soyad sütununu seçeceksin.'
                  : 'Tablodaki örnek kayıtlara bakıp doğru sütuna dokun.'
            }
          </p>
        </div>

        ${renderSheetColumnCardsHtml(
          cols,
          'wizard-pick-name-col',
          excluded,
          isSplitLast ? state.smartDetected?.lastNameCol : state.smartDetected?.firstNameCol
        )}
      </div>
    `;
  }

  // Step 8: Student No Column (Asked BEFORE optional extra info/label)
  if (state.step === 8) {
    const excluded = new Set([state.firstNameCol, ...(state.nameMode === 'split' ? [state.lastNameCol] : [])]);
    return `<div class="stack wizard-focus-stage"><h2 id="wizTitle" class="wizard-hero-question">Öğrenci numarası hangi sütunda?</h2>
      <p class="muted tiny">Numara varsa sütununu seç. Yoksa bu listeyi tek seferlik aktarabilirsin.</p>
      ${renderSheetColumnCardsHtml(cols, 'wizard-pick-studentno-col', excluded, state.smartDetected?.studentNoCol)}
      <button type="button" class="btn secondary" data-action="wizard-initial-no-skip">Numara yok</button></div>`;
  }

  // Step 8.5: Optional Class / Extra Info Label Column (+ Pull from Another Tab or Spreadsheet)
  const labelExcluded = new Set<number>([
    state.firstNameCol,
    ...(state.nameMode === 'split' ? [state.lastNameCol] : []),
    ...(state.studentNoCol >= 0 ? [state.studentNoCol] : [])
  ]);
  const extraCount = state.extraSources?.sources.length || 0;
  const hasOtherTabsInSameFile = state.sourceTabs.some(
    (t) => t.title !== state.selectedTabName && !(state.extraSources?.sources || []).some(
      (s) => s.sourceFileId === state.sourceFileId && s.tabName === t.title
    )
  );

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          Öğrencilerin yanında bir bilgi gösterilsin mi?
        </h2>
        <p class="muted tiny" style="margin:0">Herhangi bir sütunu etiket olarak seçebilir veya başka sayfa/tablodan bilgi çekebilirsin. Liste bölünmez.</p>
      </div>

      ${extraCount > 0 ? `<div class="notice success tiny">✓ ${extraCount} ek kaynaktan sütunlar eklendi. Aşağıdan göstermek istediğin sütunu seçebilirsin.</div>` : ''}

      ${renderSheetColumnCardsHtml(cols, 'wizard-pick-label-col', labelExcluded, state.smartDetected?.labelCol)}

      <div class="stack" style="gap:8px">
        ${hasOtherTabsInSameFile ? `<button type="button" class="btn secondary" data-action="wizard-open-extra-same-file" ${state.isBusy ? 'disabled' : ''}>Bu Dosyadan Başka Sayfadan Çek</button>` : ''}
        <button type="button" class="btn secondary" data-action="wizard-open-extra-other-file" ${state.isBusy ? 'disabled' : ''}>Başka Tablodan Bilgi Çek</button>
        <button type="button" class="btn secondary" data-action="wizard-skip-label-col">
          Gerek yok, atla
        </button>
      </div>
    </div>
  `;
}
