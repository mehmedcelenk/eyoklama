import { SHEETS_API_BASE } from './sheets-matrix';

const key = 'eyoklama.last';
export const cancelledHeader = 'İPTAL · ';

export function accountEmail(email: string) {
  return email.trim().toLowerCase();
}

function lookup(email: string) {
  return { metadataKey: key, metadataValue: accountEmail(email), visibility: 'PROJECT', locationType: 'COLUMN' };
}

// Her defterde öğretmen başına tek işaret tutulur. İptal, bir önceki kayda geri gitmez.
export function markLastAttendance(email: string, sheetId: number, column: number) {
  const location = { dimensionRange: { sheetId, dimension: 'COLUMNS', startIndex: column, endIndex: column + 1 } };
  const replace = (filter: object) => ({
    deleteDeveloperMetadata: { dataFilter: { developerMetadataLookup: filter } }
  });
  return [
    replace(lookup(email)),
    replace({ metadataKey: key, visibility: 'PROJECT', metadataLocation: location, locationMatchingStrategy: 'EXACT_LOCATION' }),
    { createDeveloperMetadata: { developerMetadata: {
      metadataKey: key, metadataValue: accountEmail(email), visibility: 'PROJECT', location
    } } }
  ];
}

type Marker = {
  metadataId: number;
  metadataKey: string;
  metadataValue: string;
  location: { dimensionRange?: {sheetId: number; startIndex: number; endIndex: number; dimension: string} };
};

interface Target {
  id: number;
  sheetId: number;
  header: string;
  marks: string[];
  email: string;
  file: string;
}

async function request(token: string, file: string, path: string, body: object) {
  const response = await fetch(SHEETS_API_BASE + '/' + encodeURIComponent(file) + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error('Google Sheets işlemi doğrulanamadı. Defteri yenileyin.');
  return response.json() as Promise<unknown>;
}

function filter(email: string, id: number) {
  return { developerMetadataLookup: { ...lookup(email), metadataId: id } };
}

export async function findLastAttendance(token: string, file: string, email: string): Promise<Target | null> {
  if (!accountEmail(email)) return null;
  const found = await request(token, file, '/developerMetadata:search', {
    dataFilters: [{ developerMetadataLookup: lookup(email) }]
  }) as { matchedDeveloperMetadata?: {developerMetadata: Marker}[] };
  const matches = found.matchedDeveloperMetadata || [];
  if (matches.length !== 1) return null;
  const marker = matches[0]!.developerMetadata;
  const column = marker.location.dimensionRange;
  if (marker.metadataKey !== key || marker.metadataValue !== accountEmail(email)) return null;
  if (!column || column.dimension !== 'COLUMNS' || column.startIndex < 3 || column.endIndex !== column.startIndex + 1) return null;

  const result = await request(token, file, '/values:batchGetByDataFilter', {
    dataFilters: [filter(email, marker.metadataId)], majorDimension: 'COLUMNS', valueRenderOption: 'FORMULA'
  }) as {valueRanges?: {valueRange: {values?: string[][]}}[]};
  if (result.valueRanges?.length !== 1) return null;
  const values = result.valueRanges[0]?.valueRange.values;
  if (values?.length !== 1) return null;
  const [header, ...marks] = values[0]!;
  if (!header || header.startsWith(cancelledHeader) || !marks.length) return null;
  if (marks.some(mark => !['+', '-', 'i', ''].includes(mark))) return null;
  return { id: marker.metadataId, sheetId: column.sheetId, header, marks, email: accountEmail(email), file };
}

export async function cancelLastAttendance(token: string, target: Target) {
  const latest = await findLastAttendance(token, target.file, target.email);
  if (!latest || latest.id !== target.id || latest.sheetId !== target.sheetId ||
      latest.header !== target.header || latest.marks.join('|') !== target.marks.join('|')) {
    throw new Error('Yoklama değişti. İptal edilmedi.');
  }
  // Sütun silinmez. Boş işaretler Sheets özetine katılmaz, diğer derslerin konumu korunur.
  const result = await request(token, target.file, '/values:batchUpdateByDataFilter', {
    valueInputOption: 'RAW',
    data: [{
      dataFilter: filter(target.email, target.id),
      majorDimension: 'COLUMNS',
      values: [[cancelledHeader + target.header, ...target.marks.map(() => '')]]
    }]
  }) as { totalUpdatedColumns?: number };
  if (result.totalUpdatedColumns !== 1) throw new Error('İptal doğrulanamadı. Defteri yenileyin.');
}
