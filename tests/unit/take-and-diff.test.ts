import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyApprovedDiffToGroups,
  computeControlledRosterDiff
} from '../../src/data/google/sheets-diff';
import {
  buildHistoryFromNotebookGroups,
  formatSessionHeaderTitle,
  parseSessionHeaderTitle
} from '../../src/features/classes/matrix-history-bridge';
import {
  cycleStudentAttendanceMark,
  getRecoverableLegacyQueueItems,
  getTakeAttendanceState,
  isWithinDuplicateSaveWindow,
  nextAttendanceTapSymbol,
  openTakeAttendanceForGroup,
  recoverLegacyQueueForActiveAccount,
  refreshSessionAndRetrySave,
  resetTakeAttendanceState,
  setAllActiveStudentMarks,
  submitTakeAttendance
} from '../../src/features/classes/take-attendance';
import { renderTakeAttendanceViewHtml } from '../../src/features/classes/take-attendance-view';
import type { NotebookGroup } from '../../src/data/models/types';
import {
  getOfflineAttendanceQueue,
  saveOfflineAttendanceQueue
} from '../../src/data/storage/local-storage';

import { sampleGroup, makeMockContext } from './attendance-fixture';

beforeEach(() => {
  localStorage.clear();
  resetTakeAttendanceState();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  delete window.google;
});

