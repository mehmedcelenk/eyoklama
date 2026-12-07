/**
 * Visual Range Picker (Full-Row Selection) & A1 Notation Utilities
 * Renders scrollable interactive grid (up to 500 populated rows) where clicking any cell
 * selects entire rows from Column A to the last populated column, using plain Turkish captions.
 * Thin Operator & Reporting Architecture
 */

import { columnIndexToLetter } from '../../data/google/sheets-matrix';
import { escapeHtml } from '../../shared/sanitization';

export interface CellCoord {
  row: number; // 0-based
  col: number; // 0-based
}

export interface NormalizedGridBounds {
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  startA1: string;
  endA1: string;
}

export interface ColumnOption {
  colIndex: number; // Relative to full sheet (0-based)
  letter: string;
  headerLabel: string;
  sampleLabel: string;
  sampleText: string;
  samples: string[];
}

/** Formats 0-based row and col into A1 notation (`{ row: 0, col: 0 }` -> `'A1'`). */
export function cellCoordToA1(coord: CellCoord): string {
  return `${columnIndexToLetter(coord.col)}${coord.row + 1}`;
}

/** Parses an A1 cell string (e.g. `'B4'`) into 0-based `{ row, col }`. */
export function parseA1ToCellCoord(a1: string): CellCoord | null {
  const match = /^([A-Z]+)(\d+)$/i.exec(a1.trim());
  if (!match) return null;
  const letters = (match[1] || '').toUpperCase();
  const rowNum = Number.parseInt(match[2] || '0', 10);
  if (rowNum < 1) return null;

  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return { row: rowNum - 1, col: col - 1 };
}

/** Computes normalized top-left and bottom-right bounds from any two selected cells. */
export function normalizeCellRange(a: CellCoord, b: CellCoord): NormalizedGridBounds {
  const startRow = Math.min(a.row, b.row);
  const endRow = Math.max(a.row, b.row);
  const startCol = Math.min(a.col, b.col);
  const endCol = Math.max(a.col, b.col);

  return {
    startRow,
    endRow,
    startCol,
    endCol,
    startA1: cellCoordToA1({ row: startRow, col: startCol }),
    endA1: cellCoordToA1({ row: endRow, col: endCol })
  };
}

/** Finds the populated bounds (last non-empty row and column) within a grid, up to `maxRows`. */
export function getPopulatedGridBounds(grid: string[][], maxRows = 500): { lastRow: number; lastCol: number } {
  const scanRows = Math.min(grid.length, maxRows);
  let lastRow = 0;
  let lastCol = 2;

  for (let r = 0; r < scanRows; r++) {
    const row = grid[r] || [];
    for (let c = 0; c < Math.min(row.length, 26); c++) {
      if (String(row[c] ?? '').trim() !== '') {
        lastRow = Math.max(lastRow, r);
        lastCol = Math.max(lastCol, c);
      }
    }
  }
  return { lastRow, lastCol };
}

/** Extracts column options with both legacy `sampleLabel` and clean `sampleText` previews. */
export function extractRangeColumns(
  grid: string[][],
  bounds: NormalizedGridBounds,
  hasHeaderRow: boolean,
  selectedRows?: Set<number>
): ColumnOption[] {
  const headerRow = grid[bounds.startRow] || [];
  const dataStart = hasHeaderRow ? bounds.startRow + 1 : bounds.startRow;
  const dataEnd = Math.min(bounds.endRow, grid.length - 1);
  const hasFilter = Boolean(selectedRows && selectedRows.size > 0);
  const options: ColumnOption[] = [];

  for (let c = bounds.startCol; c <= bounds.endCol; c++) {
    const letter = columnIndexToLetter(c);
    const rawHeader = String(headerRow[c] ?? '').trim();
    const headerLabel = hasHeaderRow && rawHeader ? `${letter} — ${rawHeader}` : `Sütun ${letter}`;

    const samples: string[] = [];
    for (let r = dataStart; r <= dataEnd && samples.length < 3; r++) {
      if (hasFilter && !selectedRows!.has(r)) continue;
      const val = String((grid[r] || [])[c] ?? '').trim();
      if (val && !samples.includes(val)) {
        samples.push(val);
      }
    }
    const samplePreview = samples.length ? ` (${samples.join(', ')}...)` : '';
    const sampleLabel = `Sütun ${letter}${samplePreview}`;
    const sampleText = samples.length ? `${samples.join(', ')}…` : '';

    options.push({ colIndex: c, letter, headerLabel, sampleLabel, sampleText, samples });
  }
  return options;
}

