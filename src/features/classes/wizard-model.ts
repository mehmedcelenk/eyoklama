/**
 * Setup Wizard Pure Mapping, Validation, Sorting, Auto-Detection, and Manual Paste Parser
 * Thin Operator & Reporting Architecture
 */

import type { DriveShareRole, NotebookStudent, StudentSortMode } from '../../data/models/types';
import { type CellCoord, extractRangeDataRows, normalizeCellRange } from './range-picker';

export interface CandidateRosterItem {
  rowKey: string;
  sheetRowNumber: number;
  studentNo: string;
  fullName: string;
  label?: string;
  groupName: string;
  excluded: boolean;
}

export interface RosterValidationReport {
  isValid: boolean;
  activeItems: CandidateRosterItem[];
  emptyStudentNoRowKeys: Set<string>;
  duplicateStudentNos: Set<string>;
  duplicateRowKeys: Set<string>;
  errorMessage?: string;
}

export interface ShareTargetItem {
  email: string;
  role: DriveShareRole;
}

export interface ManualGroupDraft {
  id: string;
  name: string;
  students: Array<{ id: string; studentNo: string; fullName: string }>;
}

/**
 * Builds candidate roster rows from the visual range selection and column mapping.
 * When `studentNoCol < 0`, skips empty-name rows and auto-generates stable unique IDs (`OGR-<row>`).
 */
export function buildMappedCandidateRoster(params: {
  grid: string[][];
  startCell: CellCoord;
  endCell: CellCoord;
  hasHeaderRow: boolean;
  includeBottomRows: boolean;
  studentNoCol: number;
  firstNameCol: number;
  lastNameCol?: number;
  labelCol?: number;
  groupCol?: number;
  fixedGroupName?: string;
  excludedRowKeys: Set<string>;
  selectedRows?: Set<number>;
}): CandidateRosterItem[] {
  const bounds = normalizeCellRange(params.startCell, params.endCell);
  const rawRows = extractRangeDataRows(
    params.grid,
    bounds,
    params.hasHeaderRow,
    params.includeBottomRows,
    params.selectedRows
  );

  const fallbackGroup = (params.fixedGroupName || '').trim() || 'Genel Grup';
  const hasStudentNoCol = params.studentNoCol >= 0;
  const items: CandidateRosterItem[] = [];

  for (const { sheetRowNumber, cells } of rawRows) {
    const first = (cells[params.firstNameCol] || '').trim();
    const last =
      params.lastNameCol !== undefined && params.lastNameCol >= 0
        ? (cells[params.lastNameCol] || '').trim()
        : '';
    const fullName = last ? `${first} ${last}`.trim() : first;

    if (!hasStudentNoCol && !fullName) {
      continue;
    }

    const rowKey = `row_${sheetRowNumber}`;
    const studentNo = hasStudentNoCol
      ? (cells[params.studentNoCol] || '').trim()
      : `OGR-${sheetRowNumber}`;
    const label =
      params.labelCol !== undefined && params.labelCol >= 0
        ? (cells[params.labelCol] || '').trim()
        : '';
    const groupFromCol =
      params.groupCol !== undefined && params.groupCol >= 0
        ? (cells[params.groupCol] || '').trim()
        : '';
    const groupName = groupFromCol || fallbackGroup;

    items.push({
      rowKey,
      sheetRowNumber,
      studentNo,
      fullName,
      label: label || undefined,
      groupName,
      excluded: params.excludedRowKeys.has(rowKey)
    });
  }

  return items;
}

/**
 * Validates non-excluded candidate rows for mandatory unique `ÖğrenciNo`.
 */
