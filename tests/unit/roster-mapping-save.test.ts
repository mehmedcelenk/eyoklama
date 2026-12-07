import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getRosterUpdateState, resetRosterUpdateState, saveRosterSourceMapping } from '../../src/features/classes/roster-update';
import type { FeatureContext, NotebookMeta } from '../../src/data/models/types';

const meta: NotebookMeta = { notebookName: 'Test', version: 4, sortMode: 'kaynak_sira', courseTags: [], createdAt: '2026-01-01', sourceMapping: { sourceFileId: 'src', tabName: 'Liste', startCell: 'A1', endCell: 'C2', hasHeaderRow: true, includeBottomRows: false, studentNoCol: 0, firstNameCol: 1 } };
function setup() {
  const state = { session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', name: 'Test', ownedByMe: true, canEdit: true, meta }] } };
  const context = { getState: () => state, setState: vi.fn(), refresh: vi.fn().mockResolvedValue(undefined) } as unknown as FeatureContext;
  const upd = getRosterUpdateState();
  upd.mappingDraft = { ...meta.sourceMapping!, firstNameCol: 2 };
  upd.mappingValidated = true;
  return { context, upd };
}
beforeEach(() => { localStorage.clear(); resetRosterUpdateState(); });
afterEach(() => vi.unstubAllGlobals());

describe('saving validated source mappings', () => {
  it('writes only metadata even when no roster changes exist', async () => {
    const { context, upd } = setup();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    await saveRosterSourceMapping(context);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(decodeURIComponent(String(fetchMock.mock.calls[0]?.[0]))).toContain('_eYoklamaMeta');
    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(JSON.parse(body.values[1][1]).sourceMapping.firstNameCol).toBe(2);
    expect(upd.errorMsg).toBe('');
    expect(context.setState).toHaveBeenCalled();
  });
  it('does not write if validation failed and reports write failures', async () => {
    const { context, upd } = setup();
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    vi.stubGlobal('fetch', fetchMock);
    upd.mappingValidated = false;
    await saveRosterSourceMapping(context);
    expect(fetchMock).not.toHaveBeenCalled();
    upd.mappingValidated = true;
    await saveRosterSourceMapping(context);
    expect(upd.errorMsg).toContain('kaydedilemedi');
    expect(context.setState).not.toHaveBeenCalled();
  });
});

it('saves a remapped column after a successful scan even when there are no student changes', async () => {
  const { handleTakeAndRosterAction } = await import('../../src/features/classes/attendance-actions');
  const state = { session: { accessToken: 'token' }, classes: { activeNotebookId: 'nb', notebooks: [{ fileId: 'nb', name: 'Test', ownedByMe: true, canEdit: true, meta }], groups: [{ name: 'Genel Grup', students: [{ studentNo: '101', fullName: 'Ada', status: 'aktif' }] }] } };
  const context = { getState: () => state, setState: vi.fn(), refresh: vi.fn().mockResolvedValue(undefined) } as unknown as FeatureContext;
  getRosterUpdateState().mappingDraft = { ...meta.sourceMapping! };
  document.body.innerHTML = '<select id="remapStuNoCol"><option value="0" selected>No</option></select><select id="remapFirstCol"><option value="2" selected>Ad</option></select><select id="remapLastCol"><option value="-1" selected>Yok</option></select><select id="remapGroupCol"><option value="-1" selected>Yok</option></select>';
  const fetchMock = vi.fn().mockImplementation(async (input: string, init?: RequestInit) => ({ ok: true, json: async () => init?.method === 'PUT' ? {} : String(input).includes('/values/') ? { values: [['No', 'Eski', 'Ad'], ['101', 'Ada', 'Ada']] } : { sheets: [{ properties: { title: 'Liste' } }] } }));
  vi.stubGlobal('fetch', fetchMock);
  await handleTakeAndRosterAction('roster-save-column-remap', {}, document.createElement('button'), context);
  const put = fetchMock.mock.calls.find((call) => call[1]?.method === 'PUT');
  expect(put).toBeDefined();
  expect(JSON.parse(JSON.parse(put?.[1]?.body as string).values[1][1]).sourceMapping.firstNameCol).toBe(2);
  expect(getRosterUpdateState().diffItems).toEqual([]);
});
