/** Exact-key matching for source tables. Never falls back to names or row positions. */
export interface SourceKeyedRow {
  rowNumber: number;
  key: string;
}

export interface SourceMatchProblem {
  source: 'primary' | 'additional';
  kind: 'empty-source' | 'empty' | 'duplicate' | 'unmatched';
  key: string;
  rows: number[];
}

export type SourceMatchResult<P extends SourceKeyedRow, A extends SourceKeyedRow> =
  | { ok: true; pairs: Array<{ primary: P; additional: A }> }
  | { ok: false; problems: SourceMatchProblem[] };

/** Whitespace at the edges is ignored; case, punctuation and leading zeroes remain significant. */
export function matchSourceRows<P extends SourceKeyedRow, A extends SourceKeyedRow>(
  primary: P[], additional: A[]
): SourceMatchResult<P, A> {
  const problems: SourceMatchProblem[] = [];
  const index = <T extends SourceKeyedRow>(rows: T[], source: SourceMatchProblem['source']): Map<string, T[]> => {
    const map = new Map<string, T[]>();
    if (!rows.length) problems.push({ source, kind: 'empty-source', key: '', rows: [] });
    for (const row of rows) {
      const key = row.key.trim();
      if (!key) {
        problems.push({ source, kind: 'empty', key: '', rows: [row.rowNumber] });
        continue;
      }
      const values = map.get(key) || [];
      values.push(row);
      map.set(key, values);
    }
    for (const [key, values] of map) {
      if (values.length > 1) problems.push({ source, kind: 'duplicate', key, rows: values.map((r) => r.rowNumber) });
    }
    return map;
  };
  const left = index(primary, 'primary');
  const right = index(additional, 'additional');
  for (const [key, rows] of left) {
    if (!right.has(key)) problems.push({ source: 'primary', kind: 'unmatched', key, rows: rows.map((r) => r.rowNumber) });
  }
  for (const [key, rows] of right) {
    if (!left.has(key)) problems.push({ source: 'additional', kind: 'unmatched', key, rows: rows.map((r) => r.rowNumber) });
  }
  if (problems.length) return { ok: false, problems };
  return { ok: true, pairs: primary.map((row) => ({ primary: row, additional: right.get(row.key.trim())![0]! })) };
}
