import { saveNotebooks } from '../../data/storage/local-storage';
import { writeNotebookMetadata } from '../../data/google/sheets-meta';
import { coversTime, minuteLeave, toLocalDateStr, upsertExcusedSchedule } from '../../data/models/excused';
import type { FeatureContext, NotebookMeta } from '../../data/models/types';
import { escapeHtml } from '../../shared/sanitization';

export async function saveLeave(context: FeatureContext, chosen: {studentNo:string; fullName:string; groupId:string}[], dates: string[], minutes: number) {
  const appState = context.getState();
  const notebooks = appState.classes.notebooks || [];
  const activeId = appState.classes.activeNotebookId || notebooks[0]?.fileId;
  const activeNb = notebooks.find(n => n.fileId === activeId);
  if (!activeNb) throw new Error('Defter bulunamadı.');
  const duration = minutes ? minuteLeave(minutes) : {};
  let schedules = activeNb.meta?.excusedSchedules;
  for (const stu of chosen) {
    schedules = upsertExcusedSchedule(schedules, {
      studentNo: stu.studentNo,
      fullName: stu.fullName,
      groupId: stu.groupId,
      ...duration,
      dates
    });
  }
  const updatedMeta: NotebookMeta = {
    ...activeNb.meta,
    notebookName: activeNb.meta?.notebookName || activeNb.name,
    version: activeNb.meta?.version ?? 4,
    sortMode: activeNb.meta?.sortMode || 'kaynak_sira',
    courseTags: activeNb.meta?.courseTags || [],
    requireCourseNote: activeNb.meta?.requireCourseNote,
    sourceMapping: activeNb.meta?.sourceMapping,
    createdAt: activeNb.meta?.createdAt || new Date().toISOString(),
    excusedSchedules: schedules
  };
  await writeNotebookMetadata(appState.session.accessToken, activeNb.fileId, updatedMeta);
  if (context.getState().classes.notebooks !== appState.classes.notebooks) return;
  const nextNotebooks = notebooks.map((n) => (n.fileId === activeNb.fileId ? { ...n, meta: updatedMeta } : n));
  saveNotebooks(nextNotebooks);
  context.setState({ classes: { notebooks: nextNotebooks } });
}

export function leaveList(context: FeatureContext) {
  const { notebooks = [], activeNotebookId, groups = [] } = context.getState().classes;
  const book = notebooks.find(n => n.fileId === (activeNotebookId || notebooks[0]?.fileId));
  const now = new Date();
  const rows = (book?.meta?.excusedSchedules || []).filter(item => coversTime(item, now.getTime(), toLocalDateStr(now)));
  if (!rows.length) return '';
  const lines = rows.map(item => {
    const group = groups.find(g => g.yoklamaId === item.groupId);
    const end = item.endsAt ? new Date(item.endsAt).toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'}) : 'Tüm gün';
    return `<li>${escapeHtml(item.fullName)} · ${escapeHtml(group?.name || '')} · ${end}</li>`;
  });
  return `<details><summary>Şu an izinli (${rows.length})</summary><ul>${lines.join('')}</ul></details>`;
}
