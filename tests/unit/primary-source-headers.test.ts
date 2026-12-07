import { afterEach, describe, expect, it, vi } from 'vitest';
import { capturePrimaryHeaders, validatePrimaryHeaders } from '../../src/features/classes/roster-primary-headers';
import type { SourceMappingConfig } from '../../src/data/models/types';

const mapping: SourceMappingConfig = { sourceFileId: 'id', tabName: 'Liste', startCell: 'A1', endCell: 'C3', hasHeaderRow: true, includeBottomRows: false, studentNoCol: 0, firstNameCol: 1, labelCol: 2 };
const original = [['No', 'Ad', 'Şube'], ['101', 'Ayşe', 'A']];

describe('primary source header protection', () => {
  it('stops when the header of a still-selected column changes', () => {
    const bindings = capturePrimaryHeaders(mapping, original, 0);
    expect(validatePrimaryHeaders({ ...mapping, primaryHeaders: bindings }, [['No', 'Başka', 'Şube']], 0)).toContain('başlığı değişmiş');
  });
  it('allows an explicitly changed column and preserves legacy mappings without snapshots', () => {
    const bindings = capturePrimaryHeaders(mapping, original, 0);
    const reordered = [['No', 'Şube', 'Ad'], ['101', 'A', 'Ayşe']];
    expect(validatePrimaryHeaders({ ...mapping, firstNameCol: 2, labelCol: 1, primaryHeaders: bindings }, reordered, 0)).toBeNull();
    expect(validatePrimaryHeaders(mapping, reordered, 0)).toBeNull();
  });
});


afterEach(() => vi.unstubAllGlobals());
it('prevents a roster update when a saved primary header changes', async () => {
  const { getRosterUpdateState, loadRosterDiffFromSource, resetRosterUpdateState } = await import('../../src/features/classes/roster-update');
  resetRosterUpdateState();
  const saved = { ...mapping, primaryHeaders: capturePrimaryHeaders(mapping, original, 0) };
  const context = { getState: () => ({ session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', meta: { sourceMapping: saved } }], groups: [] } }), refresh: vi.fn().mockResolvedValue(undefined) } as unknown as import('../../src/data/models/types').FeatureContext;
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url: string) => ({ ok: true, json: async () => url.includes('/values/') ? { values: [['No', 'Farklı', 'Şube'], ['101', 'Ayşe', 'A']] } : { sheets: [{ properties: { title: 'Liste' } }] } })));
  await loadRosterDiffFromSource(context);
  expect(getRosterUpdateState().errorMsg).toContain('başlığı değişmiş');
  expect(getRosterUpdateState().diffItems).toEqual([]);
  resetRosterUpdateState();
});
