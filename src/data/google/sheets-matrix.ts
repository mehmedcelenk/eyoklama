/**
 * Google Sheets Matrix Schema Builders & Pure Helpers
 * Cross-tab COUNTIF formula builders, data validation (`+`/`-`/`i`), conditional formatting,
 * column protections, and `DeveloperMetadata` request generators.
 * Thin Operator & Reporting Architecture — Phase 2B
 */

import type { NotebookGroup } from '../models/types';

export const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';
export const SUMMARY_TAB_TITLE = 'Öğrenci Özeti';
export const META_TAB_TITLE = '_eYoklamaMeta';
export const YOKLAMA_METADATA_KEY = 'yoklamaId';
export const INITIAL_SHEET_COLUMN_COUNT = 26;

/**
 * Escapes single quotes in a Google Sheets tab title (`'` -> `''`) for safe formula references.
 */
export function escapeSheetTabForFormula(tabName: string): string {
  return tabName.replace(/'/g, "''");
}

/**
 * Converts a 0-based column index to A1 notation column letters (0 -> 'A', 3 -> 'D', 25 -> 'Z', 26 -> 'AA').
 */
export function columnIndexToLetter(index: number): string {
  let n = index;
  let letters = '';
  while (n >= 0) {
    letters = String.fromCharCode((n % 26) + 65) + letters;
    n = Math.floor(n / 26) - 1;
  }
  return letters;
}

/**
 * Builds an open-ended cross-tab COUNTIF sum formula (`COUNTIF('2A'!D5:5; "+") + ...`)
 * for a given student row across all attendance tabs where the student appears.
 */
export function buildSummaryCountIfFormula(
  occurrences: Array<{ tabName: string; rowNumber: number }>,
  symbol: '+' | '-' | 'i'
): string {
  if (!occurrences.length) return '=0';
  const parts = occurrences.map(({ tabName, rowNumber }) => {
    const escaped = escapeSheetTabForFormula(tabName);
    return `COUNTIF('${escaped}'!D${rowNumber}:${rowNumber}; "${symbol}")`;
  });
  return `=${parts.join(' + ')}`;
}

/**
 * Builds strict `+ / - / i` dropdown validation and conditional formatting rules for an attendance tab.
 */
export function buildAttendanceColumnRules(
  sheetId: number,
  startColumnIndex: number,
  endColumnIndex: number,
  maxRowIndex = 1000
): Record<string, unknown>[] {
  const targetRange = {
    sheetId,
    startRowIndex: 1,
    endRowIndex: maxRowIndex,
    startColumnIndex,
    endColumnIndex
  };

  const makeColorRule = (
    symbol: '+' | '-' | 'i',
    bg: { red: number; green: number; blue: number },
    fg: { red: number; green: number; blue: number },
    index: number
  ): Record<string, unknown> => ({
    addConditionalFormatRule: {
      rule: {
        ranges: [targetRange],
        booleanRule: {
          condition: {
            type: 'TEXT_EQ',
            values: [{ userEnteredValue: symbol }]
          },
          format: {
            backgroundColor: bg,
            textFormat: { bold: true, foregroundColor: fg }
          }
        }
      },
      index
    }
  });

  return [
    {
      setDataValidation: {
        range: targetRange,
        rule: {
          condition: {
            type: 'ONE_OF_LIST',
            values: [
              { userEnteredValue: '+' },
              { userEnteredValue: '-' },
              { userEnteredValue: 'i' }
            ]
          },
          strict: true,
          showCustomUi: true
        }
      }
    },
    makeColorRule('+', { red: 0.85, green: 0.96, blue: 0.88 }, { red: 0.08, green: 0.45, blue: 0.18 }, 0),
    makeColorRule('-', { red: 0.99, green: 0.88, blue: 0.88 }, { red: 0.65, green: 0.11, blue: 0.11 }, 1),
    makeColorRule('i', { red: 1.0, green: 0.94, blue: 0.82 }, { red: 0.62, green: 0.36, blue: 0.04 }, 2),
    {
      repeatCell: {
        range: targetRange,
        cell: { userEnteredFormat: { numberFormat: { type: 'TEXT' } } },
        fields: 'userEnteredFormat.numberFormat'
      }
    }
  ];
}

/**
 * Builds `DeveloperMetadata`, hidden Col A (`ÖğrenciNo`) & Col C (`Durum`), protected identity range,
 * muted gray `pasif` row styling, and strict `+ / - / i` validation requests for a group tab.
 */
export function buildGroupTabConfigRequests(
  sheetId: number,
  yoklamaId: string,
  rowCount: number
): Record<string, unknown>[] {
  const maxRows = Math.max(rowCount + 200, 1000);
  return [
    {
      createDeveloperMetadata: {
        developerMetadata: {
          metadataKey: YOKLAMA_METADATA_KEY,
          metadataValue: yoklamaId,
          location: { sheetId },
          visibility: 'DOCUMENT'
        }
      }
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 0, endIndex: 1 },
        properties: { hiddenByUser: true },
        fields: 'hiddenByUser'
      }
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'COLUMNS', startIndex: 2, endIndex: 3 },
        properties: { hiddenByUser: true },
        fields: 'hiddenByUser'
      }
    },
    {
      addProtectedRange: {
        protectedRange: {
          range: { sheetId, startColumnIndex: 0, endColumnIndex: 3 },
          description: 'eYoklama Kimlik ve Durum Sütunları (Korumalı)',
          warningOnly: false
        }
      }
    },
    {
      addConditionalFormatRule: {
        rule: {
          ranges: [
            {
              sheetId,
              startRowIndex: 1,
              endRowIndex: maxRows,
              startColumnIndex: 0,
              endColumnIndex: INITIAL_SHEET_COLUMN_COUNT
            }
          ],
          booleanRule: {
            condition: {
              type: 'CUSTOM_FORMULA',
              values: [{ userEnteredValue: '=$C2="pasif"' }]
            },
            format: {
              textFormat: {
                foregroundColor: { red: 0.58, green: 0.62, blue: 0.68 },
                italic: true
              }
            }
          }
        },
        index: 0
      }
    },
    ...buildAttendanceColumnRules(sheetId, 3, INITIAL_SHEET_COLUMN_COUNT, maxRows)
  ];
}

