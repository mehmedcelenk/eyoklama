import type { NotebookGroup } from '../../data/models/types';

export interface MaskedStudent {
  studentId: string;
  fullName: string;
  groupId: string;
  groupName: string;
}

export type StudentMaskMap = Record<string, MaskedStudent>;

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
  const normalizedQ = ' ' + normalizeTr(trimmed) + ' ';
  for (const group of groups) {
    for (const student of group.students || []) {
      const full = normalizeTr(student.fullName || '');
      if (full.length >= 5 && normalizedQ.includes(' ' + full + ' ')) {
        return { safe: false, text: '' };
      }
      const no = (student.studentNo || '').trim();
      if (no.length >= 4 && normalizedQ.includes(' ' + normalizeTr(no) + ' ')) {
        return { safe: false, text: '' };
      }
    }
  }
  return { safe: true, text: trimmed };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
  let masked = trimmed;
  let normalizedMasked = ' ' + normalizeTr(masked) + ' ';
  const studentMap: StudentMaskMap = {};
  const existingById = new Map<string, string>();
  for (const [token, info] of Object.entries(existingMap)) {
    existingById.set(info.studentId, token);
  }
  let index = Object.keys(existingMap).length + 1;

  for (const group of groups) {
    for (const student of group.students || []) {
      const fullName = (student.fullName || '').trim();
      const studentNo = (student.studentNo || '').trim();
      const normName = normalizeTr(fullName);
      const normNo = normalizeTr(studentNo);

      const hasName = normName.length >= 5 && normalizedMasked.includes(' ' + normName);
      const hasNo = normNo.length >= 4 && normalizedMasked.includes(' ' + normNo + ' ');
      if (!hasName && !hasNo) continue;

      const token = existingById.get(studentNo) || `OGRENCI_${index++}`;
      existingById.set(studentNo, token);
      studentMap[token] = {
        studentId: studentNo,
        fullName: fullName || studentNo,
        groupId: group.yoklamaId,
        groupName: group.name
      };
      if (hasName) {
        masked = masked.replace(new RegExp(escapeRegExp(fullName) + "(?:['’][a-zçğıöşü]+)?", 'giu'), token);
      }
      if (hasNo) {
        masked = masked.replace(new RegExp(escapeRegExp(studentNo), 'giu'), token);
      }
      normalizedMasked = ' ' + normalizeTr(masked) + ' ';
    }
  }

  type FirstHit = { studentNo: string; rawFirst: string; fullName: string; groupId: string; groupName: string };
  const uniqueFirst = new Map<string, FirstHit | null>();
  for (const group of groups) {
    for (const s of group.students || []) {
      const fullName = (s.fullName || '').trim();
      const studentNo = (s.studentNo || '').trim();
      const rawFirst = fullName.split(/\s+/)[0] || '';
      const normFirst = normalizeTr(rawFirst);
      if (normFirst.length < 4 || !studentNo) continue;
      const prev = uniqueFirst.get(normFirst);
      if (prev === undefined) {
        uniqueFirst.set(normFirst, { studentNo, rawFirst, fullName, groupId: group.yoklamaId, groupName: group.name });
      } else if (prev && prev.studentNo !== studentNo) {
        uniqueFirst.set(normFirst, null);
      }
    }
  }
  for (const [normFirst, hit] of uniqueFirst) {
    if (!hit || !normalizedMasked.includes(' ' + normFirst)) continue;
    const token = existingById.get(hit.studentNo) || `OGRENCI_${index}`;
    const pat = `(^|[^\\p{L}\\p{N}])(?:${escapeRegExp(hit.rawFirst)}|${escapeRegExp(normFirst)})(?:['’][a-zçğıöşü]+)?(?=$|[^\\p{L}\\p{N}])`;
    const next = masked.replace(new RegExp(pat, 'giu'), `$1${token}`);
    if (next === masked) continue;
    if (!existingById.has(hit.studentNo)) index += 1;
    existingById.set(hit.studentNo, token);
    studentMap[token] = { studentId: hit.studentNo, fullName: hit.fullName || hit.studentNo, groupId: hit.groupId, groupName: hit.groupName };
    masked = next;
    normalizedMasked = ' ' + normalizeTr(masked) + ' ';
  }
  return { safe: true, text: masked, studentMap };
}
