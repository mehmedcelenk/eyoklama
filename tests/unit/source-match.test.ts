import { describe, expect, it } from 'vitest';
import { matchSourceRows } from '../../src/data/models/source-match';

describe('source table key matching', () => {
  it('joins by explicit key regardless of row order without treating leading zeroes as equivalent', () => {
    const a = [{ rowNumber: 2, key: ' 001 ', name: 'Ada' }, { rowNumber: 3, key: '1', name: 'Ali' }];
    const b = [{ rowNumber: 20, key: '1', label: 'B' }, { rowNumber: 10, key: '001', label: 'A' }];
    const result = matchSourceRows(a, b);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.pairs.map((pair) => pair.additional.label)).toEqual(['A', 'B']);
  });
  it('rejects empty sources even when both tables are empty', () => {
    expect(matchSourceRows([], [])).toEqual({ ok: false, problems: [
      { source: 'primary', kind: 'empty-source', key: '', rows: [] },
      { source: 'additional', kind: 'empty-source', key: '', rows: [] }
    ] });
  });
  it('reports missing, duplicated and unmatched keys on both sides without returning a partial join', () => {
    const result = matchSourceRows(
      [{ rowNumber: 2, key: '' }, { rowNumber: 3, key: 'x' }, { rowNumber: 4, key: 'x' }, { rowNumber: 5, key: 'only-a' }],
      [{ rowNumber: 7, key: 'x' }, { rowNumber: 8, key: 'only-b' }, { rowNumber: 9, key: '' }]
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problems).toEqual(expect.arrayContaining([
      { source: 'primary', kind: 'empty', key: '', rows: [2] },
      { source: 'additional', kind: 'empty', key: '', rows: [9] },
      { source: 'primary', kind: 'duplicate', key: 'x', rows: [3, 4] },
      { source: 'primary', kind: 'unmatched', key: 'only-a', rows: [5] },
      { source: 'additional', kind: 'unmatched', key: 'only-b', rows: [8] }
    ]));
  });
});