/** Extracts data rows within the selected rows/range (and optionally rows below `endRow`). */
export function extractRangeDataRows(
  grid: string[][],
  bounds: NormalizedGridBounds,
  hasHeaderRow: boolean,
  includeBottomRows: boolean,
  selectedRows?: Set<number>
): Array<{ sheetRowNumber: number; cells: Record<number, string> }> {
  const firstDataRow = hasHeaderRow ? bounds.startRow + 1 : bounds.startRow;
  const endBound = Math.min(bounds.endRow, grid.length - 1);
  const lastRowLimit = includeBottomRows ? grid.length - 1 : endBound;
  const hasFilter = Boolean(selectedRows && selectedRows.size > 0);
  const results: Array<{ sheetRowNumber: number; cells: Record<number, string> }> = [];

  for (let r = firstDataRow; r <= lastRowLimit; r++) {
    if (hasFilter && r <= endBound && !selectedRows!.has(r)) continue;
    const row = grid[r] || [];
    const cells: Record<number, string> = {};
    let hasContent = false;
    for (let c = bounds.startCol; c <= bounds.endCol; c++) {
      const val = String(row[c] ?? '').trim();
      cells[c] = val;
      if (val) hasContent = true;
    }
    if (hasContent) {
      results.push({ sheetRowNumber: r + 1, cells });
    }
  }
  return results;
}

export interface RangePickerViewOptions {
  selectedRows?: Set<number>;
  rowPickMode?: 'range' | 'single';
  rangeAnchorRow?: number | null;
}

