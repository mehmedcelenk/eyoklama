/**
 * Controlled Roster Diff & Google Sheets Roster Update Engine
 * Never auto-mutates rosters silently. Performs strict safety checks, computes itemized diffs
 * (`added`, `reactivated` [pasif -> aktif], `renamed`, `transferred` [2A pasif -> 2B aktif], `missing_in_source`),
 * and supports `Tek Seferlik Öğrenci Ekle`.
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import type {
  NotebookGroup,
  NotebookMeta,
  NotebookStudent,
  RosterDiffItem
} from '../models/types';
import {
  INITIAL_SHEET_COLUMN_COUNT,
  META_TAB_TITLE,
  SHEETS_API_BASE,
  SUMMARY_TAB_TITLE,
  buildGroupTabConfigRequests,
  buildSummarySheetRows,
  escapeSheetTabForFormula
} from './sheets-matrix';

export interface SourceRosterStudent {
  studentNo: string;
  fullName: string;
  groupName: string;
}

export interface RosterDiffAnalysis {
  isSafe: boolean;
  safetyError?: string;
  items: RosterDiffItem[];
}

export const BULK_LOSS_THRESHOLD_RATIO = 0.4;
export const BULK_LOSS_MIN_STUDENTS = 5;

/**
 * Performs strict safety checks on incoming source students and computes itemized diff entries
 * against the existing eYoklama notebook groups.
 */
export function computeControlledRosterDiff(
  currentGroups: NotebookGroup[],
  sourceStudents: SourceRosterStudent[],
  allowBulkLoss = false
): RosterDiffAnalysis {
  if (!sourceStudents.length) {
    return {
      isSafe: false,
      safetyError: 'Kaynak listede hiçbir öğrenci satırı bulunamadı. Aralık veya sütun eşleştirmesini kontrol edin.',
      items: []
    };
  }

  const seenSourceNos = new Set<string>();
  const duplicateNos = new Set<string>();
  for (const s of sourceStudents) {
    const no = s.studentNo.trim();
    if (!no) {
      return {
        isSafe: false,
        safetyError: 'Kaynak listede Öğrenci No alanı boş olan satırlar var. Güncelleme durduruldu.',
        items: []
      };
    }
    if (seenSourceNos.has(no)) duplicateNos.add(no);
    seenSourceNos.add(no);
  }

  if (duplicateNos.size > 0) {
    const sample = Array.from(duplicateNos).slice(0, 5).join(', ');
    return {
      isSafe: false,
      safetyError: `Kaynak listede tekrarlanan Öğrenci No tespit edildi (${sample}). Güncelleme durduruldu.`,
      items: []
    };
  }

  const activeByNo = new Map<string, { groupName: string; student: NotebookStudent }>();
  const passiveByNoAndGroup = new Map<string, NotebookStudent>();

  for (const grp of currentGroups) {
    for (const stu of grp.students) {
      if (stu.status === 'aktif') {
        activeByNo.set(stu.studentNo, { groupName: grp.name, student: stu });
      } else {
        passiveByNoAndGroup.set(`${grp.name}::${stu.studentNo}`, stu);
      }
    }
  }

  const diffItems: RosterDiffItem[] = [];

  for (const src of sourceStudents) {
    const no = src.studentNo.trim();
    const name = src.fullName.trim() || `Öğrenci ${no}`;
    const targetGroup = src.groupName.trim() || 'Genel Grup';

    const currentActive = activeByNo.get(no);
    if (currentActive) {
      if (currentActive.groupName !== targetGroup) {
        diffItems.push({
          id: `diff_transfer_${no}`,
          type: 'transferred',
          studentNo: no,
          fullName: name,
          oldFullName: currentActive.student.fullName,
          groupName: targetGroup,
          oldGroupName: currentActive.groupName,
          selectedByDefault: true
        });
      } else if (currentActive.student.fullName !== name) {
        diffItems.push({
          id: `diff_rename_${no}`,
          type: 'renamed',
          studentNo: no,
          fullName: name,
          oldFullName: currentActive.student.fullName,
          groupName: targetGroup,
          selectedByDefault: true
        });
      }
      continue;
    }

    const passiveInTarget = passiveByNoAndGroup.get(`${targetGroup}::${no}`);
    diffItems.push({
      id: passiveInTarget ? `diff_reactivate_${no}` : `diff_add_${no}`,
      type: passiveInTarget ? 'reactivated' : 'added',
      studentNo: no,
      fullName: name,
      oldFullName: passiveInTarget?.fullName,
      groupName: targetGroup,
      selectedByDefault: true
    });
  }

  let missingCount = 0;
  for (const [no, entry] of activeByNo.entries()) {
    if (!seenSourceNos.has(no)) {
      missingCount++;
      diffItems.push({
        id: `diff_missing_${no}`,
        type: 'missing_in_source',
        studentNo: no,
        fullName: entry.student.fullName,
        groupName: entry.groupName,
        selectedByDefault: false
      });
    }
  }

  if (
    !allowBulkLoss &&
    activeByNo.size >= BULK_LOSS_MIN_STUDENTS &&
    missingCount / activeByNo.size >= BULK_LOSS_THRESHOLD_RATIO
  ) {
    return {
      isSafe: false,
      safetyError: `Beklenmedik toplu öğrenci kaybı tespit edildi (${activeByNo.size} aktif öğrenciden ${missingCount} tanesi kaynakta bulunamadı). Yanlış sekme veya aralık seçilmiş olabilir.`,
      items: diffItems
    };
  }

  return { isSafe: true, items: diffItems };
}

