import type { CandidateRosterItem } from './wizard-model';
import type { SetupWizardState } from './wizard-manual-view';

function slugGroupTag(name: string, fallbackIdx: number): string {
  const clean = name
    .toLocaleUpperCase('tr-TR')
    .replace(/[^A-Z0-9ÇĞİÖŞÜ]+/gi, '')
    .slice(0, 10);
  return clean || `G${fallbackIdx + 1}`;
}

/**
 * Ensures auto-generated (`OGR-x`) identifiers are uniquely scoped per yoklama block
 * so adding multiple yoklamas without a student-number column never collides.
 */
export function disambiguateGeneratedIds(wiz: SetupWizardState, current: CandidateRosterItem[]): void {
  const totalBlocks = wiz.stagedBlocks.length + (current.some((c) => !c.excluded) ? 1 : 0);
  if (totalBlocks <= 1 && !wiz.appendToNotebookId) return;

  wiz.stagedBlocks.forEach((block, idx) => {
    if (!block.generatedIds) return;
    const tag = slugGroupTag(block.groupName, idx);
    block.items.forEach((item) => {
      if (item.studentNo.startsWith('OGR-')) {
        item.studentNo = `${tag}-${item.studentNo.slice(4)}`;
      }
    });
  });

  if (wiz.studentNoCol < 0) {
    const tag = slugGroupTag(wiz.fixedGroupName || wiz.currentBlockGroupName || 'Y', wiz.stagedBlocks.length);
    current.forEach((item) => {
      if (!item.excluded && item.studentNo.startsWith('OGR-')) {
        item.studentNo = `${tag}-${item.studentNo.slice(4)}`;
      }
    });
  }
}

/** Kept for backward compatibility; returns null once disambiguateGeneratedIds is applied. */
export function findGeneratedIdCollision(wiz: SetupWizardState, current: CandidateRosterItem[]): string | null {
  disambiguateGeneratedIds(wiz, current);
  return null;
}
