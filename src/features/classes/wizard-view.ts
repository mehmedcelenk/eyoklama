/**
 * Setup Wizard Step 7 Review/Preferences, Path B Review & Top-Level Wizard Router
 * iOS-Inspired Simplicity: Clean Review, Grouped Switches, Segmented Sort, Collapsed Advanced
 * Thin Operator & Reporting Architecture
 */

import { escapeHtml } from '../../shared/sanitization';
import { extractRangeColumns, normalizeCellRange } from './range-picker';
import {
  type SetupWizardState,
  renderPathBReviewHtml,
  renderStep2ChooseMethodHtml,
  renderStep3BManualHtml
} from './wizard-manual-view';
import {
  type CandidateRosterItem,
  buildMappedCandidateRoster,
  validateCandidateRoster
} from './wizard-model';
import { renderStep1NameHtml, renderWizardTopBar } from './wizard-intro-view';
import { describeSourceColumns } from './wizard-source-columns';
import { renderExtraSourceHtml } from './wizard-extra-source-view';
import { renderPathAColumnStepHtml } from './wizard-columns-view';
import { renderPathAExtrasStepHtml } from './wizard-extras-view';
import {
  renderPathAStepHtml,
  renderStep2AttendanceNameHtml
} from './wizard-path-a-view';
import { renderStep11AddAnotherHtml } from './wizard-add-view';
import { renderPathAPrefStepHtml } from './wizard-prefs-view';
import {
  renderOnboardingEntryCardsHtml,
  renderStep5ReadyHtml
} from './wizard-ready-view';

export { type SetupWizardState, renderOnboardingEntryCardsHtml };

function buildPathAReviewData(state: SetupWizardState) {
  const defaultGroupName = state.fixedGroupName || state.notebookName || 'Grup 1';
  const start = state.startCell || { row: 0, col: 0 };
  const end = state.endCell || { row: Math.min(state.previewGrid.length - 1, 20), col: 4 };
  const bounds = normalizeCellRange(start, end);
  const rowFilter = state.selectedRows.size > 0 ? state.selectedRows : undefined;
  const cols = describeSourceColumns(extractRangeColumns(state.previewGrid, bounds, state.hasHeaderRow, rowFilter), state.extraSources);

  const candidates: CandidateRosterItem[] =
    state.startCell && state.endCell
      ? buildMappedCandidateRoster({
          grid: state.previewGrid,
          startCell: state.startCell,
          endCell: state.endCell,
          hasHeaderRow: state.hasHeaderRow,
          includeBottomRows: state.includeBottomRows,
          studentNoCol: state.studentNoCol,
          firstNameCol: state.firstNameCol,
          lastNameCol: state.nameMode === 'split' ? state.lastNameCol : undefined,
          labelCol: state.labelCol >= 0 ? state.labelCol : undefined,
          groupCol: state.groupMode === 'column' ? state.groupCol : undefined,
          fixedGroupName: state.groupMode === 'fixed' ? defaultGroupName : undefined,
          excludedRowKeys: state.excludedRowKeys,
          selectedRows: rowFilter
        })
      : [];

  const validation = validateCandidateRoster(candidates);
  const stagedTotal = state.stagedBlocks.reduce((sum, blk) => sum + blk.items.length, 0);
  const totalStudents = stagedTotal + validation.activeItems.length;

  let attendanceCount = state.stagedBlocks.length + (validation.activeItems.length > 0 ? 1 : 0);
  if (state.groupMode === 'column') {
    const distinctGroups = new Set([
      ...state.stagedBlocks.flatMap((blk) => blk.items.map((i) => i.groupName)),
      ...validation.activeItems.map((i) => i.groupName)
    ]);
    attendanceCount = distinctGroups.size;
  }

  const stagedPillsHtml = state.stagedBlocks.length
    ? `<div class="row" style="gap:6px;flex-wrap:wrap">
        ${state.stagedBlocks
          .map((blk) => `<span class="pill" style="color:var(--green)">✓ ${escapeHtml(blk.groupName)} · ${blk.items.length} öğrenci</span>`)
          .join('')}
      </div>`
    : '';

  return {
    cols,
    candidates,
    validation,
    totalStudents,
    attendanceCount: Math.max(1, attendanceCount),
    stagedPillsHtml
  };
}

