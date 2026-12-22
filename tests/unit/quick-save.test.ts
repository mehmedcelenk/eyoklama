import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { handleTakeAndRosterAction } from '../../src/features/classes/attendance-actions';
import { getTakeAttendanceState, resetTakeAttendanceState } from '../../src/features/classes/take-attendance';
import { makeMockContext, sampleGroup } from './attendance-fixture';

beforeEach(() => {
  localStorage.clear();
  resetTakeAttendanceState();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetTakeAttendanceState();
});

test.each(['+', '-', 'i'])('şimşek %s sadece aktif öğrencileri kaydeder', async symbol => {
  const { context, state } = makeMockContext();
  const data = { symbol, yoklamaId: sampleGroup.yoklamaId };
  await handleTakeAndRosterAction('quick-save', data, document.createElement('button'), context);
  expect(state.classes.groups?.[0]?.sessionColumns).toEqual([{ '101': symbol, '102': symbol }]);
  expect(state.history.records[0]?.entries).toHaveLength(2);
});

test('ders notu zorunluysa not girilene kadar kaydetmez', async () => {
  const { context, state } = makeMockContext();
  const book = state.classes.notebooks![0]!;
  book.meta = { notebookName: 'Test', createdAt: '', version: 4, courseTags: [], sortMode: 'kaynak_sira', requireCourseNote: true };
  await handleTakeAndRosterAction('quick-save', { symbol: 'i', yoklamaId: sampleGroup.yoklamaId }, document.createElement('button'), context);
  expect(fetch).not.toHaveBeenCalled();
  expect(getTakeAttendanceState().isOpen).toBe(false);
  await handleTakeAndRosterAction('quick-save', {symbol:'i', yoklamaId:sampleGroup.yoklamaId, course:'Etüt'}, document.createElement('button'), context);
  expect(state.classes.groups?.[0]?.sessionHeaders?.[0]).toContain('Etüt');
  expect(getTakeAttendanceState().isOpen).toBe(false);
});

test('dakika izni diğer ayarları korur ve yeni yoklamada kendiliğinden sona erer', async () => {
  const { handleExcusedFlowAction, renderExcusedFlowHtml, resetExcusedFlow } = await import('../../src/features/history/excused-flow-view');
  const { openTakeAttendanceForGroup } = await import('../../src/features/classes/take-attendance');
  const { context, state } = makeMockContext();
  const book = state.classes.notebooks![0]!;
  book.meta = { notebookName: 'Test', createdAt: '', version: 4, courseTags: [], sortMode: 'kaynak_sira', parentPhones: { '101': 'örnek' } };
  resetExcusedFlow();
  const done = vi.fn();
  await handleExcusedFlowAction('excused-toggle-student', {studentNo:'101', fullName:'Ada', groupId:sampleGroup.yoklamaId}, context, done);
  await handleExcusedFlowAction('excused-confirm-students', {}, context, done);
  await handleExcusedFlowAction('leave-unit', {unit:'1'}, context, done);
  document.body.innerHTML = renderExcusedFlowHtml(context);
  await handleExcusedFlowAction('excused-minutes', {}, context, done);
  const meta = state.classes.notebooks![0]!.meta!;
  expect(meta.parentPhones).toEqual(book.meta.parentPhones);
  expect(renderExcusedFlowHtml(context)).toContain('Şu an izinli');
  const end = meta.excusedSchedules![0]!.endsAt!;
  openTakeAttendanceForGroup(sampleGroup, new Date(end - 60000), meta);
  expect(getTakeAttendanceState().marksByStudentNo['101']).toBe('i');
  openTakeAttendanceForGroup(sampleGroup, new Date(end), meta);
  expect(getTakeAttendanceState().marksByStudentNo['101']).toBe('-');
  document.body.replaceChildren();
});
