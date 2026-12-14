import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getWizardState, resetWizardState, stageCurrentBlockAndPickAnother, buildCurrentPathACandidates } from '../../src/features/classes/setup-wizard';

afterEach(() => vi.unstubAllGlobals());

describe('staged attendance history', () => {
  beforeEach(() => resetWizardState());
  it('retains each selected block’s marks before starting the next one', () => {
    const wiz = getWizardState();
    Object.assign(wiz, { path: 'pathA', step: 14, fixedGroupName: '9-A', notebookName: 'Okul',
      previewGrid: [['No', 'Ad', '10/10/2026'], ['101', 'Ayşe', '+']],
      startCell: { row: 0, col: 0 }, endCell: { row: 1, col: 2 }, hasHeaderRow: true,
      selectedRows: new Set([0, 1]), studentNoCol: 0, firstNameCol: 1,
      importLegacyHistory: true, legacyHistoryCols: new Set([2]), keepSourceLink: false });
    stageCurrentBlockAndPickAnother();
    const staged = wiz.stagedBlocks[0];
    expect(staged?.legacySessions?.get('9-A')?.[0]?.marksByStudentNo).toEqual({ '101': '+' });
    expect(wiz.importLegacyHistory).toBe(false);
    expect(wiz.legacyHistoryCols.size).toBe(0);
  });
  it('binds each block to its final renamed sheet and writes only its own marks', async () => {
    const { buildCreationPayload } = await import('../../src/features/classes/wizard-submit');
    const { importWizardLegacySessions } = await import('../../src/features/classes/wizard-legacy');
    const wiz = getWizardState();
    Object.assign(wiz, { path: 'pathA', step: 14, fixedGroupName: '9-A', notebookName: 'Okul',
      previewGrid: [['No', 'Ad', '10/10/2026'], ['101', 'Ayşe', '+']],
      startCell: { row: 0, col: 0 }, endCell: { row: 1, col: 2 }, hasHeaderRow: true,
      selectedRows: new Set([0, 1]), studentNoCol: 0, firstNameCol: 1,
      importLegacyHistory: true, legacyHistoryCols: new Set([2]), keepSourceLink: false });
    stageCurrentBlockAndPickAnother();
    Object.assign(wiz, { fixedGroupName: '9-A', previewGrid: [['No', 'Ad', '17/10/2026'], ['102', 'Ali', 'i']],
      startCell: { row: 0, col: 0 }, endCell: { row: 1, col: 2 }, selectedRows: new Set([0, 1]),
      studentNoCol: 0, firstNameCol: 1, importLegacyHistory: true, legacyHistoryCols: new Set([2]) });
    const built = buildCreationPayload(wiz, buildCurrentPathACandidates());
    expect(built.error).toBeUndefined();
    expect(built.payload?.groups.map((group) => group.name)).toEqual(['9-A', '9-A (2)']);
    expect(built.payload?.legacyByGroup?.map((drafts) => drafts[0]?.marksByStudentNo)).toEqual([{ '101': '+' }, { '102': 'i' }]);
    const groups = built.payload!.groups.map((group, index) => ({ ...group, name: `Yeniden Adlandırılan ${index}`, sheetId: index + 200, yoklamaId: String(index) }));
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    await importWizardLegacySessions('token', 'sheet', groups, built.payload!.legacyByGroup!);
    const writes = fetchMock.mock.calls.filter((call) => call[1]?.method === 'PUT');
    expect(writes).toHaveLength(2);
    expect(decodeURIComponent(String(writes[0]?.[0]))).toContain('Yeniden Adlandırılan 0');
    expect(decodeURIComponent(String(writes[1]?.[0]))).toContain('Yeniden Adlandırılan 1');
    expect(JSON.parse(writes[0]?.[1]?.body as string).values[1]).toEqual(['+']);
    expect(JSON.parse(writes[1]?.[1]?.body as string).values[1]).toEqual(['i']);
  });

});

it('rejects generated identifiers that collide across different attendance blocks', async () => {
  resetWizardState();
  const { buildCreationPayload } = await import('../../src/features/classes/wizard-submit');
  const wiz = getWizardState();
  Object.assign(wiz, { path: 'pathA', step: 14, fixedGroupName: '9-A', notebookName: 'Okul',
    previewGrid: [['Ad'], ['Ayşe']], startCell: { row: 0, col: 0 }, endCell: { row: 1, col: 0 },
    hasHeaderRow: true, selectedRows: new Set([0, 1]), studentNoCol: -1, firstNameCol: 0, keepSourceLink: false });
  stageCurrentBlockAndPickAnother();
  Object.assign(wiz, { fixedGroupName: '9-B', previewGrid: [['Ad'], ['Ali']],
    startCell: { row: 0, col: 0 }, endCell: { row: 1, col: 0 }, selectedRows: new Set([0, 1]), studentNoCol: -1, firstNameCol: 0 });
  const result = buildCreationPayload(wiz, buildCurrentPathACandidates());
  expect(result.error).toBeUndefined();
  expect(result.payload?.groups[0]?.students[0]?.studentNo).toBe('9A-2');
  expect(result.payload?.groups[1]?.students[0]?.studentNo).toBe('9B-2');
  resetWizardState();
});

it('does not reject the same explicitly supplied student number in multiple groups', async () => {
  resetWizardState();
  const { buildCreationPayload } = await import('../../src/features/classes/wizard-submit');
  const wiz = getWizardState();
  const student = { rowKey: 'row_2', sheetRowNumber: 2, studentNo: '101', fullName: 'Ayşe', groupName: '9-A', excluded: false };
  Object.assign(wiz, { path: 'pathA', keepSourceLink: false, fixedGroupName: '9-B', studentNoCol: 0,
    stagedBlocks: [{ id: 'a', groupName: '9-A', items: [student], generatedIds: false, groupMode: 'fixed' }] });
  const result = buildCreationPayload(wiz, [{ ...student, groupName: '9-B' }]);
  expect(result.error).toBeUndefined();
  expect(result.payload?.groups).toHaveLength(2);
  resetWizardState();
});
