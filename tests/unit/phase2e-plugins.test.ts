import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createTemporarySheetCopyFromXlsx,
  deleteTemporaryDriveFile,
  withReadableSourceSheet
} from '../../src/data/google/drive';
import {
  buildLegacySymbolMapFromInputs,
  extractLegacySessionsFromGrid,
  importLegacySessionsIntoNotebook,
  normalizeLegacyAttendanceCell,
  normalizeLegacyDateHeader
} from '../../src/data/google/legacy-import';
import { XLSX_MIME } from '../../src/data/google/picker';
import type { NotebookGroup } from '../../src/data/models/types';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Legacy Attendance History Importer (legacy-import.ts)', () => {
  it('normalizes legacy date headers and custom attendance symbols (+, -, i)', () => {
    expect(normalizeLegacyDateHeader('15/10/2026')).toBe('15.10.2026 · 09:00');
    expect(normalizeLegacyDateHeader('2026-11-03 Matematik')).toBe('03.11.2026 · 09:00 · Matematik');
    expect(normalizeLegacyDateHeader('22.11.2026 · 14:30 · Fizik')).toBe('22.11.2026 · 14:30 · Fizik');

    const map = buildLegacySymbolMapFromInputs('+, var, p, 1', '-, yok, a, 0', 'i, izinli, r');
    expect(normalizeLegacyAttendanceCell('Var', map)).toBe('+');
    expect(normalizeLegacyAttendanceCell('P', map)).toBe('+');
    expect(normalizeLegacyAttendanceCell('Yok', map)).toBe('-');
    expect(normalizeLegacyAttendanceCell('0', map)).toBe('-');
    expect(normalizeLegacyAttendanceCell('İzinli', map)).toBe('i');
    expect(normalizeLegacyAttendanceCell('R', map)).toBe('i');
    expect(normalizeLegacyAttendanceCell('', map)).toBeNull();
  });

  it('extracts legacy sessions per group and imports them into notebook groups', async () => {
    const grid = [
      ['No', 'Ad Soyad', 'Sınıf', '10/10/2026', '17/10/2026 Fizik'],
      ['101', 'Ayşe Yılmaz', '2A', 'Var', 'Yok'],
      ['102', 'Ali Kaya', '2A', 'İzinli', 'Var'],
      ['201', 'Bora Demir', '2B', '1', '0']
    ];

    const sessionsByGroup = extractLegacySessionsFromGrid({
      grid,
      headerRowIndex: 0,
      dataStartRowIndex: 1,
      dataEndRowIndex: 3,
      studentNoCol: 0,
      groupCol: 2,
      historyColIndices: [3, 4]
    });

    const sessions2A = sessionsByGroup.get('2A')!;
    expect(sessions2A).toHaveLength(2);
    expect(sessions2A[0]?.normalizedHeader).toBe('10.10.2026 · 09:00');
    expect(sessions2A[0]?.marksByStudentNo).toEqual({ '101': '+', '102': 'i' });
    expect(sessions2A[1]?.normalizedHeader).toBe('17.10.2026 · 09:00 · Fizik');
    expect(sessions2A[1]?.marksByStudentNo).toEqual({ '101': '-', '102': '+' });

    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    const groups: NotebookGroup[] = [
      {
        yoklamaId: 'y_2a',
        sheetId: 200,
        name: '2A',
        totalColumns: 26,
        sessionHeaders: [],
        sessionColumns: [],
        students: [
          { studentNo: '101', fullName: 'Ayşe Yılmaz', status: 'aktif' },
          { studentNo: '102', fullName: 'Ali Kaya', status: 'aktif' }
        ]
      }
    ];

    const summary = await importLegacySessionsIntoNotebook('tok', 'ey-sheet-1', groups, sessionsByGroup);
    expect(summary.sessionsImported).toBe(2);
    expect(groups[0]?.sessionHeaders).toEqual([
      '10.10.2026 · 09:00',
      '17.10.2026 · 09:00 · Fizik'
    ]);
    expect(groups[0]?.sessionColumns).toHaveLength(2);
  });
});

