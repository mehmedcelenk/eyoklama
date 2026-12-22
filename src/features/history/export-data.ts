import type { FeatureContext, AttendanceRecord, AttendanceDetails } from '../../data/models/types';

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Loads session details for given records and caches them.
 */
export async function loadSessions(records: AttendanceRecord[], context: FeatureContext): Promise<AttendanceDetails[]> {
  const state = context.getState();
  const cacheCopy = { ...state.history.sessionDetailsCache };
  const result: AttendanceDetails[] = [];

  for (const h of records) {
    let r = cacheCopy[h.id];
    if (!r && h.entries) {
      r = { attendance: h, entries: h.entries };
      cacheCopy[h.id] = r;
    }
    if (r) result.push(r);
  }
  context.setState({ history: { sessionDetailsCache: cacheCopy } });
  return result;
}

export function listStudents(sessions: AttendanceDetails[]) {
  const names = new Map<string, string>();

  for (const session of sessions) {
    for (const student of session.entries) {
      const key = student.studentId || `${student.firstName}|${student.lastName}`;
      if (names.has(key)) continue;

      names.set(key, `${student.firstName} ${student.lastName}`.trim());
    }
  }

  return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1], 'tr'));
}
