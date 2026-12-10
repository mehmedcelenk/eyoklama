/**
 * Setup Wizard Step 2 Interactive Mini Sheet + Steps 4–5 & Reusable Option Card Builder
 * - Step 2: 2-phase Interactive Mini Google Sheet Mockup (Intro -> Glowing Active Tab + Name Input)
 * - Step 4: Sheet Tab Action Cards (chevron ›)
 * - Step 5: Clean Row Selection Only
 * Thin Operator & Reporting Architecture
 */

import { escapeHtml } from '../../shared/sanitization';
import { type ColumnOption, renderVisualRangePickerHtml } from './range-picker';
import { GOOGLE_SHEETS_ICON_SVG } from './wizard-intro-view';
import type { SetupWizardState } from './wizard-manual-view';

/** Step 2: 2-Phase Interactive Mini Sheet Mockup & First/Next Attendance Name */
export function renderStep2AttendanceNameHtml(state: SetupWizardState): string {
  const isAdditional = state.stagedBlocks.length > 0;
  const isNamePhase = isAdditional || Boolean(state.appendToNotebookId) || state.step2Phase === 'name';
  const fallbackTab = 'Yoklama Ekle';
  const activeTabName = state.fixedGroupName.trim() || fallbackTab;
  const dimClass = isNamePhase ? 'mini-dimmed' : '';
  const nbDisplay = (state.notebookName || 'Yoklamalar Tablosu').toLocaleUpperCase('tr-TR');
  const otherTabs = state.existingGroupNames?.length
    ? state.existingGroupNames.slice(0, 3)
    : state.stagedBlocks.length
      ? state.stagedBlocks.map((b) => b.groupName).slice(0, 3)
      : ['Matematik', 'Kimya'];

  const mockupHtml = `
    <div class="mini-sheet-mockup" aria-hidden="true">
      <div class="mini-sheet-topbar ${dimClass}">
        ${GOOGLE_SHEETS_ICON_SVG}
        <span>${escapeHtml(nbDisplay)}</span>
      </div>
      <div class="mini-sheet-grid-hint ${dimClass}">
        <div class="mini-grid-bar" style="width:72%"></div>
        <div class="mini-grid-bar" style="width:54%"></div>
      </div>
      <div class="mini-sheet-tabs">
        <span
          id="wizMiniTabActiveName"
          class="mini-tab active ${isNamePhase ? 'glow' : ''}"
          data-fallback="${escapeHtml(fallbackTab)}"
        >${escapeHtml(activeTabName)}</span>
        ${otherTabs.map((t) => `<span class="mini-tab ${dimClass}">${escapeHtml(t)}</span>`).join('')}
      </div>
    </div>
  `;

  if (!isNamePhase) {
    return `
      <div class="stack wizard-focus-stage">
        ${mockupHtml}
        <p id="wizTitle" style="margin:0;line-height:1.5;font-size:0.95rem">
          <strong>${escapeHtml(state.notebookName || 'Yoklamalar Tablosu')}</strong> tek bir Google E-Tablo dosyan olacak. Her sınıf/ders yoklaman içinde ayrı bir sekme olarak duracak.
        </p>
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-step2-ack" data-read-delay="1800" disabled>
          Anladım, Devam Et
        </button>
      </div>
    `;
  }

  const stagedPills = isAdditional
    ? `<div class="row" style="gap:6px;flex-wrap:wrap">
        ${state.stagedBlocks
          .map((blk) => `<span class="pill" style="color:var(--green)">✓ ${escapeHtml(blk.groupName)} · ${blk.items.length}</span>`)
          .join('')}
      </div>`
    : '';

  return `
    <div class="stack wizard-focus-stage">
      ${mockupHtml}
      ${stagedPills}

      <div class="stack" style="gap:6px">
        <h2 id="wizTitle" class="wizard-hero-question">
          ${isAdditional ? 'Sıradaki yoklamanın adı ne olsun?' : 'Bu yoklamanın adı ne olsun?'}
        </h2>
      </div>

      <div class="field">
        <label for="wizCurrentGroupName" class="visually-hidden">Yoklama Adı</label>
        <input
          type="text"
          id="wizCurrentGroupName"
          name="wizCurrentGroupName"
          class="wizard-hero-input"
          autocomplete="off"
          value="${escapeHtml(state.fixedGroupName)}"
          placeholder="Örn: EDEBİYAT 1, 10-A Matematik…"
          enterkeyhint="next"
          required
        />
      </div>

      <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
        Devam Et
      </button>
    </div>
  `;
}