describe('.xlsx Automatic Temporary Google Sheet Conversion & Cleanup (drive.ts)', () => {
  it('createTemporarySheetCopyFromXlsx copies .xlsx as Google Sheet and deleteTemporaryDriveFile deletes it', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'temp-sheet-99' })
      })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const tempId = await createTemporarySheetCopyFromXlsx('tok', 'orig-xlsx-1', 'Liste.xlsx');
    expect(tempId).toBe('temp-sheet-99');

    const copyBody = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(copyBody.mimeType).toBe('application/vnd.google-apps.spreadsheet');

    await deleteTemporaryDriveFile('tok', tempId);
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://www.googleapis.com/drive/v3/files/temp-sheet-99',
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('withReadableSourceSheet converts .xlsx via files.copy, passes tempSheetId to reader, and always deletes temp copy', async () => {
    const fetchMock = vi
      .fn()
      // 1. POST /files/orig-xlsx-1/copy
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'temp-converted-id' })
      })
      // 2. DELETE /files/temp-converted-id
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const seenSheetIds: string[] = [];
    const result = await withReadableSourceSheet(
      'tok',
      'orig-xlsx-1',
      XLSX_MIME,
      async (readableId) => {
        seenSheetIds.push(readableId);
        return 'read-ok';
      }
    );

    expect(result).toBe('read-ok');
    expect(seenSheetIds).toEqual(['temp-converted-id']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      'https://www.googleapis.com/drive/v3/files/temp-converted-id'
    );
  });
});

it('imports legacy marks only from selected rows, even if an unselected row repeats a number', () => {
  const grid = [
    ['No', 'Ad', '10/10/2026'],
    ['101', 'Ayşe', '+'],
    ['101', 'Seçilmemiş', '-'],
    ['102', 'Ali', 'i']
  ];
  const sessions = extractLegacySessionsFromGrid({
    grid, headerRowIndex: 0, dataStartRowIndex: 1, dataEndRowIndex: 3,
    studentNoCol: 0, fixedGroupName: '9-A', historyColIndices: [2],
    selectedRows: new Set([1, 3]), selectionEndRowIndex: 3
  });
  expect(sessions.get('9-A')?.[0]?.marksByStudentNo).toEqual({ '101': '+', '102': 'i' });
});

it('keeps missing legacy attendance marks blank rather than recording an absence', async () => {
  const grid = [['No', '10/10/2026'], ['101', '+'], ['102', '']];
  const sessions = extractLegacySessionsFromGrid({ grid, headerRowIndex: 0, dataStartRowIndex: 1, dataEndRowIndex: 2, studentNoCol: 0, fixedGroupName: '9-A', historyColIndices: [1] });
  const groups: NotebookGroup[] = [{ yoklamaId: 'y', sheetId: 1, name: '9-A', students: [
    { studentNo: '101', fullName: 'Ayşe', status: 'aktif' },
    { studentNo: '102', fullName: 'Ali', status: 'aktif' }
  ] }];
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
  vi.stubGlobal('fetch', fetchMock);
  await importLegacySessionsIntoNotebook('tok', 'sheet', groups, sessions);
  const write = fetchMock.mock.calls.find((call) => call[1]?.method === 'PUT');
  expect(JSON.parse(write?.[1]?.body as string).values.slice(1)).toEqual([['+'], ['']]);
});

it('retains explicitly enabled bottom rows while filtering unselected rows inside the original range', () => {
  const grid = [['No', '10/10/2026'], ['101', '+'], ['999', '-'], ['102', 'i'], ['103', '+']];
  const sessions = extractLegacySessionsFromGrid({
    grid, headerRowIndex: 0, dataStartRowIndex: 1, dataEndRowIndex: 4, studentNoCol: 0,
    fixedGroupName: '9-A', historyColIndices: [1], selectedRows: new Set([1, 3]), selectionEndRowIndex: 3
  });
  expect(sessions.get('9-A')?.[0]?.marksByStudentNo).toEqual({ '101': '+', '102': 'i', '103': '+' });
});
