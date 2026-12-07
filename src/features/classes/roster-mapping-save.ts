import { saveNotebooks, writeNotebookMetadata, type FeatureContext } from '../../data/index';
import { toast } from '../../shared/toast';
import type { RosterUpdateViewState } from './roster-update-view';

export async function persistValidatedMapping(context: FeatureContext, update: RosterUpdateViewState): Promise<void> {
  if (update.isBusy || update.errorMsg || !update.mappingValidated || !update.mappingDraft) return;
  const state = context.getState();
  const notebooks = state.classes.notebooks || [];
  const active = notebooks.find((item) => item.fileId === state.classes.activeNotebookId);
  if (!active?.ownedByMe || !active.canEdit || !active.meta) {
    update.errorMsg = 'Bu tablo için kaynak eşleştirmesi kaydedilemiyor.';
    await context.refresh();
    return;
  }
  const updatedMeta = { ...active.meta, sourceMapping: update.mappingDraft };
  update.isBusy = true;
  await context.refresh();
  try {
    await writeNotebookMetadata(state.session.accessToken, active.fileId, updatedMeta);
    const next = notebooks.map((item) => item.fileId === active.fileId ? { ...item, meta: updatedMeta } : item);
    saveNotebooks(next);
    context.setState({ classes: { notebooks: next } });
    toast('Kaynak eşleştirmesi kaydedildi.');
  } catch (error) {
    update.errorMsg = error instanceof Error ? error.message : 'Kaynak eşleştirmesi kaydedilemedi.';
  } finally {
    update.isBusy = false;
  }
  await context.refresh();
}