describe('3-Second Attendance Tap Cycle, Safety Guards & Offline Queue (take-attendance.ts)', () => {
  it('cycles student marks: default - (Yok) -> 1st tap + (Var) -> 2nd tap i (İzinli) -> 3rd tap - (Yok)', () => {
    expect(nextAttendanceTapSymbol('-')).toBe('+');
    expect(nextAttendanceTapSymbol('+')).toBe('i');
    expect(nextAttendanceTapSymbol('i')).toBe('-');

    openTakeAttendanceForGroup(sampleGroup);
    const ts = getTakeAttendanceState();
    // Only aktif students initialized; pasif student 103 is excluded
    expect(ts.marksByStudentNo).toEqual({ '101': '-', '102': '-' });

    expect(cycleStudentAttendanceMark('101')).toBe('+');
    expect(cycleStudentAttendanceMark('101')).toBe('i');
    expect(cycleStudentAttendanceMark('101')).toBe('-');

    // Tümünü Var (+) and Tümünü Sıfırla (-)
    setAllActiveStudentMarks(sampleGroup, '+');
    expect(ts.marksByStudentNo).toEqual({ '101': '+', '102': '+' });
    setAllActiveStudentMarks(sampleGroup, '-');
    expect(ts.marksByStudentNo).toEqual({ '101': '-', '102': '-' });
  });

  it('hides pasif students and hides save button when user is a read-only viewer (canEdit=false)', () => {
    openTakeAttendanceForGroup(sampleGroup);
    const html = renderTakeAttendanceViewHtml({
      group: sampleGroup,
      notebook: {
        fileId: 'sheet-1',
        name: 'eYoklama — Okul',
        ownedByMe: false,
        canEdit: false
      },
      takeState: getTakeAttendanceState()
    });

    expect(html).toContain('Ayşe Yılmaz');
    expect(html).not.toContain('Eski Pasif Öğrenci');
    expect(html).not.toContain('data-action="submit-take-attendance"');
    expect(html).toContain('Sadece İzleyebilir');
  });

  it('enforces 3-minute duplicate save guard and displays post-save mini bar after save', async () => {
    const { context } = makeMockContext();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    openTakeAttendanceForGroup(sampleGroup, new Date('2026-11-22T09:15:00'));
    getTakeAttendanceState().courseName = 'Matematik';
    cycleStudentAttendanceMark('101'); // '+'

    const saved1 = await submitTakeAttendance(context);
    expect(saved1).toBe(true);
    expect(getTakeAttendanceState().lastSavedHeaderTitle).toBe('22.11.2026 · 09:15 · Matematik');
    expect(isWithinDuplicateSaveWindow('sheet-1::yok_9a')).toBe(true);

    // Second save within 3 minutes prompts window.confirm; if user declines, cancels save
    const confirmMock = vi.fn().mockReturnValue(false);
    vi.stubGlobal('confirm', confirmMock);
    const saved2 = await submitTakeAttendance(context);
    expect(confirmMock).toHaveBeenCalledOnce();
    expect(saved2).toBe(false);
  });

  it('protects attendance on 401 token expiry and saves via refreshSessionAndRetrySave', async () => {
    const { context } = makeMockContext();
    const fetchMock = vi
      .fn()
      // First save returns 401 Unauthorized
      .mockResolvedValueOnce({ ok: false, status: 401 })
      .mockResolvedValueOnce({ ok: true, json: async () => ({sub: 'teacher', email: context.getState().session.email}) })
      // Retry after refresh succeeds
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    openTakeAttendanceForGroup(sampleGroup);
    cycleStudentAttendanceMark('101');

    const firstAttempt = await submitTakeAttendance(context, true);
    expect(firstAttempt).toBe(false);
    expect(getTakeAttendanceState().needsTokenRefresh).toBe(true);

    // Mock Google OAuth token refresh
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    window.google = {
      accounts: {
        oauth2: {
          initTokenClient: (cfg) => ({
            requestAccessToken: () =>
              cfg.callback({
                access_token: 'fresh-token-999',
                scope: 'openid email profile https://www.googleapis.com/auth/drive.file'
              })
          })
        }
      }
    };

    const retried = await refreshSessionAndRetrySave(context);
    expect(retried).toBe(true);
    expect(context.getState().session.accessToken).toBe('fresh-token-999');
    expect(getTakeAttendanceState().needsTokenRefresh).toBe(false);
  });

  it('keeps marks in memory without queueing offline and shows retry banner when offline', async () => {
    const { context } = makeMockContext();
    vi.stubGlobal('navigator', { onLine: false });

    openTakeAttendanceForGroup(sampleGroup);
    cycleStudentAttendanceMark('102');

    const saved = await submitTakeAttendance(context, true);
    expect(saved).toBe(false);
    expect(getOfflineAttendanceQueue()).toHaveLength(0);
    expect(getTakeAttendanceState().marksByStudentNo['102']).toBe('+');
    expect(getTakeAttendanceState().saveErrorMessage).toContain('İnternet bağlantınız yok');

    const html = renderTakeAttendanceViewHtml({
      group: sampleGroup,
      takeState: getTakeAttendanceState()
    });
    expect(html).toContain('İnternet bağlantınız yok. Yoklamanız henüz kaydedilmedi.');
    expect(html).toContain('Tekrar dene');
    expect(html).toContain('Açık sekme kapanırsa');
  });

  it('recovers only matching-account legacy queue items and preserves unknown/other-account items untouched', async () => {
    const { context } = makeMockContext();
    saveOfflineAttendanceQueue([
      {
        id: 'legacy-mine',
        spreadsheetId: 'sheet-1',
        yoklamaId: 'yok_9a',
        sheetId: 200,
        groupName: '9-A',
        headerTitle: '22.11.2026 · 09:15',
        takenAtIso: '2026-11-22T09:15:00.000Z',
        teacherNote: 'Mehmet Hoca',
        teacherEmail: 'mehmet@okul.edu.tr',
        marksByStudentNo: { '101': '+', '102': '-' },
        createdAtMs: 1000
      },
      {
        id: 'legacy-unknown-owner',
        spreadsheetId: 'sheet-1',
        yoklamaId: 'yok_9a',
        sheetId: 200,
        groupName: '9-A',
        headerTitle: '21.11.2026 · 09:15',
        takenAtIso: '2026-11-21T09:15:00.000Z',
        teacherNote: 'Bilinmiyor',
        marksByStudentNo: { '101': '-', '102': '-' },
        createdAtMs: 900
      },
      {
        id: 'legacy-other-account',
        spreadsheetId: 'sheet-1',
        yoklamaId: 'yok_9a',
        sheetId: 200,
        groupName: '9-A',
        headerTitle: '20.11.2026 · 09:15',
        takenAtIso: '2026-11-20T09:15:00.000Z',
        teacherNote: 'Başka Hoca',
        teacherEmail: 'baska@okul.edu.tr',
        marksByStudentNo: { '101': '+', '102': '+' },
        createdAtMs: 800
      }
    ]);

    expect(getRecoverableLegacyQueueItems(context).map((i) => i.id)).toEqual(['legacy-mine']);

    const fetchMock = vi
      .fn()
      // Pre-write verification: not yet on sheet
      .mockResolvedValueOnce({ ok: true, json: async () => ({ values: [] }) })
      // Append column succeeds
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    const recovered = await recoverLegacyQueueForActiveAccount(context);
    expect(recovered).toBe(1);
    expect(getOfflineAttendanceQueue().map((i) => i.id)).toEqual([
      'legacy-unknown-owner',
      'legacy-other-account'
    ]);
  });
});

