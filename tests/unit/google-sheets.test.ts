import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  META_TAB_TITLE,
  SUMMARY_TAB_TITLE,
  YOKLAMA_METADATA_KEY,
  buildSummaryCountIfFormula,
  buildSummarySheetRows,
  createEYoklamaSpreadsheet,
  escapeSheetTabForFormula
} from '../../src/data/google/sheets-create';
import {
  AUTO_EXPAND_COLUMN_CHUNK,
  appendAttendanceSessionColumn,
  columnIndexToLetter,
  expandGroupColumnsIfNeeded,
  getSourceSheetTabs,
  loadEYoklamaNotebook,
  readSheetGridRange
} from '../../src/data/google/sheets-io';
import type { NotebookGroup } from '../../src/data/models/types';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Google Sheets Matrix Formula & Schema Helpers (sheets-matrix / sheets-create)', () => {
  it('escapes single quotes in tab names and generates open-ended cross-tab COUNTIF formulas', () => {
    expect(escapeSheetTabForFormula("9-A'nın Sınıfı")).toBe("9-A''nın Sınıfı");

    const formula = buildSummaryCountIfFormula(
      [
        { tabName: '2A', rowNumber: 5 },
        { tabName: "2B'Grubu", rowNumber: 3 }
      ],
      '+'
    );
    expect(formula).toBe(`=COUNTIF('2A'!D5:5; "+") + COUNTIF('2B''Grubu'!D3:3; "+")`);
  });

  it('merges transferred students (2A [pasif] -> 2B [aktif]) into a single Öğrenci Özeti row', () => {
    const groups: NotebookGroup[] = [
      {
        yoklamaId: 'y_2a',
        sheetId: 200,
        name: '2A',
        students: [
          { studentNo: '101', fullName: 'Ayşe Yılmaz', status: 'aktif' },
          { studentNo: '112', fullName: 'Ali Kaya', status: 'pasif' }
        ]
      },
      {
        yoklamaId: 'y_2b',
        sheetId: 201,
        name: '2B',
        students: [{ studentNo: '112', fullName: 'Ali Kaya', status: 'aktif' }]
      }
    ];

    const summaryRows = buildSummarySheetRows(groups);
    expect(summaryRows[0]).toEqual([
      'ÖğrenciNo',
      'İsim',
      'Güncel Grup',
      'Toplam Var (+)',
      'Toplam Yok (-)',
      'Toplam İzinli (i)'
    ]);
    expect(summaryRows).toHaveLength(3); // header + 2 unique students (101, 112)

    const aliRow = summaryRows.find((r) => r[0] === '112');
    expect(aliRow?.[2]).toBe('2B'); // Current active group
    expect(aliRow?.[3]).toBe(`=COUNTIF('2A'!D3:3; "+") + COUNTIF('2B'!D2:2; "+")`);
    expect(aliRow?.[4]).toBe(`=COUNTIF('2A'!D3:3; "-") + COUNTIF('2B'!D2:2; "-")`);
    expect(aliRow?.[5]).toBe(`=COUNTIF('2A'!D3:3; "i") + COUNTIF('2B'!D2:2; "i")`);
  });

  it('createEYoklamaSpreadsheet creates spreadsheet, applies protections/DeveloperMetadata, writes values, and tags Drive appProperties', async () => {
    const fetchMock = vi
      .fn()
      // 1. POST /v4/spreadsheets
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ spreadsheetId: 'new-sheet-id' })
      })
      // 2. POST /v4/spreadsheets/new-sheet-id:batchUpdate
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      })
      // 3. POST /v4/spreadsheets/new-sheet-id/values:batchUpdate
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      })
      // 4. PATCH /drive/v3/files/new-sheet-id
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({})
      });

    vi.stubGlobal('fetch', fetchMock);

    const created = await createEYoklamaSpreadsheet('tok-1', {
      notebookName: 'Atatürk Lisesi',
      groups: [
        {
          yoklamaId: 'yok_2a',
          name: '2A',
          students: [{ studentNo: '104', fullName: 'Zeynep Demir', status: 'aktif' }]
        }
      ],
      meta: {
        sortMode: 'alfabetik',
        courseTags: ['Matematik', 'Fizik']
      }
    });

    expect(created.notebook.fileId).toBe('new-sheet-id');
    expect(created.notebook.name).toBe('eYoklama — Atatürk Lisesi');
    expect(fetchMock).toHaveBeenCalledTimes(4);

    // Check spreadsheet creation payload
    const createPayload = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(createPayload.properties.title).toBe('eYoklama — Atatürk Lisesi');
    expect(createPayload.sheets.map((s: { properties: { title: string } }) => s.properties.title)).toEqual([
      SUMMARY_TAB_TITLE,
      '2A',
      META_TAB_TITLE
    ]);

    // Check batchUpdate contains DeveloperMetadata and strict dropdown validation
    const batchPayload = JSON.parse(fetchMock.mock.calls[1]?.[1]?.body as string);
    const hasDevMeta = batchPayload.requests.some(
      (r: { createDeveloperMetadata?: { developerMetadata?: { metadataKey?: string; metadataValue?: string } } }) =>
        r.createDeveloperMetadata?.developerMetadata?.metadataKey === YOKLAMA_METADATA_KEY &&
        r.createDeveloperMetadata?.developerMetadata?.metadataValue === 'yok_2a'
    );
    expect(hasDevMeta).toBe(true);
  });
});

