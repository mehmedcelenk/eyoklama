/**
 * Matrix Attendance Parser for the `Çıktı Al` (History & Export) Engine
 * Converts `NotebookGroup[]` session columns (`Cols D+`) into `AttendanceRecord[]` and `sessionDetailsCache`.
 * Enforces the Passive Student Export Rule:
 * - Past reports include `pasif` students ONLY on sessions where they have an explicit mark (`+`, `-`, `i`).
 * - Blank Backup PDF (`classes.lists`) includes ONLY `aktif` students.
 * Thin Operator & Reporting Architecture — Phase 2D
 */

import type {
  AttendanceDetails,
  AttendanceEntry,
  AttendanceRecord,
  AttendanceStatus,
  AttendanceSymbol,
  ClassList,
  NotebookGroup
} from '../../data/index';

export interface ParsedSessionHeader {
  takenAtIso: string;
  courseName?: string;
}

/**
 * Parses a year-inclusive session column header (`22.11.2026 · 09:15` or `22.11.2026 · 09:15 · Matematik`)
 * into an ISO timestamp and optional course name.
 */
export function parseSessionHeaderTitle(headerTitle: string): ParsedSessionHeader {
  const parts = headerTitle
    .split('·')
    .map((p) => p.trim())
    .filter(Boolean);

  const datePart = parts[0] || '';
  const timePart = parts[1] || '09:00';
  const courseName = parts.slice(2).join(' · ') || undefined;

  const dateMatch = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(datePart);
  const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(timePart);

  if (dateMatch) {
    const day = Number.parseInt(dateMatch[1] || '1', 10);
    const month = Number.parseInt(dateMatch[2] || '1', 10) - 1;
    const year = Number.parseInt(dateMatch[3] || '2026', 10);
    const hour = timeMatch ? Number.parseInt(timeMatch[1] || '9', 10) : 9;
    const minute = timeMatch ? Number.parseInt(timeMatch[2] || '0', 10) : 0;

    const dt = new Date(year, month, day, hour, minute, 0, 0);
    if (!Number.isNaN(dt.getTime())) {
      return { takenAtIso: dt.toISOString(), courseName };
    }
  }

  return {
    takenAtIso: new Date().toISOString(),
    courseName: headerTitle.trim() || undefined
  };
}

/**
 * Formats a `Date` or `datetime-local` value (`YYYY-MM-DDTHH:mm`) and optional course tag
 * into the canonical Row 1 session column header (`22.11.2026 · 09:15` or `22.11.2026 · 09:15 · Matematik`).
 */
export function formatSessionHeaderTitle(dateTimeInput: string | Date, courseName?: string): string {
  const dt = typeof dateTimeInput === 'string' ? new Date(dateTimeInput) : dateTimeInput;
  const validDt = Number.isNaN(dt.getTime()) ? new Date() : dt;

  const dd = String(validDt.getDate()).padStart(2, '0');
  const mm = String(validDt.getMonth() + 1).padStart(2, '0');
  const yyyy = validDt.getFullYear();
  const hh = String(validDt.getHours()).padStart(2, '0');
  const min = String(validDt.getMinutes()).padStart(2, '0');

  const base = `${dd}.${mm}.${yyyy} · ${hh}:${min}`;
  const cleanCourse = (courseName || '').trim();
  return cleanCourse ? `${base} · ${cleanCourse}` : base;
}

function symbolToStatus(sym: AttendanceSymbol): AttendanceStatus {
  if (sym === '+') return 'present';
  if (sym === 'i') return 'excused';
  return 'absent';
}

/**
 * Converts `NotebookGroup[]` into `ClassList[]` (ONLY `aktif` students for Blank Backup PDF)
 * and `AttendanceRecord[]` + `sessionDetailsCache` (including `pasif` students who have a record in that session).
 */
export function buildHistoryFromNotebookGroups(
  groups: NotebookGroup[],
  defaultTeacherName = 'Öğretmen'
): {
  lists: ClassList[];
  records: AttendanceRecord[];
  sessionDetailsCache: Record<string, AttendanceDetails>;
} {
  const lists: ClassList[] = groups.map((g) => ({
    id: g.yoklamaId,
    name: g.name,
    students: g.students
      .filter((s) => s.status === 'aktif')
      .map((s) => ({
        id: s.studentNo,
        firstName: s.fullName,
        lastName: '',
        listId: g.yoklamaId,
        listName: g.name
      }))
  }));

  const records: AttendanceRecord[] = [];
  const sessionDetailsCache: Record<string, AttendanceDetails> = {};

  for (const grp of groups) {
    const headers = grp.sessionHeaders || [];
    const cols = grp.sessionColumns || [];

    headers.forEach((rawHeader, sIdx) => {
      if (!rawHeader) return;
      const colMarks = cols[sIdx] || {};
      const parsed = parseSessionHeaderTitle(rawHeader);
      const recordId = `${grp.yoklamaId}_col_${sIdx}`;

      const entries: AttendanceEntry[] = [];
      for (const stu of grp.students) {
        const mark = colMarks[stu.studentNo];
        if (!mark) {
          // Passive student without a mark in this session is excluded; active student without mark is skipped if not recorded
          continue;
        }
        entries.push({
          studentId: stu.studentNo,
          firstName: `${stu.studentNo} · ${stu.fullName}`,
          lastName: '',
          status: symbolToStatus(mark)
        });
      }

      const displayListName = parsed.courseName
        ? `${grp.name} · ${parsed.courseName}`
        : grp.name;

      const record: AttendanceRecord = {
        id: recordId,
        listId: grp.yoklamaId,
        listName: displayListName,
        courseName: parsed.courseName,
        takenAt: parsed.takenAtIso,
        takenByName: defaultTeacherName,
        entries
      };

      records.push(record);
      sessionDetailsCache[recordId] = {
        attendance: record,
        entries
      };
    });
  }

  records.sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime());

  return { lists, records, sessionDetailsCache };
}