export function validateCandidateRoster(items: CandidateRosterItem[]): RosterValidationReport {
  const activeItems = items.filter((item) => !item.excluded);
  const emptyStudentNoRowKeys = new Set<string>();
  const duplicateStudentNos = new Set<string>();
  const duplicateRowKeys = new Set<string>();
  const firstSeenByNo = new Map<string, string>();

  for (const item of activeItems) {
    if (!item.studentNo) {
      emptyStudentNoRowKeys.add(item.rowKey);
      continue;
    }
    const existingRowKey = firstSeenByNo.get(item.studentNo);
    if (existingRowKey) {
      duplicateStudentNos.add(item.studentNo);
      duplicateRowKeys.add(existingRowKey);
      duplicateRowKeys.add(item.rowKey);
    } else {
      firstSeenByNo.set(item.studentNo, item.rowKey);
    }
  }

  let errorMessage: string | undefined;
  if (activeItems.length === 0) {
    errorMessage = 'Aktarılacak en az 1 öğrenci satırı bulunmalıdır.';
  } else if (emptyStudentNoRowKeys.size > 0) {
    errorMessage = `${emptyStudentNoRowKeys.size} satırda Öğrenci No boş. Eksik satırları ✕ ile çıkarabilir veya Öğrenci No sütununu "Yok" seçebilirsiniz.`;
  } else if (duplicateStudentNos.size > 0) {
    const nums = Array.from(duplicateStudentNos).slice(0, 5).join(', ');
    errorMessage = `Tekrarlanan Öğrenci No tespit edildi (${nums}). Her öğrencinin numarası benzersiz olmalıdır.`;
  }

  return {
    isValid: !errorMessage,
    activeItems,
    emptyStudentNoRowKeys,
    duplicateStudentNos,
    duplicateRowKeys,
    errorMessage
  };
}

/**
 * Sorts students according to chosen `StudentSortMode` (`alfabetik`, `ogrenci_no`, `kaynak_sira`).
 */
export function sortNotebookStudents(
  students: NotebookStudent[],
  sortMode: StudentSortMode
): NotebookStudent[] {
  const copy = [...students];
  if (sortMode === 'kaynak_sira') return copy;
  if (sortMode === 'alfabetik') {
    return copy.sort((a, b) => a.fullName.localeCompare(b.fullName, 'tr-TR'));
  }
  return copy.sort((a, b) => a.studentNo.localeCompare(b.studentNo, 'tr-TR', { numeric: true }));
}

/**
 * Groups validated candidate items into distinct attendance tabs (`1 Tab per Group`),
 * appending `[label]` to the student's display name if an optional label column was selected.
 */
export function groupValidatedCandidates(
  activeItems: CandidateRosterItem[],
  sortMode: StudentSortMode
): Array<{ name: string; students: NotebookStudent[] }> {
  const byGroup = new Map<string, NotebookStudent[]>();
  for (const item of activeItems) {
    const groupName = item.groupName.trim() || 'Genel Grup';
    const baseName = item.fullName.trim() || `Öğrenci ${item.studentNo}`;
    const formattedName = item.label ? `${baseName} [${item.label}]` : baseName;
    const list = byGroup.get(groupName) || [];
    list.push({
      studentNo: item.studentNo.trim(),
      fullName: formattedName,
      status: 'aktif'
    });
    byGroup.set(groupName, list);
  }

  return Array.from(byGroup.entries()).map(([name, students]) => ({
    name,
    students: sortNotebookStudents(students, sortMode)
  }));
}

/**
 * Parses pasted lines for Path B (Manual / Paste Entry) with auto-sequential fallback IDs.
 */
export function parsePastedStudentLines(
  rawText: string,
  startingSequentialNo = 101
): Array<{ studentNo: string; fullName: string }> {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let autoCounter = startingSequentialNo;
  const parsed: Array<{ studentNo: string; fullName: string }> = [];

  for (const line of lines) {
    const match = /^([A-Za-z0-9_-]{1,16})(?:\s*[\t;,|-]\s*|\s+)(.+)$/.exec(line);
    if (match && /\d/.test(match[1] || '')) {
      parsed.push({ studentNo: (match[1] || '').trim(), fullName: (match[2] || '').trim() });
    } else {
      parsed.push({ studentNo: String(autoCounter++), fullName: line });
    }
  }
  return parsed;
}

export interface AutoDetectedSheetLayout {
  startCell: CellCoord;
  endCell: CellCoord;
  hasHeaderRow: boolean;
  studentNoCol: number;
  nameMode: 'single' | 'split';
  firstNameCol: number;
  lastNameCol: number;
  groupMode: 'column' | 'fixed';
  groupCol: number;
}

