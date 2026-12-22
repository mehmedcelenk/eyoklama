/**
 * Smart Column Detection for eYoklama Setup Wizard (Path A)
 * Zero-dependency, instant, offline Turkish-aware column classifier.
 * Detects:
 * - Single-column Full Name vs Split First + Last Name
 * - Student No (excluding sequential 1..N row counters & phone numbers)
 * - Class / Group / Label column (e.g. 1A, 9-B, F1, YDİL 1-2)
 * Works both WITH headers (explicit or row above selection) and WITHOUT headers.
 */

import type { NormalizedGridBounds } from './range-picker';

import { type ColumnProfile, isLikelyHeaderRow, isNameLikeProfile, profileColumn } from './column-profile';
export { normalizeTurkishHeader } from './column-profile';

export interface SmartColumnDetection {
  confidence: 'high' | 'medium' | 'none';
  nameMode: 'single' | 'split';
  firstNameCol: number;
  lastNameCol: number;
  studentNoCol: number;
  labelCol: number;
}

const COMBINED_NAME_HDR = /\b(ad\s*soyad|adi\s*soyadi|isim\s*soyisim|ogrenci\s*adi?\s*soyadi?|tam\s*ad|ad\s*ve\s*soyad)\b/;
const FIRST_NAME_HDR = /\b(ogrenci\s*adi?|adi|ad|isim|ismi)\b/;
const LAST_NAME_HDR = /\b(soyadi|soyad|soyisim)\b/;
const STUDENT_NO_HDR = /\b(ogrenci\s*no|okul\s*no|ogr\s*no|numara|numarasi|tc|tckn|kimlik|sicil)\b/;
const GENERIC_NO_HDR = /^(no|id)$/;
const ROW_INDEX_HDR = /\b(sira|sira\s*no|sn)\b/;
const LABEL_HDR = /\b(sinif|sinifi|sube|subesi|grup|grubu|bolum|oda|kat|devre|program|alan)\b/;