describe('Google Sheets Matrix I/O & +50 Auto Column Expansion (sheets-io.ts)', () => {
  it('converts 0-based column indices to A1 column letters accurately', () => {
    expect(columnIndexToLetter(0)).toBe('A');
    expect(columnIndexToLetter(3)).toBe('D');
    expect(columnIndexToLetter(25)).toBe('Z');
    expect(columnIndexToLetter(26)).toBe('AA');
    expect(columnIndexToLetter(27)).toBe('AB');
  });

  it('getSourceSheetTabs and readSheetGridRange read source sheets cleanly', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          sheets: [
            { properties: { sheetId: 1, title: 'Öğrenciler', hidden: false, gridProperties: { rowCount: 500, columnCount: 10 } } },
            { properties: { sheetId: 2, title: 'GizliSekme', hidden: true } }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          values: [
            ['No', 'Ad Soyad', 'Sınıf'],
            ['101', 'Ada Lovelace', '9A']
          ]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    const tabs = await getSourceSheetTabs('tok', 'src-1');
    expect(tabs).toEqual([
      { sheetId: 1, title: 'Öğrenciler', rowCount: 500, columnCount: 10 },
      { sheetId: 2, title: 'GizliSekme', rowCount: 1000, columnCount: 26 }
    ]);

    const grid = await readSheetGridRange('tok', 'src-1', 'Öğrenciler', 'A1:C2');
    expect(grid).toEqual([
      ['No', 'Ad Soyad', 'Sınıf'],
      ['101', 'Ada Lovelace', '9A']
    ]);
  });

  it('loadEYoklamaNotebook parses _eYoklamaMeta, DeveloperMetadata yoklamaId, active/passive students, and sessionHeaders', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          spreadsheetId: 'ey-1',
          properties: { title: 'eYoklama — Test Okulu' },
          sheets: [
            { properties: { sheetId: 100, title: SUMMARY_TAB_TITLE } },
            {
              properties: { sheetId: 200, title: '10-A', gridProperties: { columnCount: 26 } },
              developerMetadata: [{ metadataKey: YOKLAMA_METADATA_KEY, metadataValue: 'yok_10a' }]
            },
            { properties: { sheetId: 101, title: META_TAB_TITLE, hidden: true } }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          valueRanges: [
            {
              values: [
                ['key', 'value'],
                [
                  'meta_json',
                  JSON.stringify({
                    notebookName: 'eYoklama — Test Okulu',
                    version: 4,
                    sortMode: 'ogrenci_no',
                    courseTags: ['Kimya'],
                    createdAt: '2026-11-22T00:00:00.000Z'
                  })
                ]
              ]
            },
            {
              values: [
                ['ÖğrenciNo', 'İsimler', 'Durum', '22.11.2026 · 09:00 · Kimya'],
                ['101', 'Can Öztürk', 'aktif', '+'],
                ['102', 'Ece Kaya', 'pasif', '']
              ]
            }
          ]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    const loaded = await loadEYoklamaNotebook('tok', 'ey-1');
    expect(loaded.meta?.sortMode).toBe('ogrenci_no');
    expect(loaded.groups).toHaveLength(1);
    expect(loaded.groups[0]?.yoklamaId).toBe('yok_10a');
    expect(loaded.groups[0]?.sessionHeaders).toEqual(['22.11.2026 · 09:00 · Kimya']);
    expect(loaded.groups[0]?.students).toEqual([
      { studentNo: '101', fullName: 'Can Öztürk', status: 'aktif' },
      { studentNo: '102', fullName: 'Ece Kaya', status: 'pasif' }
    ]);
  });

  it('expandGroupColumnsIfNeeded triggers +50 appendDimension and reapplies strict validation when hitting column limit', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    // Not hitting limit (target 10 < 26)
    const noExpand = await expandGroupColumnsIfNeeded('tok', 'ey-1', 200, 26, 10);
    expect(noExpand).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();

    // Hitting limit (target 26 >= 26)
    const expanded = await expandGroupColumnsIfNeeded('tok', 'ey-1', 200, 26, 26);
    expect(expanded).toBe(AUTO_EXPAND_COLUMN_CHUNK);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body.requests[0]).toEqual({
      appendDimension: {
        sheetId: 200,
        dimension: 'COLUMNS',
        length: 50
      }
    });
    expect(body.requests[1]?.setDataValidation?.range).toMatchObject({
      sheetId: 200,
      startColumnIndex: 26,
      endColumnIndex: 76
    });
  });

  it('appendAttendanceSessionColumn writes active student marks, leaves passive students empty, and auto-expands at column Z', async () => {
    const fetchMock = vi
      .fn()
      // 1. expandGroupColumnsIfNeeded (:batchUpdate)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
      // 2. PUT values
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) })
      // 3. POST teacher note (:batchUpdate)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    // 23 existing sessions => next column is index 3 + 23 = 26 ('AA'), which hits totalColumns=26!
    const group: NotebookGroup = {
      yoklamaId: 'yok_2a',
      sheetId: 200,
      name: '2A',
      totalColumns: 26,
      sessionHeaders: Array.from({ length: 23 }, (_, i) => `Ders ${i + 1}`),
      students: [
        { studentNo: '101', fullName: 'Aktif Var', status: 'aktif' },
        { studentNo: '102', fullName: 'Pasif Öğrenci', status: 'pasif' },
        { studentNo: '103', fullName: 'Aktif İzinli', status: 'aktif' },
        { studentNo: '104', fullName: 'Aktif Varsayılan Yok', status: 'aktif' }
      ]
    };

    const result = await appendAttendanceSessionColumn('tok', {
      spreadsheetId: 'ey-1',
      group,
      headerTitle: '22.11.2026 · 09:15 · Matematik',
      teacherNote: 'Mehmet Hoca',
      marksByStudentNo: {
        '101': '+',
        '102': '+', // Even if passed, pasif student must remain empty!
        '103': 'i'
      }
    });

    expect(result).toEqual({
      columnIndex: 26,
      columnLetter: 'AA',
      expandedColumnsBy: 50
    });

    const putCall = fetchMock.mock.calls[1];
    const putBody = JSON.parse(putCall?.[1]?.body as string);
    expect(putBody.values).toEqual([
      ['22.11.2026 · 09:15 · Matematik'],
      ['+'],
      [''], // pasif student left blank
      ['i'],
      ['-'] // default absent
    ]);
  });
});