export function autoDetectSheetLayout(grid: string[][]): AutoDetectedSheetLayout {
  let headerRowIdx = 0;
  let bestScore = -1;
  const noRegex = /(öğrenci\s*no|ogrenci\s*no|okul\s*no|\bno\b|numara)/i;
  const fullNameRegex = /(ad\s*soyad|adı\s*soyadı|adi\s*soyadi|isim\s*soyisim|\bisimler\b|\bisim\b)/i;
  const firstNameRegex = /^(\bad\b|\badı\b|\badi\b)$/i;
  const lastNameRegex = /(soyad|soyadı|soyadi)/i;
  const groupRegex = /(sınıf|sinif|grup|şube|sube|bölüm|bolum|kademe)/i;

  for (let r = 0; r < Math.min(grid.length, 15); r++) {
    const row = grid[r] || [];
    let score = 0;
    for (const cell of row) {
      const txt = String(cell ?? '').trim();
      if (!txt) continue;
      if (noRegex.test(txt)) score += 3;
      if (fullNameRegex.test(txt) || firstNameRegex.test(txt)) score += 3;
      if (lastNameRegex.test(txt)) score += 2;
      if (groupRegex.test(txt)) score += 2;
    }
    if (score > bestScore) { bestScore = score; headerRowIdx = r; }
  }

  const hasHeaderRow = bestScore >= 2;
  const headerRow = grid[headerRowIdx] || [];
  let maxCols = Math.max(3, headerRow.length);
  for (let r = headerRowIdx; r < Math.min(grid.length, headerRowIdx + 20); r++) {
    maxCols = Math.max(maxCols, (grid[r] || []).length);
  }

  let studentNoCol = -1;
  let firstNameCol = -1;
  let lastNameCol = -1;
  let groupCol = -1;

  if (hasHeaderRow) {
    headerRow.forEach((rawCell, idx) => {
      const txt = String(rawCell ?? '').trim();
      if (!txt) return;
      if (studentNoCol < 0 && noRegex.test(txt)) studentNoCol = idx;
      else if (firstNameCol < 0 && (fullNameRegex.test(txt) || firstNameRegex.test(txt))) firstNameCol = idx;
      else if (lastNameCol < 0 && lastNameRegex.test(txt)) lastNameCol = idx;
      else if (groupCol < 0 && groupRegex.test(txt)) groupCol = idx;
    });
  }

  if (studentNoCol < 0) studentNoCol = 0;
  if (firstNameCol < 0) firstNameCol = studentNoCol === 0 ? 1 : 0;
  const nameMode: 'single' | 'split' = lastNameCol >= 0 && lastNameCol !== firstNameCol ? 'split' : 'single';

  let groupMode: 'column' | 'fixed' = 'fixed';
  if (groupCol >= 0 && groupCol !== studentNoCol && groupCol !== firstNameCol && groupCol !== lastNameCol) {
    groupMode = 'column';
  } else {
    const cand = nameMode === 'split' ? Math.max(firstNameCol, lastNameCol) + 1 : firstNameCol + 1;
    if (cand < maxCols && cand !== studentNoCol) {
      const sampleVal = String((grid[headerRowIdx + 1] || [])[cand] ?? '').trim();
      if (sampleVal && sampleVal.length <= 18) { groupCol = cand; groupMode = 'column'; }
    }
  }
  if (groupCol < 0) groupCol = Math.min(2, maxCols - 1);

  const endRow = Math.max(headerRowIdx + 1, Math.min(grid.length - 1, 25));
  const endCol = Math.min(Math.max(maxCols - 1, 2), 14);
  return {
    startCell: { row: headerRowIdx, col: 0 }, endCell: { row: endRow, col: endCol },
    hasHeaderRow, studentNoCol, nameMode, firstNameCol,
    lastNameCol: lastNameCol >= 0 ? lastNameCol : Math.min(firstNameCol + 1, endCol),
    groupMode, groupCol
  };
}

export function parseEmailListInput(rawEmails: string): string[] {
  const parts = rawEmails.split(/[\r\n,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
  const unique = new Set<string>();
  for (const email of parts) {
    if (email.includes('@') && email.includes('.')) unique.add(email);
  }
  return Array.from(unique);
}
