export interface ColumnProfile {
  colIndex: number;
  normHeader: string;
  vals: string[];
  alphaRatio: number;
  multiWordRatio: number;
  singleWordRatio: number;
  uniqueRatio: number;
  digitRatio: number;
  isSequential1ToN: boolean;
  classCodeRatio: number;
  isPhoneCol: boolean;
  isDateOrEmailCol: boolean;
}

const ENUM_STOPWORDS = new Set([
  'erkek', 'kiz', 'e', 'k', 'var', 'yok', 'aktif', 'pasif',
  'evet', 'hayir', 'tamam', 'geldi', 'gelmedi', 'izinli', 'raporlu'
]);

const ALPHA_NAME_RX = /^[A-Za-zÇĞİÖŞÜçğıöşü]+(?:\s+[A-Za-zÇĞİÖŞÜçğıöşü'.-]+)*$/;
const DIGIT_ID_RX = /^\d{1,11}$/;
const PHONE_VAL_RX = /^(?:\+?90|0)?\s*5\d{2}[\s\-()]?\d{3}[\s\-()]?\d{2}[\s\-()]?\d{2}$/;
const DATE_VAL_RX = /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/;
const CLASS_CODE_RX =
  /^(?:\d{1,2}\s*[-/ ]?\s*[A-Za-zÇĞİÖŞÜçğıöşü]|[A-Za-zÇĞİÖŞÜçğıöşü]{1,5}\s*[-/ ]?\s*\d{1,2}(?:[-/]\d{1,2})*)$/;

const PHONE_HDR = /\b(tel|telefon|gsm|cep|phone|veli)\b/;

export function normalizeTurkishHeader(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function isLikelyHeaderRow(row: string[], startCol: number, endCol: number): boolean {
  let nonEmpty = 0;
  let textLike = 0;
  for (let c = startCol; c <= endCol; c++) {
    const val = String(row[c] ?? '').trim();
    if (!val) continue;
    nonEmpty++;
    if (!DIGIT_ID_RX.test(val) && !PHONE_VAL_RX.test(val) && val.length <= 32) {
      textLike++;
    }
  }
  return nonEmpty > 0 && textLike === nonEmpty;
}

export function profileColumn(
  grid: string[][],
  colIndex: number,
  dataStart: number,
  dataEnd: number,
  headerRow: string[] | null,
  selectedRows?: Set<number>
): ColumnProfile | null {
  const hasFilter = Boolean(selectedRows && selectedRows.size > 0);
  const vals: string[] = [];
  for (let r = dataStart; r <= dataEnd && vals.length < 30; r++) {
    if (hasFilter && !selectedRows!.has(r)) continue;
    const v = String((grid[r] || [])[colIndex] ?? '').trim();
    if (v) vals.push(v);
  }
  if (!vals.length) return null;

  const normHeader = headerRow ? normalizeTurkishHeader(String(headerRow[colIndex] ?? '')) : '';
  const total = vals.length;

  let alphaCount = 0;
  let multiWordCount = 0;
  let singleWordCount = 0;
  let digitCount = 0;
  let phoneCount = 0;
  let dateOrEmailCount = 0;
  let classCodeCount = 0;
  const uniqueSet = new Set<string>();

  for (const v of vals) {
    const normVal = normalizeTurkishHeader(v);
    uniqueSet.add(normVal);
    if (PHONE_VAL_RX.test(v)) phoneCount++;
    if (DATE_VAL_RX.test(v) || v.includes('@')) dateOrEmailCount++;
    if (DIGIT_ID_RX.test(v) && !PHONE_VAL_RX.test(v)) digitCount++;
    if (CLASS_CODE_RX.test(v)) classCodeCount++;
    if (ALPHA_NAME_RX.test(v) && v.length >= 2 && !ENUM_STOPWORDS.has(normVal)) {
      alphaCount++;
      const wordCount = v.split(/\s+/).filter(Boolean).length;
      if (wordCount >= 2) multiWordCount++;
      else singleWordCount++;
    }
  }

  const isSequential1ToN =
    total >= 3 && vals.every((v, idx) => DIGIT_ID_RX.test(v) && Number.parseInt(v, 10) === idx + 1);

  return {
    colIndex,
    normHeader,
    vals,
    alphaRatio: alphaCount / total,
    multiWordRatio: alphaCount > 0 ? multiWordCount / alphaCount : 0,
    singleWordRatio: alphaCount > 0 ? singleWordCount / alphaCount : 0,
    uniqueRatio: uniqueSet.size / total,
    digitRatio: digitCount / total,
    isSequential1ToN,
    classCodeRatio: classCodeCount / total,
    isPhoneCol: PHONE_HDR.test(normHeader) || phoneCount / total >= 0.6,
    isDateOrEmailCol: dateOrEmailCount / total >= 0.6
  };
}

export function isNameLikeProfile(p: ColumnProfile): boolean {
  if (p.isPhoneCol || p.isDateOrEmailCol || p.classCodeRatio >= 0.5) return false;
  if (p.alphaRatio < 0.75) return false;
  return p.vals.length <= 2 || p.uniqueRatio >= 0.5;
}
