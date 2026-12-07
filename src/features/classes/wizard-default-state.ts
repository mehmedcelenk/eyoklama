import type { SetupWizardState } from './wizard-manual-view';

export function createDefaultWizardState(): SetupWizardState {
  return {
    isOpen: false, path: 'choose', step: 1, isBusy: false, errorMsg: '', notebookName: '', createdNotebookId: '', appendToNotebookId: '', step1Phase: 'intro', step2Phase: 'intro',
    sourceFileId: '', sourceFileName: '', sourceMimeType: '', tempConvertedSheetId: '',
    sourceTabs: [], selectedTabName: '', previewGrid: [],
    usedSelectAll: false, rowPickMode: 'range', rangeAnchorRow: null, selectedRows: new Set<number>(),
    startCell: null, endCell: null,
    hasHeaderRow: true, includeBottomRows: false, keepSourceLink: true, showAdvanced: false,
    studentNoCol: -1, nameMode: 'single', namePickPhase: 'first',
    firstNameCol: 0, lastNameCol: 1, labelCol: -1, groupMode: 'fixed', groupCol: -1,
    fixedGroupName: '', currentBlockGroupName: '', stagedBlocks: [], excludedRowKeys: new Set<string>(),
    showExcludeList: false, extrasPhase: 'ask', extrasExpanded: false,
    importLegacyHistory: false, legacyHistoryCols: new Set<number>(),
    legacyPresentTokens: '+, var, v, p, 1, evet, ✓', legacyAbsentTokens: '-, yok, y, a, 0, hayır',
    legacyExcusedTokens: 'i, izinli, izin, r, raporlu', sortMode: 'kaynak_sira', courseTagsInput: '',
    shares: [], shareRoleDraft: 'writer', readyPhase: 'ask', shareEmailDraft: '',
    manualGroups: [{ id: 'grp_1', name: '9-A', students: [] }], activeManualGroupId: 'grp_1', manualPasteDraft: ''
  };
}

