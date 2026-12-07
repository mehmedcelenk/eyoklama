import { afterEach, describe, expect, it, vi } from 'vitest';
import { mergeSourceGrid } from '../../src/features/classes/source-grid-merge';
import { readAdditionalSourceColumns } from '../../src/features/classes/roster-extra-sources';
import type { AdditionalSourceMapping, SourceMappingConfig } from '../../src/data/models/types';

const extra: AdditionalSourceMapping = {
  sourceFileId: 'extra', sourceFileName: 'Numaralar', tabName: 'Liste', startRow: 0, endRow: 2,
  hasHeaderRow: true, primaryKeyCol: 0, additionalKeyCol: 0, outputStartCol: 52
};
const primary = [['Anahtar', 'İsim'], ['a', 'Ayşe'], ['b', 'Ali']];
const secondary = [['Anahtar', 'No'], ['b', '002'], ['a', '001']];
const mapping: SourceMappingConfig = {
  sourceFileId: 'main', tabName: 'Kişiler', startCell: 'A1', endCell: 'CZ3',
  includeBottomRows: false, hasHeaderRow: true, studentNoCol: 53, firstNameCol: 1,
  additionalSources: [extra]
};

afterEach(() => vi.unstubAllGlobals());

describe('additional source grid merging', () => {
  it('matches keys rather than row position and keeps the original grids intact', () => {
    const before = JSON.stringify([primary, secondary]);
    const result = mergeSourceGrid(primary, [1, 2], secondary, extra, 0);
    expect(result.problems).toEqual([]);
    if ('grid' in result) {
      expect(result.grid[0]?.[53]).toBe('No');
      expect(result.grid[1]?.[53]).toBe('001');
      expect(result.grid[2]?.[53]).toBe('002');
    }
    expect(JSON.stringify([primary, secondary])).toBe(before);
  });
  it('rejects a missing or duplicate key without producing a partial grid', () => {
    const result = mergeSourceGrid(primary, [1, 2], [['Anahtar'], ['a'], ['a']], extra, 0);
    expect(result).not.toHaveProperty('grid');
    expect(result.problems).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: 'additional', kind: 'duplicate', rows: [2, 3] }),
      expect.objectContaining({ source: 'primary', kind: 'unmatched', rows: [3] })
    ]));
  });
  it('re-reads and revalidates the additional source before reconstructing a linked roster', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () =>
      url.includes('/values/') ? { values: secondary } : { sheets: [{ properties: { title: 'Liste', gridProperties: { rowCount: 3 } } }] }
    }));
    vi.stubGlobal('fetch', fetchMock);
    const rebuilt = await readAdditionalSourceColumns('token', primary, mapping, 0, 2);
    expect(rebuilt[1]?.[53]).toBe('001');
    expect(rebuilt[2]?.[53]).toBe('002');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('stops when a saved source header or mapped column disappears', async () => {
    const protectedMapping = { ...mapping, additionalSources: [{ ...extra, primaryKeyHeader: 'Anahtar', columnHeaders: ['Anahtar', 'No'] }] };
    const reply = (values: string[][]) => vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () =>
      url.includes('/values/') ? { values } : { sheets: [{ properties: { title: 'Liste', gridProperties: { rowCount: 3 } } }] }
    }));
    vi.stubGlobal('fetch', reply([['Anahtar', 'Başka'], ['b', '002'], ['a', '001']]));
    await expect(readAdditionalSourceColumns('token', primary, protectedMapping, 0, 2)).rejects.toThrow('başlıkları değişmiş');
    vi.stubGlobal('fetch', reply([['Anahtar'], ['b'], ['a']]));
    await expect(readAdditionalSourceColumns('token', primary, protectedMapping, 0, 2)).rejects.toThrow('sütun bulunamadı');
    await expect(readAdditionalSourceColumns('token', [['Farklı', 'İsim'], ...primary.slice(1)], protectedMapping, 0, 2)).rejects.toThrow('başlığı değişmiş');
  });
  it('stops the update when an extra table loses a match or cannot be read', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () =>
      url.includes('/values/') ? { values: [['Anahtar', 'No'], ['a', '001']] } : { sheets: [{ properties: { title: 'Liste', gridProperties: { rowCount: 3 } } }] }
    })));
    await expect(readAdditionalSourceColumns('token', primary, mapping, 0, 2)).rejects.toThrow('eşleşme yok');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('erişim yok')));
    await expect(readAdditionalSourceColumns('token', primary, mapping, 0, 2)).rejects.toThrow('erişim yok');
  });
});