describe('Controlled Roster Diff & Reactivation (sheets-diff.ts)', () => {
  const initialGroups: NotebookGroup[] = [
    {
      yoklamaId: 'y_2a',
      sheetId: 200,
      name: '2A',
      students: [
        { studentNo: '104', fullName: 'Ayşe Yılmaz', status: 'aktif' },
        { studentNo: '105', fullName: 'Eski Ayrılan', status: 'pasif' },
        { studentNo: '112', fullName: 'Ali Kaya', status: 'aktif' },
        { studentNo: '109', fullName: 'Can Öztürk', status: 'aktif' }
      ]
    },
    {
      yoklamaId: 'y_2b',
      sheetId: 201,
      name: '2B',
      students: [{ studentNo: '201', fullName: 'Bora Demir', status: 'aktif' }]
    }
  ];

  it('detects added, reactivated (pasif -> aktif), renamed, transferred (2A -> 2B), and missing_in_source (unchecked by default)', () => {
    const source = [
      { studentNo: '148', fullName: 'Zeynep Arslan', groupName: '2A' }, // added
      { studentNo: '105', fullName: 'Eski Ayrılan', groupName: '2A' }, // reactivated (pasif -> aktif in-place)
      { studentNo: '104', fullName: 'Ayşe Demir', groupName: '2A' }, // renamed
      { studentNo: '112', fullName: 'Ali Kaya', groupName: '2B' }, // transferred (2A [pasif] -> 2B [aktif])
      { studentNo: '201', fullName: 'Bora Demir', groupName: '2B' } // unchanged
      // '109' Can Öztürk is missing in source
    ];

    const analysis = computeControlledRosterDiff(initialGroups, source);
    expect(analysis.isSafe).toBe(true);

    const byType = new Map(analysis.items.map((i) => [i.type, i]));
    expect(byType.get('added')?.studentNo).toBe('148');
    expect(byType.get('reactivated')?.studentNo).toBe('105');
    expect(byType.get('renamed')?.fullName).toBe('Ayşe Demir');
    expect(byType.get('transferred')).toMatchObject({
      studentNo: '112',
      oldGroupName: '2A',
      groupName: '2B',
      selectedByDefault: true
    });
    expect(byType.get('missing_in_source')).toMatchObject({
      studentNo: '109',
      selectedByDefault: false // Safety rule: unchecked by default!
    });

    // Apply all items including missing_in_source
    const updated = applyApprovedDiffToGroups(initialGroups, analysis.items);
    const grp2A = updated.find((g) => g.name === '2A')!;
    const grp2B = updated.find((g) => g.name === '2B')!;

    // 105 reactivated in-place without duplicating row
    expect(grp2A.students.filter((s) => s.studentNo === '105')).toEqual([
      { studentNo: '105', fullName: 'Eski Ayrılan', status: 'aktif' }
    ]);
    // 112 marked pasif in 2A and added aktif in 2B
    expect(grp2A.students.find((s) => s.studentNo === '112')?.status).toBe('pasif');
    expect(grp2B.students.find((s) => s.studentNo === '112')?.status).toBe('aktif');
    // 109 marked pasif in 2A (not deleted)
    expect(grp2A.students.find((s) => s.studentNo === '109')?.status).toBe('pasif');
  });
});

describe('Matrix to Çıktı Al History Bridge & Passive Student Export Rule (matrix-history-bridge.ts)', () => {
  it('formats and parses year-inclusive session headers and applies passive student export rules', () => {
    const title = formatSessionHeaderTitle(new Date(2026, 10, 22, 9, 15), 'Matematik');
    expect(title).toBe('22.11.2026 · 09:15 · Matematik');
    const parsed = parseSessionHeaderTitle(title);
    expect(parsed.courseName).toBe('Matematik');
    expect(new Date(parsed.takenAtIso).getFullYear()).toBe(2026);

    const groups: NotebookGroup[] = [
      {
        yoklamaId: 'y_2a',
        sheetId: 200,
        name: '2A',
        students: [
          { studentNo: '101', fullName: 'Aktif Öğrenci', status: 'aktif' },
          { studentNo: '102', fullName: 'Kaydı Olan Pasif', status: 'pasif' },
          { studentNo: '103', fullName: 'Kaydı Olmayan Pasif', status: 'pasif' }
        ],
        sessionHeaders: ['22.11.2026 · 09:15 · Matematik'],
        sessionColumns: [
          {
            '101': '+',
            '102': '-' // Pasif student has a historical mark in this session
            // '103' has no mark in this session
          }
        ]
      }
    ];

    const bridge = buildHistoryFromNotebookGroups(groups, 'Ayşe Hoca');
    // Blank Backup PDF list (`lists[0].students`) contains ONLY `aktif` students
    expect(bridge.lists[0]?.students.map((s) => s.id)).toEqual(['101']);

    // Historical session record contains both '101' (aktif) and '102' (pasif with record), but NOT '103' (pasif without record)
    expect(bridge.records[0]?.entries?.map((e) => e.studentId)).toEqual(['101', '102']);
  });
});