function renderPathAPreviewConfirmHtml(state: SetupWizardState): string {
  const { candidates, validation, totalStudents, stagedPillsHtml } = buildPathAReviewData(state);
  const attendanceTitle = state.fixedGroupName.trim() || state.notebookName.trim() || 'Yoklama';
  const excludedCount = candidates.filter((c) => c.excluded).length;
  const sheetMockupHtml = `
    <p class="muted tiny">Tüm öğrencileri görmek için aşağı kaydırın; sütunlar için yana kaydırın.</p>
    <div tabindex="0" role="region" aria-label="Öğrenci önizlemesi" class="table-wrapper range-grid-wrapper">
      <table class="range-grid-table">
        <thead><tr><th scope="col">Öğrenci No</th><th scope="col">Ad Soyad</th><th scope="col">Etiket</th></tr></thead>
        <tbody>${validation.activeItems.map((item) => `<tr><td>${state.studentNoCol >= 0 ? escapeHtml(item.studentNo || '—') : '—'}${validation.emptyStudentNoRowKeys.has(item.rowKey) ? ' <span class="tiny">(Numara eksik)</span>' : validation.duplicateRowKeys.has(item.rowKey) ? ' <span class="tiny">(Numara tekrarlı)</span>' : ''}</td><td>${escapeHtml(item.fullName)}</td><td>${escapeHtml(item.label || '—')}</td></tr>`).join('')}</tbody>
      </table>
    </div>`;

  const excludePanelHtml = state.showExcludeList
    ? `
      <div class="ios-review-list">
        ${candidates
          .map(
            (item) => `
          <div class="row between share-chip-row ${item.excluded ? 'row-excluded' : ''}">
            <div>
              ${item.label ? `<span class="label-chip">${escapeHtml(item.label)}</span>` : ''}<strong>${escapeHtml(item.fullName || '—')}</strong> <span class="muted tiny">Satır ${item.sheetRowNumber}${state.studentNoCol >= 0 ? ` · ${escapeHtml(item.studentNo || 'Numara eksik')}` : ''}</span>
            </div>
            <button
              type="button"
              class="btn ${item.excluded ? 'secondary' : 'danger'} small"
              data-action="wizard-toggle-exclude-row"
              data-row-key="${escapeHtml(item.rowKey)}"
              aria-label="${escapeHtml(item.fullName || 'Satır')} ${item.excluded ? 'geri al' : 'çıkar'}"
            >
              ${item.excluded ? '+' : '✕'}
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    `
    : '';

  return `
    <div class="stack wizard-focus-stage">
      <div class="stack" style="gap:6px">
        <div class="row between" style="gap:8px">
          <h2 id="wizTitle" class="wizard-hero-question">${escapeHtml(attendanceTitle)} Yoklaman böyle görünecek</h2>
          <span class="pill tabular-nums">${totalStudents} öğrenci</span>
        </div>
      </div>

      ${stagedPillsHtml}
      ${sheetMockupHtml}
      ${!validation.isValid ? `<div class="notice error tiny" role="alert">${escapeHtml(validation.errorMessage || '')}</div>` : ''}

      <div class="stack" style="gap:10px">
        <button type="button" class="btn wizard-primary-cta" data-action="wizard-next-step">
          Harika, Onayla
        </button>
        <button
          type="button"
          class="btn secondary wizard-primary-cta"
          data-action="wizard-toggle-exclude-panel"
          aria-expanded="${state.showExcludeList ? 'true' : 'false'}"
        >
          Listeden Kişi Çıkar${excludedCount > 0 ? ` (${excludedCount})` : ''}
        </button>
        ${excludePanelHtml}
        <button type="button" class="btn secondary wizard-primary-cta" data-action="wizard-prev-step">
          ← Geri Dönüp Düzenle
        </button>
      </div>
    </div>
  `;
}

/** Renders the single-focus Setup Wizard screen. */
export function renderSetupWizardHtml(state: SetupWizardState): string {
  let stepBodyHtml = '';

  if (state.step === 1) {
    stepBodyHtml = renderStep1NameHtml(state);
  } else if (state.step === 2) {
    stepBodyHtml = renderStep2AttendanceNameHtml(state);
  } else if (state.step === 3 || state.path === 'choose') {
    stepBodyHtml = renderStep2ChooseMethodHtml(state);
  } else if (state.path === 'pathB') {
    if (state.step === 4) stepBodyHtml = renderStep3BManualHtml(state);
    else if (state.step === 5) stepBodyHtml = renderPathBReviewHtml(state);
    else stepBodyHtml = renderStep5ReadyHtml(state);
  } else {
    // pathA: 4..5 tab/grid pick, 6..8 columns, 9 Preview, 10..12 Prefs, 13 Extras, 14 Add Another, 15 Ready
    if (state.step === 5.5) {
      stepBodyHtml = renderExtraSourceHtml(state);
    } else if (state.step === 4 || state.step === 5) {
      stepBodyHtml = renderPathAStepHtml(state);
    } else if (state.step >= 6 && state.step <= 8.5) {
      stepBodyHtml = renderPathAColumnStepHtml(state);
    } else if (state.step === 9) {
      stepBodyHtml = renderPathAPreviewConfirmHtml(state);
    } else if (state.step >= 10 && state.step <= 12) {
      stepBodyHtml = renderPathAPrefStepHtml(state);
    } else if (state.step === 13) {
      stepBodyHtml = renderPathAExtrasStepHtml(state, buildPathAReviewData(state).cols);
    } else if (state.step === 14) {
      stepBodyHtml = renderStep11AddAnotherHtml(state);
    } else {
      stepBodyHtml = renderStep5ReadyHtml(state);
    }
  }

  return `
    <section class="stack wizard-shell" aria-labelledby="wizTitle">
      ${renderWizardTopBar(state)}
      ${state.errorMsg ? `<div class="notice error" role="alert" aria-live="polite">${escapeHtml(state.errorMsg)}</div>` : ''}
      ${stepBodyHtml}
    </section>
  `;
}
