import { goBackExtraSource } from './wizard-extra-source-actions';
import type { SetupWizardState } from './wizard-manual-view';

export function moveWizardBack(wiz: SetupWizardState): void {
    if (wiz.path === 'pathA' && wiz.step === 6) {
      wiz.step = 5.5;
    } else if (wiz.path === 'pathA' && wiz.step === 5.5) {
      goBackExtraSource(wiz);
    } else if (wiz.path === 'pathA' && wiz.step === 7 && wiz.nameMode === 'split' && wiz.namePickPhase === 'last') {
      wiz.namePickPhase = 'first';
    } else if (wiz.path === 'pathA' && wiz.step === 9) {
      wiz.step = 8.5;
    } else if (wiz.path === 'pathA' && wiz.step === 8.5) {
      wiz.step = 8;
    } else if (wiz.path === 'pathA' && wiz.step === 12) {
      wiz.step = 10;
    } else if (wiz.path === 'pathA' && wiz.step === 13) {
      if (wiz.extrasPhase === 'studentNo') { wiz.extrasPhase = 'legacy'; wiz.extrasExpanded = wiz.importLegacyHistory; }
      else if (wiz.extrasPhase === 'legacy') { wiz.extrasPhase = 'ask'; wiz.extrasExpanded = false; }
      else if (wiz.extrasPhase === 'split') { wiz.extrasPhase = 'ask'; wiz.extrasExpanded = false; }
      else wiz.step = 12;
    } else if (wiz.path === 'pathA' && wiz.step === 5 && wiz.stagedBlocks.length > 0) {
      wiz.step = 2;
    } else if (wiz.path === 'pathA' && wiz.step === 5 && wiz.sourceTabs.length <= 1) {
      wiz.step = 3;
    } else if (wiz.step === 1 && wiz.step1Phase === 'name') {
      wiz.step1Phase = 'intro';
    } else if (wiz.step === 2 && wiz.stagedBlocks.length > 0) {
      wiz.step = 14;
    } else if (
      wiz.step === 2 &&
      wiz.step2Phase === 'name' &&
      wiz.stagedBlocks.length === 0 &&
      !wiz.appendToNotebookId
    ) {
      wiz.step2Phase = 'intro';
    } else if (wiz.step > 1) {
      wiz.step -= 1;
    }
}
