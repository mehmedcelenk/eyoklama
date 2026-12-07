/**
 * Notebook Loader, Auto-Discovery & Shared Notebook Connection (`+ Yoklama Bağla`)
 * Thin Operator & Reporting Architecture — Phase 2C
 */

import {
  type ClassList,
  type ConnectedNotebook,
  type FeatureContext,
  type NotebookGroup,
  discoverNotebooks,
  getNotebookDriveInfo,
  loadEYoklamaNotebook,
  openGooglePicker,
  saveActiveNotebookId,
  saveNotebooks,
  tagNotebookAppProperties
} from '../../data/index';
import { toast } from '../../shared/toast';
import { buildHistoryFromNotebookGroups } from './matrix-history-bridge';

export function syncNotebookGroupsIntoStore(
  groups: NotebookGroup[],
  context: FeatureContext,
  extraClassesPatch?: Partial<ReturnType<FeatureContext['getState']>['classes']>
): void {
  const teacherName = context.getState().session.displayName || 'Öğretmen';
  const { lists, records, sessionDetailsCache } = buildHistoryFromNotebookGroups(
    groups,
    teacherName
  );
  context.setState({
    classes: {
      groups,
      lists,
      ...extraClassesPatch
    },
    history: {
      records,
      sessionDetailsCache,
      groupIndex: {}
    }
  });
}

export function mapGroupsToLegacyClassLists(groups: NotebookGroup[]): ClassList[] {
  return groups.map((g) => ({
    id: g.yoklamaId,
    name: g.name,
    students: g.students
      .filter((s) => s.status === 'aktif')
      .map((s) => ({
        id: s.studentNo,
        firstName: s.fullName,
        lastName: '',
        listId: g.yoklamaId,
        listName: g.name
      }))
  }));
}

/**
 * Loads a connected notebook's groups and metadata from Google Sheets into the central store.
 */
export async function activateAndLoadNotebook(
  fileId: string,
  context: FeatureContext
): Promise<void> {
  const token = context.getState().session.accessToken;
  if (!token || !fileId) return;

  context.setState({ classes: { activeNotebookId: fileId, isLoading: true, loadError: undefined } });
  saveActiveNotebookId(fileId);
  await context.refresh();

  try {
    const loaded = await loadEYoklamaNotebook(token, fileId);
    const currentNotebooks = context.getState().classes.notebooks || [];
    const updatedNotebooks = currentNotebooks.map((nb) =>
      nb.fileId === fileId ? { ...nb, name: loaded.title, meta: loaded.meta || nb.meta } : nb
    );
    saveNotebooks(updatedNotebooks);

    syncNotebookGroupsIntoStore(loaded.groups, context, {
      notebooks: updatedNotebooks,
      activeNotebookId: fileId,
      isLoading: false
    });
  } catch (err) {
    context.setState({
      classes: {
        isLoading: false,
        loadError: err instanceof Error ? err.message : 'Yoklama defteri yüklenemedi.'
      }
    });
  }
  await context.refresh();
}

/**
 * Auto-discovers eYoklama notebooks via Drive `appProperties: { eyoklama: 'true' }` after login.
 */
export async function discoverAndLoadInitialNotebooks(context: FeatureContext): Promise<void> {
  const token = context.getState().session.accessToken;
  if (!token) return;

  context.setState({ classes: { isLoading: true, loadError: undefined } });
  await context.refresh();

  try {
    const discovered = await discoverNotebooks(token);
    const saved = context.getState().classes.notebooks || [];
    const mergedMap = new Map<string, ConnectedNotebook>();
    for (const nb of [...discovered, ...saved]) {
      if (!mergedMap.has(nb.fileId)) mergedMap.set(nb.fileId, nb);
    }
    const merged = Array.from(mergedMap.values());
    saveNotebooks(merged);

    const savedActive = context.getState().classes.activeNotebookId;
    const targetId =
      merged.find((n) => n.fileId === savedActive)?.fileId || merged[0]?.fileId || '';

    context.setState({
      classes: {
        notebooks: merged,
        activeNotebookId: targetId,
        isLoading: false
      }
    });

    if (targetId) {
      await activateAndLoadNotebook(targetId, context);
      return;
    }
  } catch {
    context.setState({ classes: { isLoading: false } });
  }
  await context.refresh();
}

/**
 * Handles `+ Yoklama Bağla`: opens filtered Google Picker in "Shared with me" (`eYoklama` query).
 */
export async function handleConnectSharedNotebook(context: FeatureContext): Promise<void> {
  const token = context.getState().session.accessToken;
  if (!token) return;

  try {
    const picked = await openGooglePicker(token, 'connect-notebook');
    if (!picked) return;

    const info = await getNotebookDriveInfo(token, picked.id);
    await tagNotebookAppProperties(token, picked.id).catch(() => {});

    const existing = context.getState().classes.notebooks || [];
    const nextList = [info, ...existing.filter((n) => n.fileId !== info.fileId)];
    saveNotebooks(nextList);

    context.setState({
      classes: {
        notebooks: nextList,
        activeNotebookId: info.fileId
      }
    });
    toast(`"${info.name}" bağlandı.`);
    await activateAndLoadNotebook(info.fileId, context);
  } catch (err) {
    toast(err instanceof Error ? err.message : 'Yoklama defteri bağlanamadı.');
  }
}