export function detectSmartColumns(
  grid: string[][],
  bounds: NormalizedGridBounds,
  hasHeaderRow: boolean,
  selectedRows?: Set<number>
): SmartColumnDetection {
  const empty: SmartColumnDetection = {
    confidence: 'none',
    nameMode: 'single',
    firstNameCol: -1,
    lastNameCol: -1,
    studentNoCol: -1,
    labelCol: -1
  };
  if (!grid.length) return empty;

  const dataStart = hasHeaderRow ? bounds.startRow + 1 : bounds.startRow;
  const dataEnd = Math.min(bounds.endRow, grid.length - 1);
  if (dataStart > dataEnd) return empty;

  let headerRow: string[] | null = null;
  if (hasHeaderRow) {
    headerRow = grid[bounds.startRow] || null;
  } else if (bounds.startRow > 0) {
    const above = grid[bounds.startRow - 1] || [];
    if (isLikelyHeaderRow(above, bounds.startCol, bounds.endCol)) {
      headerRow = above;
    }
  }

  const profiles: ColumnProfile[] = [];
  for (let c = bounds.startCol; c <= bounds.endCol; c++) {
    const prof = profileColumn(grid, c, dataStart, dataEnd, headerRow, selectedRows);
    if (prof) profiles.push(prof);
  }
  if (!profiles.length) return empty;

  const byCol = new Map<number, ColumnProfile>(profiles.map((p) => [p.colIndex, p]));
  const used = new Set<number>();

  let nameMode: 'single' | 'split' = 'single';
  let firstNameCol = -1;
  let lastNameCol = -1;
  let confidence: 'high' | 'medium' | 'none' = 'none';

  // 1. Header-driven name detection
  const combinedHdr = profiles.find((p) => COMBINED_NAME_HDR.test(p.normHeader));
  if (combinedHdr) {
    nameMode = 'single';
    firstNameCol = combinedHdr.colIndex;
    used.add(firstNameCol);
    confidence = 'high';
  } else {
    const firstHdr = profiles.find((p) => FIRST_NAME_HDR.test(p.normHeader) && !LAST_NAME_HDR.test(p.normHeader));
    const lastHdr = profiles.find((p) => LAST_NAME_HDR.test(p.normHeader));
    if (firstHdr && lastHdr) {
      nameMode = 'split';
      firstNameCol = firstHdr.colIndex;
      lastNameCol = lastHdr.colIndex;
      used.add(firstNameCol);
      used.add(lastNameCol);
      confidence = 'high';
    } else if (firstHdr) {
      const nextCol = byCol.get(firstHdr.colIndex + 1);
      if (firstHdr.multiWordRatio < 0.7 && nextCol && isNameLikeProfile(nextCol) && nextCol.singleWordRatio >= 0.75) {
        nameMode = 'split';
        firstNameCol = firstHdr.colIndex;
        lastNameCol = nextCol.colIndex;
        used.add(firstNameCol);
        used.add(lastNameCol);
        confidence = 'high';
      } else {
        nameMode = 'single';
        firstNameCol = firstHdr.colIndex;
        used.add(firstNameCol);
        confidence = 'high';
      }
    }
  }

  // 2. Content-driven name detection (zero-header fallback)
  if (firstNameCol < 0) {
    const nameCandidates = profiles.filter((p) => !used.has(p.colIndex) && isNameLikeProfile(p));
    let splitPair: [ColumnProfile, ColumnProfile] | null = null;
    for (let i = 0; i < nameCandidates.length - 1; i++) {
      const a = nameCandidates[i];
      const b = nameCandidates[i + 1];
      if (a && b && b.colIndex === a.colIndex + 1 && b.singleWordRatio >= 0.75) {
        splitPair = [a, b];
        break;
      }
    }
    if (splitPair) {
      nameMode = 'split';
      firstNameCol = splitPair[0].colIndex;
      lastNameCol = splitPair[1].colIndex;
      used.add(firstNameCol);
      used.add(lastNameCol);
      confidence = 'high';
    } else {
      const multiCol = nameCandidates.find((p) => p.multiWordRatio >= 0.65);
      const onlyCandidate = nameCandidates.length === 1 ? nameCandidates[0] : undefined;
      if (multiCol) {
        nameMode = 'single';
        firstNameCol = multiCol.colIndex;
        used.add(firstNameCol);
        confidence = 'high';
      } else if (onlyCandidate) {
        nameMode = 'single';
        firstNameCol = onlyCandidate.colIndex;
        used.add(firstNameCol);
        confidence = 'medium';
      }
    }
  }

  // 3. Student No detection
  let studentNoCol = -1;
  const stuNoHdr = profiles.find(
    (p) =>
      !used.has(p.colIndex) &&
      !p.isPhoneCol &&
      !ROW_INDEX_HDR.test(p.normHeader) &&
      (STUDENT_NO_HDR.test(p.normHeader) || (GENERIC_NO_HDR.test(p.normHeader) && !p.isSequential1ToN))
  );
  if (stuNoHdr) {
    studentNoCol = stuNoHdr.colIndex;
    used.add(studentNoCol);
  } else {
    const stuNoContent = profiles.find(
      (p) =>
        !used.has(p.colIndex) &&
        !p.isPhoneCol &&
        !p.isSequential1ToN &&
        !ROW_INDEX_HDR.test(p.normHeader) &&
        p.digitRatio >= 0.8 &&
        (p.vals.length <= 2 || p.uniqueRatio >= 0.85)
    );
    if (stuNoContent) {
      studentNoCol = stuNoContent.colIndex;
      used.add(studentNoCol);
    }
  }

  // 4. Class / Label detection
  let labelCol = -1;
  const labelHdr = profiles.find(
    (p) => !used.has(p.colIndex) && !p.isPhoneCol && LABEL_HDR.test(p.normHeader)
  );
  if (labelHdr) {
    labelCol = labelHdr.colIndex;
    used.add(labelCol);
  } else {
    const labelContent = profiles.find(
      (p) => !used.has(p.colIndex) && !p.isPhoneCol && p.classCodeRatio >= 0.7
    );
    if (labelContent) {
      labelCol = labelContent.colIndex;
      used.add(labelCol);
    }
  }

  return { confidence, nameMode, firstNameCol, lastNameCol, studentNoCol, labelCol };
}
