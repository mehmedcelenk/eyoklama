/**
 * Core Data Models & Domain Types
 * Thin Operator & Reporting Architecture (Google Drive & Protected Matrix Google Sheets)
 */

export type AttendanceStatus = 'present' | 'absent' | 'excused';
export type AttendanceSymbol = '+' | '-' | 'i';
export type StudentState = 'aktif' | 'pasif';
export type StudentSortMode = 'alfabetik' | 'ogrenci_no' | 'kaynak_sira';
export type DriveShareRole = 'writer' | 'reader';

export interface NotebookStudent {
  studentNo: string;
  fullName: string;
  status: StudentState;
}

export interface AdditionalSourceMapping {
  sourceFileId: string;
  sourceFileName: string;
  sourceMimeType?: string;
  tabName: string;
  startRow: number;
  endRow: number;
  hasHeaderRow: boolean;
  primaryKeyCol: number;
  additionalKeyCol: number;
  outputStartCol: number;
  primaryKeyHeader?: string;
  columnHeaders?: string[];
}

export type PrimaryMappedField = 'studentNoCol' | 'firstNameCol' | 'lastNameCol' | 'labelCol' | 'groupCol';
export interface PrimaryHeaderBinding { field: PrimaryMappedField; column: number; header: string }

export interface SourceMappingConfig {
  sourceFileId: string;
  sourceFileName?: string;
  sourceMimeType?: string;
  tabName: string;
  startCell: string;
  endCell: string;
  includeBottomRows: boolean;
  hasHeaderRow: boolean;
  studentNoCol: number;
  firstNameCol: number;
  lastNameCol?: number;
  labelCol?: number;
  groupCol?: number;
  fixedGroupName?: string;
  additionalSources?: AdditionalSourceMapping[];
  primaryHeaders?: PrimaryHeaderBinding[];
}

export interface ExcusedSchedule {
  studentNo: string;
  fullName: string;
  groupId: string;
  startsAt?: number;
  endsAt?: number;
  dates: string[]; // YYYY-MM-DD
}

export interface NotebookMeta {
  notebookName: string;
  version: number;
  sortMode: StudentSortMode;
  courseTags: string[];
  requireCourseNote?: boolean;
  sourceMapping?: SourceMappingConfig;
  excusedSchedules?: ExcusedSchedule[];
  hiddenGroupIds?: string[];
  deletedGroupIds?: string[];
  managerPhone?: string;
  parentPhones?: Record<string, string>;
  createdAt: string;
}

export interface NotebookGroup {
  yoklamaId: string;
  sheetId: number;
  name: string;
  students: NotebookStudent[];
  sessionHeaders?: string[];
  sessionColumns?: Record<string, AttendanceSymbol>[];
  totalColumns?: number;
}

export interface ConnectedNotebook {
  fileId: string;
  name: string;
  ownedByMe: boolean;
  canEdit: boolean;
  meta?: NotebookMeta;
}

export type RosterDiffType =
  | 'added'
  | 'reactivated'
  | 'renamed'
  | 'transferred'
  | 'missing_in_source';

export interface RosterDiffItem {
  id: string;
  type: RosterDiffType;
  studentNo: string;
  fullName: string;
  oldFullName?: string;
  groupName: string;
  oldGroupName?: string;
  selectedByDefault: boolean;
}

export interface PendingAttendancePayload {
  id: string;
  spreadsheetId: string;
  yoklamaId: string;
  sheetId: number;
  groupName: string;
  headerTitle: string;
  takenAtIso: string;
  teacherNote: string;
  teacherEmail?: string;
  marksByStudentNo: Record<string, AttendanceSymbol>;
  createdAtMs: number;
}
export interface DrivePermissionItem {
  id: string;
  emailAddress: string;
  displayName?: string;
  role: 'owner' | 'writer' | 'reader' | string;
}

export interface Student {
  id?: string;
  firstName: string;
  lastName: string;
  listId?: string;
  listName?: string;
}

export interface ClassList {
  id: string;
  name: string;
  ownerId?: string;
  students: Student[];
  createdAt?: string;
}

export interface AttendanceEntry {
  studentId: string;
  firstName: string;
  lastName: string;
  status: AttendanceStatus;
  note?: string;
}

export interface AttendanceRecord {
  id: string;
  listId: string;
  listName: string;
  courseName?: string;
  takenAt: string;
  takenByName: string;
  archivedAt?: string | null;
  entries?: AttendanceEntry[];
}

export interface AttendanceDetails {
  attendance: AttendanceRecord;
  entries: AttendanceEntry[];
}

export type TabName = 'classes' | 'history' | 'settings';

export type HistoryGroupingMode = 'day' | 'week' | 'month';

export interface SessionState {
  isAuthenticated: boolean;
  userId?: string;
  displayName: string;
  email: string;
  accessToken: string;
  currentTab: TabName;
}

export interface ClassesState {
  notebooks?: ConnectedNotebook[];
  activeNotebookId?: string;
  groups?: NotebookGroup[];
  starredIds?: string[];
  lists: ClassList[];
  isLoading: boolean;
  loadError?: string;
}

export interface HistoryState {
  records: AttendanceRecord[];
  groupingMode: HistoryGroupingMode;
  groupIndex: Record<string, number>;
  sessionDetailsCache: Record<string, AttendanceDetails>;
  showArchived: boolean;
}

export interface AppState {
  session: SessionState;
  classes: ClassesState;
  history: HistoryState;
}

export type StateUpdater =
  | Partial<{
      session: Partial<SessionState>;
      classes: Partial<ClassesState>;
      history: Partial<HistoryState>;
    }>
  | ((prev: AppState) => Partial<{
      session: Partial<SessionState>;
      classes: Partial<ClassesState>;
      history: Partial<HistoryState>;
    }>);

export interface FeatureContext {
  getState: () => AppState;
  setState: (updater: StateUpdater) => void;
  navigate: (tab: TabName) => void;
  refresh: () => Promise<void>;
  updateTopBar: () => void;
}
