import { matchSourceRows, type SourceMatchProblem } from '../../data/models/source-match';
import type { AdditionalSourceMapping } from '../../data/models/types';

export const SOURCE_COLUMN_WIDTH = 52;

/** Materialize a new grid only after every selected row has one explicit key match. */
export function mergeSourceGrid(
  primary: string[][],
  primaryRows: number[],
  additional: string[][],
  config: AdditionalSourceMapping,
  primaryHeaderRow?: number
): { grid: string[][]; problems: [] } | { problems: SourceMatchProblem[] } {
  const occupied = (row: string[] | undefined): boolean => Boolean(row?.some((v) => String(v ?? '').trim()));
  const left = primaryRows.filter((row) => occupied(primary[row])).map((row) => ({
    rowNumber: row + 1, key: String(primary[row]?.[config.primaryKeyCol] ?? ''), index: row
  }));
  const first = config.startRow + (config.hasHeaderRow ? 1 : 0);
  const right = Array.from({ length: Math.max(0, config.endRow - first + 1) }, (_, i) => first + i)
    .filter((row) => occupied(additional[row]))
    .map((row) => ({ rowNumber: row + 1, key: String(additional[row]?.[config.additionalKeyCol] ?? ''), index: row }));
  const result = matchSourceRows(left, right);
  if (!result.ok) return { problems: result.problems };
  const grid = primary.map((row) => [...row]);
  for (const pair of result.pairs) {
    const row = grid[pair.primary.index] || (grid[pair.primary.index] = []);
    for (let col = 0; col < SOURCE_COLUMN_WIDTH; col++) {
      row[config.outputStartCol + col] = String(additional[pair.additional.index]?.[col] ?? '');
    }
  }
  if (primaryHeaderRow !== undefined && config.hasHeaderRow && grid[primaryHeaderRow]) {
    for (let col = 0; col < SOURCE_COLUMN_WIDTH; col++) {
      grid[primaryHeaderRow]![config.outputStartCol + col] = String(additional[config.startRow]?.[col] ?? '');
    }
  }
  return { grid, problems: [] };
}

export function formatSourceMatchProblems(problems: SourceMatchProblem[]): string {
  return problems.map((p) => {
    const source = p.source === 'primary' ? 'İlk tablo' : 'Ek tablo';
    const rows = p.rows.map((r) => `Satır ${r}`).join(', ');
    if (p.kind === 'empty-source') return `${source}: seçili öğrenci satırı yok.`;
    if (p.kind === 'empty') return `${source}: ${rows} için ortak bilgi boş.`;
    if (p.kind === 'duplicate') return `${source}: ${rows} aynı ortak bilgiyi taşıyor (${p.key}).`;
    return `${source}: ${rows} için diğer tabloda eşleşme yok (${p.key}).`;
  }).join(' ');
}
