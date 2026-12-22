/**
 * Notebook Loader, Auto-Discovery & Shared Notebook Connection (`+ Yoklama Bağla`)
 * Thin Operator & Reporting Architecture — Phase 2C
 */

import {
  type ClassList,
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

function isSameSessionToken(context: FeatureContext, token: string): boolean {
  return Boolean(token) && context.getState().session.accessToken === token;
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
    if (!isSameSessionToken(context, token) || context.getState().classes.activeNotebookId !== fileId) return;

    const currentNotebooks = context.getState().classes.notebooks || [];
    const updatedNotebooks = currentNotebooks.map((nb) =>
      nb.fileId === fileId ? { ...nb, name: loaded.title, meta: loaded.meta || nb.meta } : nb
    );
    saveNotebooks(updatedNotebooks);

    syncNotebookGroupsIntoStore(loaded.groups, context, {
      notebooks: updatedNotebooks,
      activeNotebookId: fileId,
      isLoading: false,
      loadError: undefined
    });
  } catch (err) {
    if (!isSameSessionToken(context, token) || context.getState().classes.activeNotebookId !== fileId) return;
    context.setState({
      classes: {
        isLoading: false,
        loadError: err instanceof Error ? err.message : 'Yoklama defteri yüklenemedi.'
      }
    });
  }
  if (!isSameSessionToken(context, token) || context.getState().classes.activeNotebookId !== fileId) return;
  await context.refresh();
}

/**
 * Auto-discovers eYoklama notebooks via Drive `appProperties: { eyoklama: 'true' }` after login.
 * Drive is the sole source of truth; never merges with locally cached lists from previous accounts.
 */
export async function discoverAndLoadInitialNotebooks(context: FeatureContext): Promise<void> {
  const token = context.getState().session.accessToken;
  if (!token) return;

  context.setState({ classes: { isLoading: true, loadError: undefined } });
  await context.refresh();

  try {
    const discovered = await discoverNotebooks(token);
    if (!isSameSessionToken(context, token)) return;

    saveNotebooks(discovered);

    const savedActive = context.getState().classes.activeNotebookId;
    const targetId =
      discovered.find((n) => n.fileId === savedActive)?.fileId || discovered[0]?.fileId || '';

    context.setState({
      classes: {
        notebooks: discovered,
        activeNotebookId: targetId,
        groups: [],
        lists: [],
        isLoading: false,
        loadError: undefined
      },
      history: { records: [], sessionDetailsCache: {}, groupIndex: {} }
    });

    if (targetId) {
      await activateAndLoadNotebook(targetId, context);
      return;
    }
  } catch (err) {
    if (!isSameSessionToken(context, token)) return;
    context.setState({
      classes: {
        isLoading: false,
        loadError: err instanceof Error
          ? err.message
          : 'Yoklama defterleri Google Drive üzerinden yüklenemedi. Tekrar deneyin.'
      }
    });
  }
  if (!isSameSessionToken(context, token)) return;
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
    if (!picked || !isSameSessionToken(context, token)) return;

    const info = await getNotebookDriveInfo(token, picked.id);
    if (!isSameSessionToken(context, token)) return;
    await tagNotebookAppProperties(token, picked.id).catch(() => {});
    if (!isSameSessionToken(context, token)) return;

    const existing = context.getState().classes.notebooks || [];
    const nextList = [info, ...existing.filter((n) => n.fileId !== info.fileId)];
    saveNotebooks(nextList);

    context.setState({
      classes: {
        notebooks: nextList,
        activeNotebookId: info.fileId,
        loadError: undefined
      }
    });
    toast(`"${info.name}" bağlandı.`);
    await activateAndLoadNotebook(info.fileId, context);
  } catch (err) {
    if (!isSameSessionToken(context, token)) return;
    toast(err instanceof Error ? err.message : 'Yoklama defteri bağlanamadı.');
  }
}
