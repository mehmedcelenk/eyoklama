import { columnIndexToLetter } from '../../data/google/sheets-matrix';
import type { ColumnOption } from './range-picker';
import type { ExtraSourceState } from './wizard-extra-source-types';
import { SOURCE_COLUMN_WIDTH } from './source-grid-merge';

/** Display source names while keeping the internal combined column index unchanged. */
export function describeSourceColumns(cols: ColumnOption[], extra?: ExtraSourceState): ColumnOption[] {
  if (!extra?.sources.length) return cols;
  return cols.map((col) => {
    const source = extra.sources.find((s) => col.colIndex >= s.outputStartCol && col.colIndex < s.outputStartCol + SOURCE_COLUMN_WIDTH);
    if (!source) return col;
    const letter = `${columnIndexToLetter(col.colIndex - source.outputStartCol)} · ${source.sourceFileName}`;
    return { ...col, letter, headerLabel: `Sütun ${letter}` };
  });
}
