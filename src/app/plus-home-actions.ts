import type { AttendanceRecord, ConnectedNotebook, FeatureContext } from '../data/models/types';
import type { AskActionCard } from '../features/ask/query-engine';
import {
  getTakeAttendanceState,
  openTakeAttendanceForGroup,
  resetTakeAttendanceState,
  submitTakeAttendance
} from '../features/classes/take-attendance';
import { managerSummary } from '../features/classes/quick-attendance';
import { saveLeave } from '../features/history/leave-records';
import { quickExport } from '../features/history/quick-export';
import { buildParentNotifyMessage, normalizeTrWaPhone } from '../features/history/parent-notify-format';
import { copyText } from '../features/history/copy';
import { managerNumber } from '../shared/plus';
import { toast } from '../shared/toast';

function getActiveNotebook(context: FeatureContext): ConnectedNotebook | undefined {
  const { notebooks, activeNotebookId } = context.getState().classes;
  return (notebooks || []).find((book) => book.fileId === activeNotebookId);
}

function selectRecordsById(recordIds: string[], allRecords: AttendanceRecord[]): AttendanceRecord[] {
  const allowedIds = new Set(recordIds);
  return allRecords.filter((record) => allowedIds.has(record.id));
}

async function saveAttendanceDraft(
  button: HTMLElement,
  card: Extract<AskActionCard, { type: 'attendance-draft' }>,
  activeBook: ConnectedNotebook | undefined,
  context: FeatureContext,
  rerender: () => void
): Promise<void> {
  if (card.status !== 'pending') return;
  if (!activeBook?.canEdit) {
    toast('Bu defterde yoklama kaydetme yetkin yok.', 'err');
    return;
  }

  const group = (context.getState().classes.groups || []).find((item) => item.yoklamaId === card.yoklamaId);
  if (!group) {
    toast('Sınıf bulunamadı.', 'err');
    return;
  }

  button.setAttribute('disabled', '');
  button.textContent = 'Kaydediliyor…';

  openTakeAttendanceForGroup(group, new Date(), activeBook.meta);
  const draft = getTakeAttendanceState();
  draft.isOpen = false;
  draft.courseName = card.courseName;
  draft.dateTimeLocal = card.dateTimeLocal;
  draft.marksByStudentNo = { ...card.marks };

  try {
    const saved = await submitTakeAttendance(context, false);
    if (saved) {
      card.status = 'saved';
      toast('Yoklama kaydedildi', 'ok');
    } else {
      button.removeAttribute('disabled');
      button.textContent = 'Kaydet';
    }
  } finally {
    resetTakeAttendanceState();
    rerender();
  }
}

async function saveExcusedDraft(
  button: HTMLElement,
  card: Extract<AskActionCard, { type: 'excused-draft' }>,
  activeBook: ConnectedNotebook | undefined,
  context: FeatureContext,
  rerender: () => void
): Promise<void> {
  if (card.status !== 'pending') return;
  if (!activeBook?.canEdit) {
    toast('Bu defterde izin kaydetme yetkin yok.', 'err');
    return;
  }

  button.setAttribute('disabled', '');
  button.textContent = 'Kaydediliyor…';

  try {
    await saveLeave(context, card.students, card.dates, card.minutes);
    card.status = 'saved';
    toast('İzin kaydedildi', 'ok');
  } catch {
    toast('İzin kaydedilemedi.', 'err');
  } finally {
    rerender();
  }
}

async function openWhatsAppNotify(
  button: HTMLElement,
  card: Extract<AskActionCard, { type: 'notify-trigger' }>,
  activeBook: ConnectedNotebook | undefined,
  context: FeatureContext
): Promise<void> {
  const matchedRecords = selectRecordsById(card.recordIds, context.getState().history.records);

  if (card.target === 'manager') {
    const summaryText = matchedRecords.map((record) => managerSummary(record)).join('\n\n');
    const phone = managerNumber(activeBook?.meta?.managerPhone || '');
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(summaryText)}`, '_blank', 'noopener,noreferrer');
    } else {
      await copyText(button, summaryText);
      toast('İdareci numarası kayıtlı değil — özet panoya kopyalandı.');
    }
    return;
  }

  const student = card.students[Number(button.dataset.studentIdx)];
  if (!student) return;

  const message = buildParentNotifyMessage({
    fullName: student.fullName,
    studentNo: student.studentNo,
    period: card.period,
    style: 'absent-details',
    records: matchedRecords
  });
  const savedPhone = activeBook?.meta?.parentPhones?.[student.studentNo] || '';
  const waPhone = normalizeTrWaPhone(savedPhone);
  if (waPhone) {
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  } else {
    await copyText(button, message);
    toast('Veli telefonu kayıtlı değil — mesaj panoya kopyalandı.');
  }
}

export async function handlePlusCardAction(
  action: string,
  button: HTMLElement,
  card: AskActionCard,
  context: FeatureContext,
  rerender: () => void,
  submitFollowUp: (text: string) => Promise<void>
): Promise<void> {
  if (action === 'plus-card-expand' && card.type === 'attendance-draft') {
    card.expanded = !card.expanded;
    rerender();
    return;
  }

  if (action === 'plus-card-pick-group' && card.type === 'group-choice') {
    const pickedGroup = button.dataset.group?.trim();
    if (!pickedGroup) return;
    card.status = 'picked';
    rerender();
    await submitFollowUp(pickedGroup);
    return;
  }

  if (
    action === 'plus-card-cancel' &&
    (card.type === 'attendance-draft' || card.type === 'excused-draft' || card.type === 'group-choice')
  ) {
    card.status = 'cancelled';
    rerender();
    return;
  }

  const activeBook = getActiveNotebook(context);

  if (action === 'plus-card-confirm' && card.type === 'attendance-draft') {
    await saveAttendanceDraft(button, card, activeBook, context, rerender);
    return;
  }
  if (action === 'plus-card-confirm' && card.type === 'excused-draft') {
    await saveExcusedDraft(button, card, activeBook, context, rerender);
    return;
  }
  if (action === 'plus-card-export' && card.type === 'export-trigger') {
    const matchedRecords = selectRecordsById(card.recordIds, context.getState().history.records);
    await quickExport(card.format, matchedRecords, card.groupId, button, context);
    return;
  }
  if (action === 'plus-card-wa' && card.type === 'notify-trigger') {
    await openWhatsAppNotify(button, card, activeBook, context);
  }
}