/** Renders iOS clickable selection cards for optional advanced settings inside <details>. */
export function renderIosColumnCardsHtml(
  cols: ColumnOption[],
  selectedCol: number,
  field: string,
  includeNoneLabel?: string
): string {
  const populatedCols = cols.filter((c) => c.samples.length > 0 || c.colIndex === selectedCol);
  const totalCount = populatedCols.length + (includeNoneLabel ? 1 : 0);
  const scrollableClass = totalCount >= 6 ? 'scrollable' : '';

  const noneCard = includeNoneLabel
    ? `<button
        type="button"
        class="ios-option-card ${selectedCol < 0 ? 'selected' : ''}"
        data-action="wizard-pick-col"
        data-field="${escapeHtml(field)}"
        data-col="-1"
        aria-pressed="${selectedCol < 0}"
      >
        <div class="ios-option-copy"><span class="ios-option-title">${escapeHtml(includeNoneLabel)}</span></div>
        <span class="ios-check-circle" aria-hidden="true">${selectedCol < 0 ? '✓' : ''}</span>
      </button>`
    : '';

  const colCards = populatedCols
    .map((c) => {
      const isSelected = c.colIndex === selectedCol;
      const cleanHeader = c.headerLabel.startsWith(`${c.letter} — `)
        ? `Sütun ${c.letter} · ${c.headerLabel.slice(c.letter.length + 3)}`
        : `Sütun ${c.letter}`;

      return `
        <button
          type="button"
          class="ios-option-card ${isSelected ? 'selected' : ''}"
          data-action="wizard-pick-col"
          data-field="${escapeHtml(field)}"
          data-col="${c.colIndex}"
          aria-pressed="${isSelected}"
        >
          <div class="ios-option-copy">
            <span class="ios-option-title">${escapeHtml(cleanHeader)}</span>
            ${c.sampleText ? `<span class="ios-option-sub">${escapeHtml(c.sampleText)}</span>` : ''}
          </div>
          <span class="ios-check-circle" aria-hidden="true">${isSelected ? '✓' : ''}</span>
        </button>
      `;
    })
    .join('');

  return `<div class="ios-option-list ${scrollableClass}">${noneCard}${colCards}</div>`;
}

/** Renders Path A Step 4 (Tab Pick) and Step 5 (Clean Row Selection). */
export function renderPathAStepHtml(state: SetupWizardState): string {
  const attendanceTitle = state.fixedGroupName || state.notebookName || 'Yoklama';

  if (state.step === 4) {
    return `
      <div class="stack wizard-focus-stage">
        <div class="stack" style="gap:6px">
          <span class="tiny muted">${escapeHtml(state.sourceFileName)}</span>
          <h2 id="wizTitle" class="wizard-hero-question">
            Bu dosyada <strong>${escapeHtml(attendanceTitle)}</strong> öğrencileri hangi sayfada?
          </h2>
        </div>

        <div class="ios-option-list">
          ${state.sourceTabs
            .map(
              (t) => `
            <button
              type="button"
              class="ios-option-card ${state.isBusy ? 'loading' : ''}"
              data-action="wizard-choose-tab"
              data-tab-title="${escapeHtml(t.title)}"
              ${state.isBusy ? 'disabled' : ''}
            >
              <div class="ios-option-copy">
                <strong class="ios-option-title">${escapeHtml(t.title)}</strong>
                <span class="ios-option-sub tabular-nums">${t.rowCount} satır</span>
              </div>
              <span class="ios-chevron" aria-hidden="true">›</span>
            </button>
          `
            )
            .join('')}
        </div>

        <p class="tiny muted" style="margin:0">
          Aradığın sayfa listede yoksa Google E-Tablolar’da gizli olabilir; görünür yapıp tekrar seçebilirsin.
        </p>

        <button type="button" class="btn secondary" data-action="wizard-pick-source-sheet" ${state.isBusy ? 'disabled' : ''}>
          Başka Dosya Seç
        </button>
      </div>
    `;
  }

  // Step 5: Interactive Row Selection Only (Zero clutter)
  const canContinue = state.rangeAnchorRow === null && (state.selectedRows.size > 0 || Boolean(state.startCell && state.endCell));

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <div class="row between">
          <span class="tiny muted">${escapeHtml(state.selectedTabName)}</span>
          ${state.sourceTabs.length > 1 ? '<button type="button" class="login-text-btn" style="font-size:0.78rem" data-action="wizard-pick-another-tab">Sekme Değiştir</button>' : ''}
        </div>
        <h2 id="wizTitle" class="wizard-hero-question">${escapeHtml(attendanceTitle)} öğrencilerini seç</h2>
      </div>

      <p class="muted tiny">Tabloda aşağı ve yana kaydırabilirsin. Önizlemede istemediğin öğrencileri çıkarabilirsin.</p>
      ${renderVisualRangePickerHtml(
        state.previewGrid,
        state.startCell,
        state.endCell,
        state.hasHeaderRow,
        state.includeBottomRows,
        {
          selectedRows: state.selectedRows,
          rowPickMode: state.rowPickMode,
          rangeAnchorRow: state.rangeAnchorRow
        }
      )}

      <button
        type="button"
        class="btn wizard-primary-cta"
        data-action="wizard-next-step"
        ${canContinue ? '' : 'disabled'}
      >
        ${state.stagedBlocks.length > 0 ? 'Önizlemeye Geç' : 'Devam Et'}
      </button>
    </div>
  `;
}

