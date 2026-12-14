/**
 * Setup Wizard Path A Column Mapping, Mode & Preference Toggle Actions
 * Extracted from wizard-actions.ts to keep files cleanly under 350 lines.
 * Thin Operator & Reporting Architecture
 */

import { type FeatureContext, type StudentSortMode } from '../../data/index';
import { handleWizardReadyAction } from './wizard-ready-actions';
import { ensureExtraSourceState, newExtraSourceDraft } from './wizard-extra-source-state';
import { handleExtraSourceAction } from './wizard-extra-source-actions';
import type { SetupWizardState } from './wizard-view';

/** Handles Path A column picks, name-mode cards, preference switches, and advanced toggles. */
export async function handlePathAStepActions(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  wiz: SetupWizardState,
  syncDom: () => void,
  context: FeatureContext
): Promise<boolean> {
  if (action === 'wizard-step1-ack') {
    wiz.step1Phase = 'name';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-step2-ack') {
    wiz.step2Phase = 'name';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-source-link') {
    wiz.errorMsg = '';
    wiz.keepSourceLink = ds.val === 'true';
    if (wiz.keepSourceLink && wiz.appendToNotebookId) {
      wiz.errorMsg = 'Bu tabloya eklenen yoklama için bağlantı saklanamıyor. Tek seferlik aktarımı seç.';
      await context.refresh();
      return true;
    }
    if (wiz.keepSourceLink && wiz.studentNoCol < 0) {
      wiz.errorMsg = 'Bağlı bir listeyi güvenle güncellemek için öğrenci numarası seçmelisin. Geri dönebilir veya tek seferlik aktarabilirsin.';
      await context.refresh();
      return true;
    }
    wiz.includeBottomRows = false;
    wiz.importLegacyHistory = false;
    wiz.legacyHistoryCols.clear();
    wiz.step = 14;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-sort-next' && (ds.sort === 'kaynak_sira' || ds.sort === 'alfabetik' || ds.sort === 'ogrenci_no')) {
    wiz.sortMode = ds.sort;
    wiz.importLegacyHistory = false;
    wiz.legacyHistoryCols.clear();
    wiz.step = 14;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-skip') {
    wiz.step = 14;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-start') {
    wiz.extrasPhase = 'legacy';
    wiz.extrasExpanded = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-split-no') {
    wiz.groupMode = 'fixed';
    wiz.groupCol = -1;
    wiz.extrasPhase = 'legacy';
    wiz.extrasExpanded = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-split-expand') {
    wiz.extrasExpanded = true;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-legacy-no') {
    wiz.importLegacyHistory = false;
    wiz.legacyHistoryCols.clear();
    wiz.step = 14;
    wiz.extrasExpanded = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-legacy-expand') {
    if (wiz.studentNoCol < 0) {
      wiz.errorMsg = 'Eski yoklamaları aktarmak için geri dönüp öğrenci numarası sütunu seç.';
      await context.refresh();
      return true;
    }
    wiz.importLegacyHistory = true;
    wiz.extrasExpanded = true;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-legacy-next') {
    wiz.step = 14;
    wiz.extrasExpanded = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-extras-studentno-skip') {
    wiz.studentNoCol = -1;
    if (wiz.keepSourceLink) {
      wiz.errorMsg = 'Numara olmadan kaynak bağlantısı güvenle güncellenemez. Geri dönüp bağlantıyı kapatabilirsin.';
    } else {
      wiz.errorMsg = '';
      wiz.step = 14;
    }
    await context.refresh();
    return true;
  }

  const nextStepAfterColumns = (): number => {
    if (wiz.appendToNotebookId || wiz.studentNoCol < 0) {
      wiz.keepSourceLink = false;
      wiz.includeBottomRows = false;
      return 14;
    }
    return 10;
  };

  if (action === 'wizard-smart-accept') {
    wiz.smartConfirmOpen = false;
    wiz.smartAccepted = true;
    wiz.step = nextStepAfterColumns();
    await context.refresh();
    return true;
  }

  if (action === 'wizard-smart-manual') {
    wiz.smartConfirmOpen = false;
    wiz.smartAccepted = false;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-choose-name-mode' && (ds.mode === 'single' || ds.mode === 'split')) {
    wiz.nameMode = ds.mode;
    wiz.namePickPhase = 'first';
    wiz.step = 7;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-name-col' && ds.col !== undefined) {
    const col = Number.parseInt(ds.col, 10);
    if (wiz.nameMode === 'single') {
      wiz.firstNameCol = col;
      wiz.step = 8;
    } else if (wiz.namePickPhase === 'first') {
      wiz.firstNameCol = col;
      wiz.namePickPhase = 'last';
    } else {
      wiz.lastNameCol = col;
      wiz.step = 8;
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-studentno-col' && ds.col !== undefined) {
    wiz.studentNoCol = Number.parseInt(ds.col, 10);
    wiz.step = 8.5;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-initial-no-skip') {
    wiz.studentNoCol = -1;
    wiz.step = 8.5;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-pick-label-col' && ds.col !== undefined) {
    wiz.labelCol = Number.parseInt(ds.col, 10);
    wiz.step = nextStepAfterColumns();
    await context.refresh();
    return true;
  }

  if (action === 'wizard-skip-label-col') {
    wiz.labelCol = -1;
    wiz.step = nextStepAfterColumns();
    await context.refresh();
    return true;
  }

  if (action === 'wizard-open-extra-same-file') {
    const extra = ensureExtraSourceState(wiz);
    const availableTabs = wiz.sourceTabs.filter(
      (t) => t.title !== wiz.selectedTabName && !extra.sources.some((s) => s.sourceFileId === wiz.sourceFileId && s.tabName === t.title)
    );
    if (!availableTabs.length) {
      wiz.errorMsg = 'Bu dosyada seçilebilecek başka sayfa kalmadı.';
      await context.refresh();
      return true;
    }
    wiz.errorMsg = '';
    Object.assign(extra.draft, newExtraSourceDraft(), {
      fileId: wiz.sourceFileId,
      fileName: wiz.sourceFileName,
      mimeType: wiz.sourceMimeType,
      tabs: availableTabs,
      phase: 'tabs'
    });
    wiz.step = 5.5;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-open-extra-other-file') {
    const extra = ensureExtraSourceState(wiz);
    extra.draft = newExtraSourceDraft();
    wiz.step = 5.5;
    return handleExtraSourceAction('wizard-extra-pick', {}, wiz, context);
  }

  if (action === 'wizard-toggle-bottom-rows') {
    syncDom();
    wiz.includeBottomRows = el.tagName === 'INPUT' ? (el as HTMLInputElement).checked : !wiz.includeBottomRows;
    await context.refresh();
    return true;
  }

  if ((action === 'wizard-pick-col' || action === 'wizard-map-col') && ds.field) {
    syncDom();
    const rawVal = ds.col !== undefined ? ds.col : (el as HTMLSelectElement).value;
    const val = Number.parseInt(rawVal, 10);
    if (ds.field === 'extras-groupCol') {
      wiz.groupCol = val;
      wiz.groupMode = val >= 0 ? 'column' : 'fixed';
      wiz.extrasPhase = 'legacy';
      wiz.extrasExpanded = false;
    } else if (ds.field === 'extras-studentNoCol') {
      wiz.errorMsg = '';
      wiz.studentNoCol = val;
      wiz.step = 14;
    } else if (ds.field === 'studentNoCol') {
      wiz.studentNoCol = val;
    } else if (ds.field === 'firstNameCol') {
      wiz.firstNameCol = val;
    } else if (ds.field === 'lastNameCol') {
      wiz.lastNameCol = val;
    } else if (ds.field === 'labelCol') {
      wiz.labelCol = val;
    } else if (ds.field === 'groupCol') {
      wiz.groupCol = val;
      wiz.groupMode = val >= 0 ? 'column' : 'fixed';
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-set-name-mode') {
    const val = ds.mode || (el as HTMLInputElement).value;
    if (val === 'single' || val === 'split') {
      wiz.nameMode = val;
      await context.refresh();
    }
    return true;
  }

  if (action === 'wizard-toggle-source-link') {
    syncDom();
    wiz.keepSourceLink = !wiz.keepSourceLink;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-toggle-split-groups') {
    syncDom();
    if (wiz.groupMode === 'column') {
      wiz.groupMode = 'fixed';
      wiz.groupCol = -1;
    } else {
      wiz.groupMode = 'column';
      if (wiz.groupCol < 0) wiz.groupCol = 0;
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-toggle-legacy-import') {
    syncDom();
    wiz.importLegacyHistory = !wiz.importLegacyHistory;
    await context.refresh();
    return true;
  }

  if (action === 'wizard-toggle-legacy-col' && ds.col !== undefined) {
    syncDom();
    const colIdx = Number.parseInt(ds.col, 10);
    if (wiz.legacyHistoryCols.has(colIdx)) wiz.legacyHistoryCols.delete(colIdx);
    else wiz.legacyHistoryCols.add(colIdx);
    await context.refresh();
    return true;
  }

  if (action === 'wizard-set-sort-mode') {
    syncDom();
    const sort = ds.sort || (el as HTMLInputElement).value;
    if (sort === 'kaynak_sira' || sort === 'alfabetik' || sort === 'ogrenci_no') {
      wiz.sortMode = sort as StudentSortMode;
      await context.refresh();
    }
    return true;
  }

  if (action === 'wizard-toggle-exclude-panel') {
    wiz.showExcludeList = !wiz.showExcludeList;
    await context.refresh();
    return true;
  }

  return handleWizardReadyAction(action, ds, wiz, context);
}