/** Renders the scrollable 3-mode row/col picker table with plain Turkish selection summary. */
export function renderVisualRangePickerHtml(
  grid: string[][],
  startCell: CellCoord | null,
  endCell: CellCoord | null,
  hasHeaderRow: boolean,
  includeBottomRows: boolean,
  opts?: RangePickerViewOptions
): string {
  const { lastRow } = getPopulatedGridBounds(grid, 500);
  const maxPreviewRows = Math.min(Math.max(lastRow + 1, 1), 500);
  const maxCols = Math.max(4, ...grid.slice(0, maxPreviewRows).map((r) => Math.min(r.length, 20)));
  const mode = opts?.rowPickMode || 'range';
  const anchorRow = opts?.rangeAnchorRow ?? null;
  const bounds =
    startCell && endCell ? normalizeCellRange(startCell, endCell) : startCell ? normalizeCellRange(startCell, startCell) : null;

  const effectiveRows = new Set<number>();
  if (opts?.selectedRows && opts.selectedRows.size > 0) {
    for (const r of opts.selectedRows) effectiveRows.add(r);
  } else if (startCell && endCell && bounds) {
    for (let r = bounds.startRow; r <= bounds.endRow; r++) effectiveRows.add(r);
  } else if (startCell) {
    effectiveRows.add(startCell.row);
  }
  const hasCustomSet = Boolean(opts?.selectedRows && opts.selectedRows.size > 0);
  const hasAnySelection = effectiveRows.size > 0;

  const colHeadersHtml = Array.from({ length: maxCols }, (_, c) => {
    const inColRange = Boolean(bounds && c >= bounds.startCol && c <= bounds.endCol);
    return `<th scope="col" class="col-header-btn ${inColRange ? 'col-in-range' : ''}" data-action="wizard-pick-col-header" data-col="${c}" title="Sütun ${columnIndexToLetter(c)} seç">${columnIndexToLetter(c)}</th>`;
  }).join('');

  const rowsHtml = Array.from({ length: maxPreviewRows }, (_, r) => {
    const row = grid[r] || [];
    const inRow = effectiveRows.has(r);
    const isStartRow = anchorRow !== null ? anchorRow === r : Boolean(bounds && hasAnySelection && !hasCustomSet && r === bounds.startRow);
    const isEndRow = Boolean(!hasCustomSet && bounds && startCell && endCell && r === bounds.endRow);
    const isHeaderRow = Boolean(effectiveRows.has(0) && hasHeaderRow && r === 0);
    const rowClasses = ['range-row', inRow ? 'in-range' : '', isStartRow ? 'range-row-start' : '', isEndRow ? 'range-row-end' : '', isHeaderRow ? 'range-row-header' : ''].filter(Boolean).join(' ');
    const rowTag = isStartRow && isEndRow
      ? '<span class="cell-anchor-tag">İlk</span><span class="cell-anchor-tag end">Son</span>'
      : isStartRow ? '<span class="cell-anchor-tag">İlk</span>' : isEndRow ? '<span class="cell-anchor-tag end">Son</span>' : '';

    const cellsHtml = Array.from({ length: maxCols }, (__, c) => {
      const val = String(row[c] ?? '').trim();
      const inCellRange = inRow && Boolean(bounds && c >= bounds.startCol && c <= bounds.endCol);
      return `<td class="range-cell ${inCellRange ? 'in-range' : ''}" data-action="wizard-pick-cell" data-row="${r}" data-col="${c}" title="Satır ${r + 1}"><div class="range-cell-inner"><span>${escapeHtml(val || '·')}</span></div></td>`;
    }).join('');
    return `<tr class="${rowClasses}"><th scope="row" class="row-num-col" data-action="wizard-pick-row-header" data-row="${r}" title="Satır ${r + 1} seç">${r + 1}${rowTag ? ` ${rowTag}` : ''}</th>${cellsHtml}</tr>`;
  }).join('');

  let guideClass = 'range-guide-bar';
  let statusText = mode === 'single' ? '👆 Satırlara tek tek dokunarak ekle veya çıkar' : '👇 1. Adım: İlk öğrencinin satırına tıkla';
  if (anchorRow !== null && mode === 'range') {
    guideClass = 'range-guide-bar step-2 tabular-nums';
    statusText = `👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${anchorRow + 1})`;
  } else if (hasAnySelection && (hasCustomSet || (startCell && endCell))) {
    const isContiguous = Boolean(bounds && effectiveRows.size === bounds.endRow - bounds.startRow + 1);
    guideClass = 'range-guide-bar done tabular-nums';
    statusText = `✓ ${effectiveRows.size} satır seçildi${isContiguous && bounds ? ` (Satır ${bounds.startRow + 1} → ${bounds.endRow + 1})` : ''}${includeBottomRows ? ' +' : ''}`;
  } else if (startCell && !hasCustomSet) {
    guideClass = 'range-guide-bar step-2 tabular-nums';
    statusText = `👇 2. Adım: Şimdi son öğrencinin satırına tıkla (Başlangıç: Satır ${startCell.row + 1})`;
  }

  return `
    <div class="stack" style="gap:10px">
      <div class="ios-segmented" role="group" aria-label="Satır seçme modu">
        <button type="button" class="ios-segmented-btn ${mode === 'range' ? 'active' : ''}" data-action="wizard-set-row-mode" data-mode="range" aria-pressed="${mode === 'range'}">Aralık Seç</button>
        <button type="button" class="ios-segmented-btn ${mode === 'single' ? 'active' : ''}" data-action="wizard-set-row-mode" data-mode="single" aria-pressed="${mode === 'single'}">Tek Tek Seç</button>
        <button type="button" class="ios-segmented-btn" data-action="wizard-select-all-range">Tümünü Seç</button>
      </div>
      <div class="${guideClass} row between" id="rangePickerCaption" aria-live="polite" style="gap:10px">
        <span>${statusText}</span>
        ${hasAnySelection || anchorRow !== null ? '<button type="button" class="btn secondary small" data-action="wizard-reset-range">Temizle</button>' : ''}
      </div>
      <div tabindex="0" role="region" aria-labelledby="rangePickerCaption" class="table-wrapper range-grid-wrapper">
        <table class="range-grid-table">
          <thead><tr><th scope="col" class="row-num-col">#</th>${colHeadersHtml}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      ${effectiveRows.has(0) ? `<div class="ios-settings-group"><div class="ios-settings-row"><div class="checkbox-row"><input type="checkbox" id="wizHasHeaderRow" name="wizHasHeaderRow" data-action="wizard-toggle-header-row" ${hasHeaderRow ? 'checked' : ''} /><label for="wizHasHeaderRow">İlk satır başlık satırıdır (hariç tut)</label></div></div></div>` : ''}
    </div>
  `;
}
