import { saveNotebooks, type FeatureContext, type NotebookMeta, type ConnectedNotebook } from '../../data/index';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { toast } from '../../shared/toast';

export async function changeVisibility(action: string, ds: DOMStringMap, context: FeatureContext, activeNb?: ConnectedNotebook) {
  const { session, classes } = context.getState();
  const token = session.accessToken;
  const notebooks = classes.notebooks || [];
  if ((action === 'settings-toggle-hide-group' || action === 'settings-delete-group-in-app') && ds.yoklamaId && activeNb?.ownedByMe) {
    const hidden = new Set(activeNb.meta?.hiddenGroupIds || []);
    const deleted = new Set(activeNb.meta?.deletedGroupIds || []);
    if (action === 'settings-delete-group-in-app') { deleted.add(ds.yoklamaId); hidden.delete(ds.yoklamaId); }
    else if (ds.hide === 'true') hidden.add(ds.yoklamaId);
    else hidden.delete(ds.yoklamaId);
    const updatedMeta: NotebookMeta = {
      ...activeNb.meta,
      notebookName: activeNb.meta?.notebookName || activeNb.name, version: activeNb.meta?.version ?? 4,
      sortMode: activeNb.meta?.sortMode || 'kaynak_sira', courseTags: activeNb.meta?.courseTags || [],
      requireCourseNote: activeNb.meta?.requireCourseNote, sourceMapping: activeNb.meta?.sourceMapping,
      excusedSchedules: activeNb.meta?.excusedSchedules, hiddenGroupIds: [...hidden], deletedGroupIds: [...deleted],
      createdAt: activeNb.meta?.createdAt || new Date().toISOString()
    };
    try {
      await writeNotebookMetadata(token, activeNb.fileId, updatedMeta);
      const nextNotebooks = notebooks.map((n) => (n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n));
      saveNotebooks(nextNotebooks);
      context.setState({ classes: { notebooks: nextNotebooks } });
      toast(action === 'settings-delete-group-in-app' ? 'Yoklama uygulamadan silindi (Sheet korundu).' : ds.hide === 'true' ? 'Yoklama gizlendi.' : 'Yoklama geri alındı.');
      await context.refresh();
    } catch (err) { toast(err instanceof Error ? err.message : 'İşlem kaydedilemedi.', 'err'); }
    return true;
  }

  return false;
}
