import type { FeatureContext } from '../../data/index';
import {
  addOneTimeStudentDirectly,
  applySelectedRosterDiff,
  getRosterUpdateState,
  loadRosterDiffFromSource,
  resetRosterUpdateState,
  saveRosterSourceMapping
} from './roster-update';
const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export async function handleRosterAction(
  action: string,
  ds: DOMStringMap,
  el: HTMLElement,
  context: FeatureContext
): Promise<boolean> {
  // Controlled Roster Update (`Öğrenci Listesini Güncelle`) actions
  if (action === 'open-roster-update') {
    resetRosterUpdateState();
    const upd = getRosterUpdateState();
    upd.isOpen = true;
    upd.mode = (ds.mode as 'diff' | 'edit-columns' | 'one-time-add') || 'diff';
    context.navigate('classes');
    if (upd.mode === 'diff' || upd.mode === 'edit-columns') {
      await loadRosterDiffFromSource(context);
    } else {
      await context.refresh();
    }
    return true;
  }

  if (action.startsWith('roster-') && getRosterUpdateState().isBusy) return true;

  if (action === 'roster-close-modal') {
    resetRosterUpdateState();
    await context.refresh();
    return true;
  }

  if (action === 'roster-switch-mode' && ds.mode) {
    const upd = getRosterUpdateState();
    upd.mode = ds.mode as 'diff' | 'edit-columns' | 'one-time-add';
    upd.errorMsg = '';
    if (upd.mode === 'diff' && !upd.diffItems.length) {
      await loadRosterDiffFromSource(context);
    } else {
      await context.refresh();
    }
    return true;
  }

  if (action === 'roster-toggle-diff-item' && ds.diffId) {
    const upd = getRosterUpdateState();
    const checked = (el as HTMLInputElement).checked;
    if (checked) upd.selectedDiffIds.add(ds.diffId);
    else upd.selectedDiffIds.delete(ds.diffId);
    await context.refresh();
    return true;
  }

  if (action === 'roster-select-all-diffs') {
    const upd = getRosterUpdateState();
    for (const item of upd.diffItems) {
      upd.selectedDiffIds.add(item.id);
    }
    await context.refresh();
    return true;
  }

  if (action === 'roster-apply-selected-diffs') {
    await applySelectedRosterDiff(context);
    return true;
  }

  if (action === 'roster-fix-issue') {
    const upd = getRosterUpdateState();
    const summary = upd.diffSummary;
    const sourceFileId = upd.mappingDraft?.sourceFileId;
    if (
      sourceFileId &&
      summary &&
      (summary.missingStudentNoCount > 0 || summary.duplicateStudentNoCount > 0) &&
      typeof window !== 'undefined' &&
      typeof window.open === 'function'
    ) {
      window.open(
        `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sourceFileId)}/edit`,
        '_blank',
        'noopener,noreferrer'
      );
      return true;
    }
    if (upd.mappingDraft) {
      upd.mode = 'edit-columns';
      await context.refresh();
    }
    return true;
  }

  if (action === 'roster-rescan-source') {
    await loadRosterDiffFromSource(context);
    return true;
  }

  if (action === 'roster-save-column-remap') {
    const upd = getRosterUpdateState();
    if (upd.mappingDraft) {
      const noCol = Number.parseInt(($('remapStuNoCol') as HTMLSelectElement | null)?.value || '0', 10);
      const firstCol = Number.parseInt(($('remapFirstCol') as HTMLSelectElement | null)?.value || '1', 10);
      const lastCol = Number.parseInt(($('remapLastCol') as HTMLSelectElement | null)?.value || '-1', 10);
      const grpCol = Number.parseInt(($('remapGroupCol') as HTMLSelectElement | null)?.value || '-1', 10);

      upd.mappingDraft = {
        ...upd.mappingDraft,
        studentNoCol: noCol,
        firstNameCol: firstCol,
        lastNameCol: lastCol >= 0 ? lastCol : undefined,
        groupCol: grpCol >= 0 ? grpCol : undefined
      };
      upd.mode = 'diff';
      await loadRosterDiffFromSource(context);
      await saveRosterSourceMapping(context);
    }
    return true;
  }

  if (action === 'roster-submit-one-time') {
    const no = ($('oneTimeStuNo') as HTMLInputElement | null)?.value || '';
    const name = ($('oneTimeStuName') as HTMLInputElement | null)?.value || '';
    const grp = ($('oneTimeStuGroup') as HTMLInputElement | null)?.value || '';
    await addOneTimeStudentDirectly(no, name, grp, context);
    return true;
  }

  return false;
}