/**
 * Builds summary rows (`ÖğrenciNo | İsim | Güncel Grup | Toplam Var (+) | Toplam Yok (-) | Toplam İzinli (i)`)
 * using native cross-tab `COUNTIF` formulas across all group tabs.
 */
export function buildSummarySheetRows(groups: NotebookGroup[]): string[][] {
  const header = [
    'ÖğrenciNo',
    'İsim',
    'Güncel Grup',
    'Toplam Var (+)',
    'Toplam Yok (-)',
    'Toplam İzinli (i)'
  ];

  const studentMap = new Map<
    string,
    {
      studentNo: string;
      fullName: string;
      currentGroup: string;
      occurrences: Array<{ tabName: string; rowNumber: number }>;
    }
  >();

  for (const grp of groups) {
    grp.students.forEach((stu, idx) => {
      const rowNumber = idx + 2;
      const existing = studentMap.get(stu.studentNo);
      if (!existing) {
        studentMap.set(stu.studentNo, {
          studentNo: stu.studentNo,
          fullName: stu.fullName,
          currentGroup: grp.name,
          occurrences: [{ tabName: grp.name, rowNumber }]
        });
      } else {
        existing.occurrences.push({ tabName: grp.name, rowNumber });
        if (stu.status === 'aktif') {
          existing.currentGroup = grp.name;
          existing.fullName = stu.fullName;
        }
      }
    });
  }

  const rows: string[][] = [header];
  for (const entry of studentMap.values()) {
    rows.push([
      entry.studentNo,
      entry.fullName,
      entry.currentGroup,
      buildSummaryCountIfFormula(entry.occurrences, '+'),
      buildSummaryCountIfFormula(entry.occurrences, '-'),
      buildSummaryCountIfFormula(entry.occurrences, 'i')
    ]);
  }
  return rows;
}