/**
 * Applies approved diff items to an in-memory clone of `NotebookGroup[]`,
 * preserving historical attendance session columns (`sessionColumns`) intact.
 */
export function applyApprovedDiffToGroups(
  currentGroups: NotebookGroup[],
  approvedItems: RosterDiffItem[]
): NotebookGroup[] {
  const groups: NotebookGroup[] = currentGroups.map((g) => ({
    ...g,
    students: g.students.map((s) => ({ ...s })),
    sessionHeaders: [...(g.sessionHeaders || [])],
    sessionColumns: (g.sessionColumns || []).map((col) => ({ ...col }))
  }));

  const ensureGroup = (groupName: string): NotebookGroup => {
    let grp = groups.find((g) => g.name === groupName);
    if (!grp) {
      const nextSheetId = Math.max(200, ...groups.map((g) => g.sheetId)) + 1;
      grp = {
        yoklamaId: `yoklama_${nextSheetId}_${Date.now()}`,
        sheetId: nextSheetId,
        name: groupName,
        students: [],
        sessionHeaders: [],
        sessionColumns: [],
        totalColumns: INITIAL_SHEET_COLUMN_COUNT
      };
      groups.push(grp);
    }
    return grp;
  };

  const upsertActiveInGroup = (groupName: string, studentNo: string, fullName: string): void => {
    const grp = ensureGroup(groupName);
    const existing = grp.students.find((s) => s.studentNo === studentNo);
    if (existing) {
      existing.status = 'aktif';
      existing.fullName = fullName;
    } else {
      grp.students.push({ studentNo, fullName, status: 'aktif' });
    }
  };

  for (const item of approvedItems) {
    if (item.type === 'added' || item.type === 'reactivated') {
      upsertActiveInGroup(item.groupName, item.studentNo, item.fullName);
    } else if (item.type === 'renamed') {
      const stu = groups.find((g) => g.name === item.groupName)?.students.find((s) => s.studentNo === item.studentNo);
      if (stu) stu.fullName = item.fullName;
    } else if (item.type === 'transferred') {
      if (item.oldGroupName) {
        const oldStu = groups.find((g) => g.name === item.oldGroupName)?.students.find((s) => s.studentNo === item.studentNo);
        if (oldStu) oldStu.status = 'pasif';
      }
      upsertActiveInGroup(item.groupName, item.studentNo, item.fullName);
    } else if (item.type === 'missing_in_source') {
      const stu = groups.find((g) => g.name === item.groupName)?.students.find((s) => s.studentNo === item.studentNo);
      if (stu) stu.status = 'pasif';
    }
  }

  return groups;
}

