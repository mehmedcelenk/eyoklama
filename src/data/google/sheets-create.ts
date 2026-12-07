/**
 * Protected Matrix Google Sheet Creation Engine
 * Builds `Öğrenci Özeti` (COUNTIF), Protected Attendance Tabs (`DeveloperMetadata`), and Hidden `_eYoklamaMeta`
 * Thin Operator & Reporting Architecture — Phase 2B
 */

import type {
  ConnectedNotebook,
  NotebookGroup,
  NotebookMeta,
  NotebookStudent
} from '../models/types';
import { tagNotebookAppProperties } from './drive';
import {
  INITIAL_SHEET_COLUMN_COUNT,
  META_TAB_TITLE,
  SHEETS_API_BASE,
  SUMMARY_TAB_TITLE,
  YOKLAMA_METADATA_KEY,
  buildAttendanceColumnRules,
  buildGroupTabConfigRequests,
  buildSummaryCountIfFormula,
  buildSummarySheetRows,
  escapeSheetTabForFormula
} from './sheets-matrix';

export {
  INITIAL_SHEET_COLUMN_COUNT,
  META_TAB_TITLE,
  SUMMARY_TAB_TITLE,
  YOKLAMA_METADATA_KEY,
  buildAttendanceColumnRules,
  buildGroupTabConfigRequests,
  buildSummaryCountIfFormula,
  buildSummarySheetRows,
  escapeSheetTabForFormula
};

export interface CreateNotebookGroupInput {
  yoklamaId?: string;
  name: string;
  students: NotebookStudent[];
}

export interface CreateNotebookInput {
  notebookName: string;
  groups: CreateNotebookGroupInput[];
  meta: Omit<NotebookMeta, 'notebookName' | 'version' | 'createdAt'> & {
    version?: number;
    createdAt?: string;
  };
}

export interface CreatedNotebookResult {
  notebook: ConnectedNotebook;
  groups: NotebookGroup[];
  meta: NotebookMeta;
}

/**
 * Creates a brand-new Protected Matrix eYoklama Google Sheet (`eYoklama — [Ad]`),
 * populates `Öğrenci Özeti`, attendance group tabs, `_eYoklamaMeta`, and tags Drive `appProperties`.
 */
export async function createEYoklamaSpreadsheet(
  accessToken: string,
  input: CreateNotebookInput
): Promise<CreatedNotebookResult> {
  const cleanTitle = input.notebookName.trim().startsWith('eYoklama —')
    ? input.notebookName.trim()
    : `eYoklama — ${input.notebookName.trim()}`;

  const SUMMARY_SHEET_ID = 100;
  const META_SHEET_ID = 101;

  const normalizedGroups: NotebookGroup[] = input.groups.map((g, idx) => ({
    yoklamaId: g.yoklamaId || `yoklama_${idx + 1}_${Date.now()}`,
    sheetId: 200 + idx,
    name: g.name.trim(),
    students: g.students.map((s) => ({
      studentNo: s.studentNo.trim(),
      fullName: s.fullName.trim(),
      status: s.status || 'aktif'
    })),
    sessionHeaders: [],
    totalColumns: INITIAL_SHEET_COLUMN_COUNT
  }));

  const fullMeta: NotebookMeta = {
    notebookName: cleanTitle,
    version: input.meta.version ?? 4,
    sortMode: input.meta.sortMode,
    courseTags: input.meta.courseTags || [],
    sourceMapping: input.meta.sourceMapping,
    createdAt: input.meta.createdAt || new Date().toISOString()
  };

  const totalStudents = normalizedGroups.reduce((n, g) => n + g.students.length, 0);

  // 1. Create spreadsheet structure
  const createResp = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: { title: cleanTitle, locale: 'tr_TR' },
      sheets: [
        {
          properties: {
            sheetId: SUMMARY_SHEET_ID,
            title: SUMMARY_TAB_TITLE,
            gridProperties: {
              rowCount: Math.max(totalStudents + 20, 100),
              columnCount: 6,
              frozenRowCount: 1
            }
          }
        },
        ...normalizedGroups.map((g) => ({
          properties: {
            sheetId: g.sheetId,
            title: g.name,
            gridProperties: {
              rowCount: Math.max(g.students.length + 50, 200),
              columnCount: INITIAL_SHEET_COLUMN_COUNT,
              frozenRowCount: 1,
              frozenColumnCount: 2
            }
          }
        })),
        {
          properties: {
            sheetId: META_SHEET_ID,
            title: META_TAB_TITLE,
            hidden: true,
            gridProperties: { rowCount: 20, columnCount: 2 }
          }
        }
      ]
    })
  });

  if (!createResp.ok) {
    throw new Error('Yeni eYoklama Google E-Tablosu oluşturulamadı.');
  }

  const created = (await createResp.json()) as { spreadsheetId?: string };
  const spreadsheetId = created.spreadsheetId;
  if (!spreadsheetId) {
    throw new Error('Oluşturulan eYoklama dosyasının kimliği alınamadı.');
  }

  // 2. Apply protections, hidden columns, DeveloperMetadata, dropdowns, and conditional formatting
  const batchRequests: Record<string, unknown>[] = [
    {
      addProtectedRange: {
        protectedRange: {
          range: { sheetId: SUMMARY_SHEET_ID },
          description: 'Öğrenci Özeti (Otomatik Formüllü Salt-Okunur Sekme)',
          warningOnly: false
        }
      }
    },
    {
      addProtectedRange: {
        protectedRange: {
          range: { sheetId: META_SHEET_ID },
          description: 'eYoklama Sistem Konfigürasyonu',
          warningOnly: false
        }
      }
    }
  ];

  for (const grp of normalizedGroups) {
    batchRequests.push(...buildGroupTabConfigRequests(grp.sheetId, grp.yoklamaId, grp.students.length));
  }

  const batchUpdateResp = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ requests: batchRequests })
    }
  );

  if (!batchUpdateResp.ok) {
    throw new Error('eYoklama sekme korumaları ve doğrulama kuralları uygulanamadı.');
  }

  // 3. Populate values for `Öğrenci Özeti`, each group tab, and `_eYoklamaMeta`
  const valueData: Array<{ range: string; values: string[][] }> = [
    {
      range: `'${escapeSheetTabForFormula(SUMMARY_TAB_TITLE)}'!A1`,
      values: buildSummarySheetRows(normalizedGroups)
    },
    {
      range: `'${META_TAB_TITLE}'!A1`,
      values: [
        ['key', 'value'],
        ['meta_json', JSON.stringify(fullMeta)]
      ]
    }
  ];

  for (const grp of normalizedGroups) {
    valueData.push({
      range: `'${escapeSheetTabForFormula(grp.name)}'!A1`,
      values: [
        ['ÖğrenciNo', 'İsimler', 'Durum'],
        ...grp.students.map((s) => [s.studentNo, s.fullName, s.status])
      ]
    });
  }

  const valuesResp = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: valueData
      })
    }
  );

  if (!valuesResp.ok) {
    throw new Error('eYoklama başlangıç öğrenci verileri ve özet formülleri yazılamadı.');
  }

  // 4. Tag file with Drive appProperties: { eyoklama: 'true' }
  await tagNotebookAppProperties(accessToken, spreadsheetId);

  return {
    notebook: {
      fileId: spreadsheetId,
      name: cleanTitle,
      ownedByMe: true,
      canEdit: true,
      meta: fullMeta
    },
    groups: normalizedGroups,
    meta: fullMeta
  };
}
