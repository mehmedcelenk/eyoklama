import { afterEach, expect, test, vi } from 'vitest';
import { cancelLastAttendance, findLastAttendance } from '../../src/data/google/last-attendance';
import { appendAttendanceSessionColumn } from '../../src/data/google/sheets-append';
import { loadEYoklamaNotebook } from '../../src/data/google/sheets-io';
import { buildHistoryFromNotebookGroups } from '../../src/features/classes/matrix-history-bridge';
import { sampleGroup } from './attendance-fixture';

const email = 'hoca@example.org';
const title = '16.12.2026 · 09:15 · Etüt';
const marker = {
  metadataId: 34, metadataKey: 'eyoklama.last', metadataValue: email,
  location: { dimensionRange: { sheetId: 200, dimension: 'COLUMNS', startIndex: 4, endIndex: 5 } }
};
const matches = { matchedDeveloperMetadata: [{ developerMetadata: marker }] };
const column = { valueRanges: [{ valueRange: {values: [[title, '+', '-', 'i']]}}] };
function reply(data: unknown) {
  return { ok: true, json: async () => data };
}
afterEach(() => vi.unstubAllGlobals());

test('normal kayıt öğretmen adına değil e-postasına göre son sütunu aynı işlemde işaretler', async () => {
  const send = vi.fn().mockResolvedValue(reply({}));
  vi.stubGlobal('fetch', send);
  await appendAttendanceSessionColumn('token', {
    spreadsheetId: 'file', group: sampleGroup, headerTitle: title, teacherNote: 'Ada',
    teacherEmail: ' Hoca@example.org ', marksByStudentNo: {'101': '+'}
  });
  expect(send).toHaveBeenCalledTimes(1);
  const { requests } = JSON.parse(send.mock.calls[0]![1].body);
  expect(requests[0].updateCells.rows[0].values[0].note).toContain('Ada');
  expect(requests[3].createDeveloperMetadata.developerMetadata).toMatchObject({
    metadataValue: email, location: { dimensionRange: { sheetId: 200, startIndex: 3, endIndex: 4 } }
  });
});

test('başka hesap, işaretsiz eski kayıt veya belirsiz eşleşme iptal edilemez', async () => {
  const send = vi.fn().mockResolvedValueOnce(reply(matches)).mockResolvedValueOnce(reply({}))
    .mockResolvedValueOnce(reply({matchedDeveloperMetadata: [...matches.matchedDeveloperMetadata, ...matches.matchedDeveloperMetadata]}));
  vi.stubGlobal('fetch', send);
  expect(await findLastAttendance('t', 'file', 'other@example.org')).toBeNull();
  expect(await findLastAttendance('t', 'file', email)).toBeNull();
  expect(await findLastAttendance('t', 'file', email)).toBeNull();
  expect(send).toHaveBeenCalledTimes(3);
});

test('onay beklerken başka kayıt gelirse önceki işlem uygulanmaz', async () => {
  const send = vi.fn().mockResolvedValueOnce(reply(matches)).mockResolvedValueOnce(reply(column))
    .mockResolvedValueOnce(reply({matchedDeveloperMetadata: [{developerMetadata: {...marker, metadataId: 50}}]}))
    .mockResolvedValueOnce(reply(column));
  vi.stubGlobal('fetch', send);
  const target = await findLastAttendance('t', 'file', email);
  await expect(cancelLastAttendance('t', target!)).rejects.toThrow('değişti');
  expect(send).toHaveBeenCalledTimes(4);
});

test('yalnızca hesap ve sütun kimliği eşleşen tek yoklama iptal edilir', async () => {
  const send = vi.fn().mockResolvedValueOnce(reply(matches)).mockResolvedValueOnce(reply(column))
    .mockResolvedValueOnce(reply(matches)).mockResolvedValueOnce(reply(column))
    .mockResolvedValueOnce(reply({totalUpdatedColumns: 1}))
    .mockResolvedValueOnce(reply(matches)).mockResolvedValueOnce(reply({valueRanges: [{valueRange:{values:[['İPTAL · ' + title]]}}]}));
  vi.stubGlobal('fetch', send);
  const target = await findLastAttendance('t', 'file', email);
  await cancelLastAttendance('t', target!);
  const body = JSON.parse(send.mock.calls[4]![1].body);
  expect(body.data).toHaveLength(1);
  expect(body.data[0].dataFilter.developerMetadataLookup).toMatchObject({metadataId:34, metadataValue:email});
  expect(body.data[0].values).toEqual([['İPTAL · ' + title, '', '', '']]);
  expect(await findLastAttendance('t','file',email)).toBeNull();
});

test('iptal edilen sütun tarihçede görünmez ve sonraki sütunun numarası korunur', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(reply({sheets:[{properties:{sheetId:200,title:'8-A'}}]}))
    .mockResolvedValueOnce(reply({valueRanges:[{values:[['No','Ad','Durum','İPTAL · '+title,title],['1','Ada','aktif','','+']]}]})));
  const loaded = await loadEYoklamaNotebook('t','file');
  const { records } = buildHistoryFromNotebookGroups(loaded.groups, 'Ada');
  expect(records).toHaveLength(1);
  expect(records[0]?.id).toContain('_col_1');
});