async function ensureSummarySheetCapacityAndClear(
  accessToken: string,
  spreadsheetId: string,
  requiredRows: number
): Promise<void> {
  const metaUrl = new URL(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}`);
  metaUrl.searchParams.set('fields', 'sheets(properties(sheetId,title,gridProperties(rowCount)))');
  const metaResp = await fetch(metaUrl.toString(), { headers: { Authorization: `Bearer ${accessToken}` } });
  if (metaResp.ok) {
    const json = (await metaResp.json()) as {
      sheets?: Array<{ properties?: { sheetId?: number; title?: string; gridProperties?: { rowCount?: number } } }>;
    };
    const summary = (json.sheets || []).find((s) => s.properties?.title === SUMMARY_TAB_TITLE);
    const currentRows = summary?.properties?.gridProperties?.rowCount ?? 100;
    const summaryId = summary?.properties?.sheetId;
    if (summaryId !== undefined && requiredRows > currentRows) {
      await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{ appendDimension: { sheetId: summaryId, dimension: 'ROWS', length: requiredRows - currentRows + 50 } }]
        })
      });
    }
  }
  const clearRange = `'${escapeSheetTabForFormula(SUMMARY_TAB_TITLE)}'!A1:F`;
  await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(clearRange)}:clear`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
}

/**
 * Syncs updated `NotebookGroup[]` (Columns A, B, C in each group tab), `Öğrenci Özeti` COUNTIF formulas,
 * and `_eYoklamaMeta` back to Google Sheets without overwriting existing attendance columns (`Cols D+`).
 */
export async function syncUpdatedGroupsToSheets(
  accessToken: string,
  spreadsheetId: string,
  existingSheetIds: Set<number>,
  updatedGroups: NotebookGroup[],
  updatedMeta?: NotebookMeta | null
): Promise<void> {
  const newGroups = updatedGroups.filter((g) => !existingSheetIds.has(g.sheetId));
  if (newGroups.length > 0) {
    const addSheetRequests: Record<string, unknown>[] = [];
    for (const ng of newGroups) {
      addSheetRequests.push({
        addSheet: {
          properties: {
            sheetId: ng.sheetId,
            title: ng.name,
            gridProperties: {
              rowCount: Math.max(ng.students.length + 50, 200),
              columnCount: INITIAL_SHEET_COLUMN_COUNT,
              frozenRowCount: 1,
              frozenColumnCount: 2
            }
          }
        }
      });
      addSheetRequests.push(...buildGroupTabConfigRequests(ng.sheetId, ng.yoklamaId, ng.students.length));
    }

    const batchResp = await fetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests: addSheetRequests })
    });
    if (!batchResp.ok) {
      throw new Error('Yeni yoklama grubu sekmesi Google Sheets üzerinde oluşturulamadı.');
    }
  }

  const summaryRows = buildSummarySheetRows(updatedGroups);
  await ensureSummarySheetCapacityAndClear(accessToken, spreadsheetId, summaryRows.length);

  const valueData: Array<{ range: string; values: string[][] }> = [
    { range: `'${escapeSheetTabForFormula(SUMMARY_TAB_TITLE)}'!A1:F${summaryRows.length}`, values: summaryRows },
    ...updatedGroups.map((grp) => ({
      range: `'${escapeSheetTabForFormula(grp.name)}'!A1:C${grp.students.length + 1}`,
      values: [['ÖğrenciNo', 'İsimler', 'Durum'], ...grp.students.map((s) => [s.studentNo, s.fullName, s.status])]
    }))
  ];

  if (updatedMeta) {
    valueData.push({
      range: `'${META_TAB_TITLE}'!A1:B2`,
      values: [['key', 'value'], ['meta_json', JSON.stringify(updatedMeta)]]
    });
  }

  const valuesResp = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ valueInputOption: 'USER_ENTERED', data: valueData })
    }
  );
  if (!valuesResp.ok) {
    throw new Error('Güncellenen öğrenci listesi ve Öğrenci Özeti Google Sheets’e yazılamadı.');
  }
}
