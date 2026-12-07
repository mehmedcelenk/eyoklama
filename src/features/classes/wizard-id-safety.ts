import type { CandidateRosterItem } from './wizard-model';
import type { SetupWizardState } from './wizard-manual-view';

/** Generated row identifiers cannot safely be reused for separate blocks. */
export function findGeneratedIdCollision(wiz: SetupWizardState, current: CandidateRosterItem[]): string | null {
  const seen = new Map<string, boolean>();
  const blocks = [
    ...wiz.stagedBlocks.map((block) => ({ items: block.items, generated: block.generatedIds === true })),
    { items: current.filter((item) => !item.excluded), generated: wiz.studentNoCol < 0 }
  ];
  for (const block of blocks) {
    for (const item of block.items) {
      const id = item.studentNo.trim();
      if (seen.has(id) && (block.generated || seen.get(id))) return id;
      seen.set(id, Boolean(seen.get(id) || block.generated));
    }
  }
  return null;
}