it('invalidates a previously prepared diff if a linked source later fails', async () => {
  const { getRosterUpdateState, loadRosterDiffFromSource, resetRosterUpdateState } = await import('../../src/features/classes/roster-update');
  const state = getRosterUpdateState();
  state.diffItems = [{ id: 'old', type: 'added', studentNo: '1', fullName: 'Öğrenci', groupName: '9-A', selectedByDefault: true }];
  state.selectedDiffIds.add('old');
  const context = {
    getState: () => ({ session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', meta: { sourceMapping: mapping } }] } }),
    refresh: vi.fn().mockResolvedValue(undefined)
  } as unknown as import('../../src/data/models/types').FeatureContext;
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('erişim yok')));
  await loadRosterDiffFromSource(context);
  expect(state.errorMsg).toContain('erişim yok');
  expect(state.diffItems).toEqual([]);
  expect(state.selectedDiffIds.size).toBe(0);
  resetRosterUpdateState();
});

it('keeps an additional-table column selected in the update remapping screen', async () => {
  const { renderRosterUpdateModalHtml } = await import('../../src/features/classes/roster-update-view');
  const context = { getState: () => ({ classes: { groups: [] } }) } as unknown as import('../../src/data/models/types').FeatureContext;
  const html = renderRosterUpdateModalHtml({ isOpen: true, mode: 'edit-columns', isBusy: false, errorMsg: '', diffItems: [], selectedDiffIds: new Set(), allowBulkLossOverride: false, mappingDraft: mapping }, context);
  expect(html).toContain('<option value="53" selected>Numaralar · Sütun B</option>');
  expect(html).toContain('İlk tablo · Sütun AZ');
});

it('shows the source error without claiming that the lists are up to date', async () => {
  const { renderRosterUpdateModalHtml } = await import('../../src/features/classes/roster-update-view');
  const context = { getState: () => ({ classes: { groups: [] } }) } as unknown as import('../../src/data/models/types').FeatureContext;
  const html = renderRosterUpdateModalHtml({ isOpen: true, mode: 'diff', isBusy: false, errorMsg: 'Eşleşme bulunamadı.', diffItems: [], selectedDiffIds: new Set(), allowBulkLossOverride: false, mappingDraft: mapping }, context);
  expect(html).toContain('Eşleşme bulunamadı.');
  expect(html).not.toContain('birebir güncel');
});

it('does not retain actionable differences after a bulk-loss safety failure', async () => {
  const { getRosterUpdateState, loadRosterDiffFromSource, resetRosterUpdateState } = await import('../../src/features/classes/roster-update');
  resetRosterUpdateState();
  const single = { sourceFileId: 'main', tabName: 'Liste', startCell: 'A1', endCell: 'B2', includeBottomRows: false, hasHeaderRow: true, studentNoCol: 0, firstNameCol: 1, fixedGroupName: '9-A' };
  const context = {
    getState: () => ({ session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', meta: { sourceMapping: single } }], groups: [{ name: '9-A', students: Array.from({ length: 20 }, (_, i) => ({ studentNo: String(i + 1), fullName: `Öğrenci ${i + 1}`, status: 'aktif' })) }] } }),
    refresh: vi.fn().mockResolvedValue(undefined)
  } as unknown as import('../../src/data/models/types').FeatureContext;
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () =>
    url.includes('/values/') ? { values: [['No', 'Ad'], ['1', 'Değişmiş İsim']] } : { sheets: [{ properties: { title: 'Liste' } }] }
  })));
  await loadRosterDiffFromSource(context);
  const state = getRosterUpdateState();
  expect(state.errorMsg).toContain('toplu öğrenci kaybı');
  expect(state.diffItems).toEqual([]);
  expect(state.selectedDiffIds.size).toBe(0);
  resetRosterUpdateState();
});

