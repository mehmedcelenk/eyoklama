import { afterEach, describe, expect, it, vi } from 'vitest';
import { getWizardState, resetWizardState, buildCurrentPathACandidates, renderSetupWizardHtml } from '../../src/features/classes/setup-wizard';
import { ensureExtraSourceState } from '../../src/features/classes/wizard-extra-source-state';
import { handleExtraSourceAction } from '../../src/features/classes/wizard-extra-source-actions';
import { buildCreationPayload } from '../../src/features/classes/wizard-submit';
import type { FeatureContext } from '../../src/data/models/types';

afterEach(() => vi.unstubAllGlobals());

const context = { getState: () => ({ session: { accessToken: 'mock' } }), refresh: async () => {} } as unknown as FeatureContext;

describe('additional source wizard', () => {
  it('selects fields from a second table and preserves matching instructions for later updates', async () => {
    resetWizardState();
    const wiz = getWizardState();
    Object.assign(wiz, { path: 'pathA', step: 5.5, sourceFileId: 'main', sourceFileName: 'Ana', selectedTabName: 'Liste',
      previewGrid: [['Kod', 'Ad'], ['a', 'Ayşe'], ['b', 'Ali']], startCell: { row: 0, col: 0 }, endCell: { row: 2, col: 1 },
      selectedRows: new Set([0, 1, 2]), hasHeaderRow: true, fixedGroupName: '9-A', firstNameCol: 1, keepSourceLink: true });
    const draft = ensureExtraSourceState(wiz).draft;
    Object.assign(draft, { phase: 'rows', fileId: 'extra', fileName: 'Numaralar', tabName: 'Öğrenciler',
      grid: [['Kod', 'No'], ['b', '102'], ['a', '101']] });
    await handleExtraSourceAction('wizard-extra-row', { row: '0' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-row', { row: '2' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-header', {}, wiz, context);
    await handleExtraSourceAction('wizard-extra-rows-next', {}, wiz, context);
    await handleExtraSourceAction('wizard-extra-primary-key', { col: '0' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-additional-key', { col: '0' }, wiz, context);
    expect(wiz.extraSources?.sources).toHaveLength(1);
    expect(wiz.step).toBe(8.5);
    wiz.step = 5.5;
    const secondDraft = wiz.extraSources!.draft;
    Object.assign(secondDraft, { phase: 'rows', fileId: 'third', fileName: 'Şubeler', tabName: 'Sınıflar',
      grid: [['No', 'Şube'], ['102', 'B'], ['101', 'A']] });
    await handleExtraSourceAction('wizard-extra-row', { row: '0' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-row', { row: '2' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-header', {}, wiz, context);
    await handleExtraSourceAction('wizard-extra-rows-next', {}, wiz, context);
    expect(renderSetupWizardHtml(wiz)).toContain('Numaralar · Sütun B');
    await handleExtraSourceAction('wizard-extra-primary-key', { col: '53' }, wiz, context);
    await handleExtraSourceAction('wizard-extra-additional-key', { col: '0' }, wiz, context);
    expect(wiz.extraSources?.sources).toHaveLength(2);
    expect(wiz.previewGrid[1]?.[105]).toBe('A');
    expect(wiz.previewGrid[2]?.[105]).toBe('B');
    wiz.studentNoCol = 53;
    expect(buildCurrentPathACandidates().map((row) => [row.fullName, row.studentNo])).toEqual([['Ayşe', '101'], ['Ali', '102']]);
    const created = buildCreationPayload(wiz, buildCurrentPathACandidates());
    expect(created.error).toBeUndefined();
    expect(created.payload?.sourceMapping?.primaryHeaders).toEqual([{ field: 'firstNameCol', column: 1, header: 'Ad' }]);
    expect(created.payload?.sourceMapping?.additionalSources?.[1]).toMatchObject({ sourceFileId: 'third', primaryKeyCol: 53, outputStartCol: 104 });
    expect(created.payload?.sourceMapping?.additionalSources?.[0]).toMatchObject({ sourceFileId: 'extra', tabName: 'Öğrenciler', primaryKeyCol: 0, additionalKeyCol: 0, outputStartCol: 52 });
    resetWizardState();
  });
});

it('does not leave the source step while its selected page is still loading', async () => {
  resetWizardState();
  const wiz = getWizardState();
  wiz.path = 'pathA';
  wiz.step = 5.5;
  const draft = ensureExtraSourceState(wiz).draft;
  Object.assign(draft, { phase: 'tabs', fileId: 'extra', fileName: 'Ek', tabName: '', mimeType: '', tabs: [{ title: 'Liste', sheetId: 1, rowCount: 2, columnCount: 1 }] });
  let finish: (value: unknown) => void = () => {};
  vi.stubGlobal('fetch', vi.fn().mockImplementation(() => new Promise((resolve) => { finish = resolve; })));
  const pending = handleExtraSourceAction('wizard-extra-tab', { tabTitle: 'Liste' }, wiz, context);
  await Promise.resolve();
  expect(wiz.isBusy).toBe(true);
  expect(renderSetupWizardHtml(wiz)).toMatch(/data-action="wizard-extra-tab"[^>]*disabled/);
  await handleExtraSourceAction('wizard-extra-done', {}, wiz, context);
  expect(wiz.step).toBe(5.5);
  finish({ ok: true, json: async () => ({ values: [['No'], ['101']] }) });
  await pending;
  expect(wiz.extraSources?.draft.phase).toBe('rows');
  expect(wiz.isBusy).toBe(false);
  resetWizardState();
});

it('shows all available columns consistently in the additional source row picker', () => {
  resetWizardState();
  const wiz = getWizardState();
  wiz.path = 'pathA';
  wiz.step = 5.5;
  const draft = ensureExtraSourceState(wiz).draft;
  Object.assign(draft, { phase: 'rows', grid: [['A', 'B', 'C', 'D', 'E', 'Ad'], ['1', '', '', '', '', '<Ayşe>'], ['2']] });
  const html = renderSetupWizardHtml(wiz);
  const container = document.createElement('div');
  container.innerHTML = html;
  expect(container.querySelector('thead th:last-child')?.textContent).toBe('F');
  expect(container.querySelectorAll('tbody tr:nth-child(2) td')).toHaveLength(6);
  expect(container.querySelector('tbody tr:nth-child(2) td:last-child')?.textContent).toBe('<Ayşe>');
  expect(container.querySelectorAll('tbody tr:nth-child(3) td')).toHaveLength(6);
  resetWizardState();
});
