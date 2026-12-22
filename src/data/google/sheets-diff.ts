/**
 * Controlled Roster Diff & Google Sheets Roster Update Engine
 * Never auto-mutates rosters silently. Performs strict safety checks, computes itemized diffs
 * (`added`, `reactivated` [pasif -> aktif], `renamed`, `transferred` [2A pasif -> 2B aktif], `missing_in_source`),
 * and reports accurate preview summaries without fabricating missing student numbers.
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import type {
  NotebookGroup,
  NotebookStudent,
  RosterDiffItem
} from '../models/types';
import { INITIAL_SHEET_COLUMN_COUNT } from './sheets-matrix';
export { syncUpdatedGroupsToSheets } from './sheets-diff-sync';

export interface SourceRosterStudent {
  studentNo: string;
  fullName: string;
  groupName: string;
  rowNumber?: number;
}

export interface RosterDiffSummary {
  totalStudents: number;
  addedCount: number | null;
  transferredCount: number | null;
  renamedCount: number | null;
  reactivatedCount: number | null;
  missingInSourceCount: number | null;
  missingStudentNoCount: number;
  missingStudentNoRows: number[];
  duplicateStudentNoCount: number;
  duplicateStudentNos: string[];
}

export interface RosterDiffAnalysis {
  isSafe: boolean;
  safetyError?: string;
  items: RosterDiffItem[];
  summary: RosterDiffSummary;
}

export const BULK_LOSS_THRESHOLD_RATIO = 0.4;
export const BULK_LOSS_MIN_STUDENTS = 5;

function buildBlockedSummary(
  totalStudents: number,
  missingStudentNoRows: number[],
  duplicateStudentNos: string[]
): RosterDiffSummary {
  return {
    totalStudents,
    addedCount: null,
    transferredCount: null,
    renamedCount: null,
    reactivatedCount: null,
    missingInSourceCount: null,
    missingStudentNoCount: missingStudentNoRows.length,
    missingStudentNoRows,
    duplicateStudentNoCount: duplicateStudentNos.length,
    duplicateStudentNos
  };
}

function buildComputedSummary(
  totalStudents: number,
  items: RosterDiffItem[]
): RosterDiffSummary {
  return {
    totalStudents,
    addedCount: items.filter((i) => i.type === 'added').length,
    transferredCount: items.filter((i) => i.type === 'transferred').length,
    renamedCount: items.filter((i) => i.type === 'renamed').length,
    reactivatedCount: items.filter((i) => i.type === 'reactivated').length,
    missingInSourceCount: items.filter((i) => i.type === 'missing_in_source').length,
    missingStudentNoCount: 0,
    missingStudentNoRows: [],
    duplicateStudentNoCount: 0,
    duplicateStudentNos: []
  };
}

/**
 * Performs strict safety checks on incoming source students and computes itemized diff entries
 * against the existing eYoklama notebook groups.
 */
export function computeControlledRosterDiff(
  currentGroups: NotebookGroup[],
  sourceStudents: SourceRosterStudent[],
  allowBulkLoss = false
): RosterDiffAnalysis {
  const filledRows = sourceStudents.filter(
    (s) => Boolean(s.studentNo.trim() || s.fullName.trim())
  );
  const totalStudents = filledRows.length;

  if (!totalStudents) {
    return {
      isSafe: false,
      safetyError: 'Kaynak listede hiçbir öğrenci satırı bulunamadı. Aralık veya sütun eşleştirmesini kontrol edin.',
      items: [],
      summary: buildBlockedSummary(0, [], [])
    };
  }

  const seenSourceNos = new Set<string>();
  const duplicateNos = new Set<string>();
  const missingStudentNoRows: number[] = [];

  filledRows.forEach((s, idx) => {
    const no = s.studentNo.trim();
    if (!no) {
      missingStudentNoRows.push(s.rowNumber ?? idx + 1);
      return;
    }
    if (seenSourceNos.has(no)) duplicateNos.add(no);
    seenSourceNos.add(no);
  });

  if (missingStudentNoRows.length > 0) {
    const sampleRows = missingStudentNoRows.slice(0, 5).join(', ');
    return {
      isSafe: false,
      safetyError: `Kaynak listede ${missingStudentNoRows.length} satırda Öğrenci No eksik (Satır: ${sampleRows}). Hata giderilmeden kayıt yapılmaz.`,
      items: [],
      summary: buildBlockedSummary(totalStudents, missingStudentNoRows, Array.from(duplicateNos))
    };
  }

  if (duplicateNos.size > 0) {
    const duplicateList = Array.from(duplicateNos);
    const sample = duplicateList.slice(0, 5).join(', ');
    return {
      isSafe: false,
      safetyError: `Kaynak listede tekrarlanan Öğrenci No tespit edildi (${sample}). Hata giderilmeden kayıt yapılmaz.`,
      items: [],
      summary: buildBlockedSummary(totalStudents, [], duplicateList)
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

  for (const src of filledRows) {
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

  const summary = buildComputedSummary(totalStudents, diffItems);

  if (
    !allowBulkLoss &&
    activeByNo.size >= BULK_LOSS_MIN_STUDENTS &&
    missingCount / activeByNo.size >= BULK_LOSS_THRESHOLD_RATIO
  ) {
    return {
      isSafe: false,
      safetyError: `Beklenmedik toplu öğrenci kaybı tespit edildi (${activeByNo.size} aktif öğrenciden ${missingCount} tanesi kaynakta bulunamadı). Yanlış sekme veya aralık seçilmiş olabilir.`,
      items: diffItems,
      summary
    };
  }

  return { isSafe: true, items: diffItems, summary };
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
