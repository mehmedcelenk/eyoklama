import type { NotebookGroup } from '../../data/models/types';

export interface MaskedStudent {
  studentId: string;
  fullName: string;
  groupId: string;
  groupName: string;
}

export type StudentMaskMap = Record<string, MaskedStudent>;

interface MaskSessionState {
  text: string;
  normalized: string;
  studentMap: StudentMaskMap;
  tokenByStudentId: Map<string, string>;
  nextIndex: number;
}

interface FirstNameCandidate {
  studentNo: string;
  rawFirstName: string;
  fullName: string;
  groupId: string;
  groupName: string;
}

const PHONE_PATTERN = /(?:\+?90|0)?\s*5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/;

export function normalizeTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function sanitizeQuestionForAi(
  question: string,
  groups: NotebookGroup[]
): { safe: boolean; text: string } {
  const trimmed = question.trim().slice(0, 240);
  if (!trimmed || PHONE_PATTERN.test(trimmed)) return { safe: false, text: '' };

  const paddedQuestion = ` ${normalizeTr(trimmed)} `;
  for (const group of groups) {
    for (const student of group.students || []) {
      const normalizedName = normalizeTr(student.fullName || '');
      if (normalizedName.length >= 5 && paddedQuestion.includes(` ${normalizedName} `)) {
        return { safe: false, text: '' };
      }
      const studentNo = (student.studentNo || '').trim();
      if (studentNo.length >= 4 && paddedQuestion.includes(` ${normalizeTr(studentNo)} `)) {
        return { safe: false, text: '' };
      }
    }
  }
  return { safe: true, text: trimmed };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getOrAssignToken(state: MaskSessionState, student: MaskedStudent): string {
  const existing = state.tokenByStudentId.get(student.studentId);
  const token = existing || `OGRENCI_${state.nextIndex++}`;
  state.tokenByStudentId.set(student.studentId, token);
  state.studentMap[token] = student;
  return token;
}

function maskFullNamesAndNumbers(state: MaskSessionState, groups: NotebookGroup[]): void {
  for (const group of groups) {
    for (const student of group.students || []) {
      const fullName = (student.fullName || '').trim();
      const studentNo = (student.studentNo || '').trim();
      const normalizedName = normalizeTr(fullName);
      const normalizedNo = normalizeTr(studentNo);

      const hasFullName = normalizedName.length >= 5 && state.normalized.includes(` ${normalizedName}`);
      const hasStudentNo = normalizedNo.length >= 4 && state.normalized.includes(` ${normalizedNo} `);
      if (!hasFullName && !hasStudentNo) continue;

      const token = getOrAssignToken(state, {
        studentId: studentNo,
        fullName: fullName || studentNo,
        groupId: group.yoklamaId,
        groupName: group.name
      });
      if (hasFullName) {
        const namePattern = new RegExp(`${escapeRegExp(fullName)}(?:['’][a-zçğıöşü]+)?`, 'giu');
        state.text = state.text.replace(namePattern, token);
      }
      if (hasStudentNo) {
        state.text = state.text.replace(new RegExp(escapeRegExp(studentNo), 'giu'), token);
      }
      state.normalized = ` ${normalizeTr(state.text)} `;
    }
  }
}

function collectUniqueFirstNames(groups: NotebookGroup[]): Map<string, FirstNameCandidate | null> {
  const byFirstName = new Map<string, FirstNameCandidate | null>();
  for (const group of groups) {
    for (const student of group.students || []) {
      const fullName = (student.fullName || '').trim();
      const studentNo = (student.studentNo || '').trim();
      const rawFirstName = fullName.split(/\s+/)[0] || '';
      const normalizedFirst = normalizeTr(rawFirstName);
      if (normalizedFirst.length < 4 || !studentNo) continue;

      const previous = byFirstName.get(normalizedFirst);
      if (previous === undefined) {
        byFirstName.set(normalizedFirst, {
          studentNo,
          rawFirstName,
          fullName,
          groupId: group.yoklamaId,
          groupName: group.name
        });
      } else if (previous && previous.studentNo !== studentNo) {
        byFirstName.set(normalizedFirst, null);
      }
    }
  }
  return byFirstName;
}

function maskUniqueFirstNames(state: MaskSessionState, groups: NotebookGroup[]): void {
  const uniqueFirstNames = collectUniqueFirstNames(groups);
  for (const [normalizedFirst, candidate] of uniqueFirstNames) {
    if (!candidate || !state.normalized.includes(` ${normalizedFirst}`)) continue;

    const existingToken = state.tokenByStudentId.get(candidate.studentNo);
    const token = existingToken || `OGRENCI_${state.nextIndex}`;
    const wordPattern = new RegExp(
      `(^|[^\\p{L}\\p{N}])(?:${escapeRegExp(candidate.rawFirstName)}|${escapeRegExp(normalizedFirst)})(?:['’][a-zçğıöşü]+)?(?=$|[^\\p{L}\\p{N}])`,
      'giu'
    );
    const replaced = state.text.replace(wordPattern, `$1${token}`);
    if (replaced === state.text) continue;

    getOrAssignToken(state, {
      studentId: candidate.studentNo,
      fullName: candidate.fullName || candidate.studentNo,
      groupId: candidate.groupId,
      groupName: candidate.groupName
    });
    state.text = replaced;
    state.normalized = ` ${normalizeTr(state.text)} `;
  }
}

export function maskQuestionForAi(
  question: string,
  groups: NotebookGroup[],
  existingMap: StudentMaskMap = {}
): { safe: boolean; text: string; studentMap: StudentMaskMap } {
  const trimmed = question.trim().slice(0, 240);
  if (!trimmed || PHONE_PATTERN.test(trimmed)) {
    return { safe: false, text: '', studentMap: {} };
  }

  const tokenByStudentId = new Map<string, string>();
  for (const [token, info] of Object.entries(existingMap)) {
    tokenByStudentId.set(info.studentId, token);
  }

  const state: MaskSessionState = {
    text: trimmed,
    normalized: ` ${normalizeTr(trimmed)} `,
    studentMap: {},
    tokenByStudentId,
    nextIndex: Object.keys(existingMap).length + 1
  };

  maskFullNamesAndNumbers(state, groups);
  maskUniqueFirstNames(state, groups);
  return { safe: true, text: state.text, studentMap: state.studentMap };
}