it('builds a controlled update from both sources even when the second source is reordered', async () => {
  const { getRosterUpdateState, loadRosterDiffFromSource, resetRosterUpdateState } = await import('../../src/features/classes/roster-update');
  resetRosterUpdateState();
  const linkedMapping = { ...mapping, tabName: 'Kişiler', fixedGroupName: '9-A' };
  const context = {
    getState: () => ({ session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', meta: { sourceMapping: linkedMapping } }], groups: [{ name: '9-A', students: [{ studentNo: '001', fullName: 'Ayşe Eski', status: 'aktif' }, { studentNo: '002', fullName: 'Ali', status: 'aktif' }] }] } }),
    refresh: vi.fn().mockResolvedValue(undefined)
  } as unknown as import('../../src/data/models/types').FeatureContext;
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (input: string) => {
    const isExtra = String(input).includes('/extra');
    return { ok: true, json: async () => String(input).includes('/values/')
      ? { values: isExtra ? secondary : primary }
      : { sheets: [{ properties: { title: isExtra ? 'Liste' : 'Kişiler' } }] } };
  }));
  await loadRosterDiffFromSource(context);
  const state = getRosterUpdateState();
  expect(state.errorMsg).toBe('');
  expect(state.diffItems).toEqual([expect.objectContaining({ type: 'renamed', studentNo: '001', oldFullName: 'Ayşe Eski', fullName: 'Ayşe' })]);
  resetRosterUpdateState();
});

it('reconstructs a later source linked through an earlier additional source', async () => {
  const chained: AdditionalSourceMapping = { sourceFileId: 'third', sourceFileName: 'Şubeler', tabName: 'Şubeler', startRow: 0, endRow: 2, hasHeaderRow: true, primaryKeyCol: 53, additionalKeyCol: 0, outputStartCol: 104, primaryKeyHeader: 'No', columnHeaders: ['No', 'Şube'] };
  const chainedMapping = { ...mapping, additionalSources: [extra, chained] };
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (input: string) => {
    const isThird = String(input).includes('/third');
    return { ok: true, json: async () => String(input).includes('/values/')
      ? { values: isThird ? [['No', 'Şube'], ['001', 'A'], ['002', 'B']] : secondary }
      : { sheets: [{ properties: { title: isThird ? 'Şubeler' : 'Liste' } }] } };
  }));
  const result = await readAdditionalSourceColumns('token', primary, chainedMapping, 0, 2);
  expect(result[1]?.[105]).toBe('A');
  expect(result[2]?.[105]).toBe('B');
});

it('stops rather than guessing when the saved source range is invalid', async () => {
  const { getRosterUpdateState, loadRosterDiffFromSource, resetRosterUpdateState } = await import('../../src/features/classes/roster-update');
  resetRosterUpdateState();
  const badMapping = { sourceFileId: 'main', tabName: 'Liste', startCell: 'INVALID', endCell: 'B2', includeBottomRows: false, hasHeaderRow: true, studentNoCol: 0, firstNameCol: 1 };
  const context = { getState: () => ({ session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', meta: { sourceMapping: badMapping } }], groups: [] } }), refresh: vi.fn().mockResolvedValue(undefined) } as unknown as import('../../src/data/models/types').FeatureContext;
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () => url.includes('/values/') ? { values: [['No', 'Ad'], ['101', 'Ada']] } : { sheets: [{ properties: { title: 'Liste' } }] } })));
  await loadRosterDiffFromSource(context);
  expect(getRosterUpdateState().errorMsg).toContain('satır aralığı');
  expect(getRosterUpdateState().diffItems).toEqual([]);
  resetRosterUpdateState();
});
