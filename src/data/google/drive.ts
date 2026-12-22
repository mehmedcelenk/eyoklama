/**
 * Google Drive API Integration (Notebook Discovery via appProperties & Permission Sharing)
 * Thin Operator & Reporting Architecture — Phase 2B
 */

import type { ConnectedNotebook, DrivePermissionItem, DriveShareRole } from '../models/types';

const DRIVE_FILES_URL = 'https://www.googleapis.com/drive/v3/files';

interface RawDriveFile {
  id?: string;
  name?: string;
  ownedByMe?: boolean;
  capabilities?: {
    canEdit?: boolean;
  };
  appProperties?: Record<string, string>;
}

interface RawDriveFileListResponse {
  files?: RawDriveFile[];
  nextPageToken?: string;
}

interface RawDrivePermission {
  id?: string;
  emailAddress?: string;
  displayName?: string;
  role?: string;
}

interface RawDrivePermissionsResponse {
  permissions?: RawDrivePermission[];
}

function authHeaders(accessToken: string, json = false): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`
  };
  if (json) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function mapRawFileToNotebook(file: RawDriveFile): ConnectedNotebook {
  if (!file.id) {
    throw new Error('Google Drive dosya kimliği eksik.');
  }
  return {
    fileId: file.id,
    name: file.name || 'eYoklama Defteri',
    ownedByMe: Boolean(file.ownedByMe),
    canEdit: file.capabilities?.canEdit ?? Boolean(file.ownedByMe)
  };
}

/**
 * Discovers all eYoklama notebooks accessible to the user via `drive.file`
 * matching `appProperties has { key='eyoklama' and value='true' }` and `trashed = false`.
 */
export async function discoverNotebooks(accessToken: string): Promise<ConnectedNotebook[]> {
  const byId = new Map<string, ConnectedNotebook>();
  let pageToken = '';

  for (let page = 0; page < 20; page++) {
    const url = new URL(DRIVE_FILES_URL);
    url.searchParams.set(
      'q',
      "trashed = false and mimeType = 'application/vnd.google-apps.spreadsheet' and appProperties has { key='eyoklama' and value='true' }"
    );
    url.searchParams.set('fields', 'nextPageToken,files(id,name,ownedByMe,capabilities(canEdit),appProperties)');
    url.searchParams.set('orderBy', 'modifiedTime desc');
    url.searchParams.set('pageSize', '50');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const response = await fetch(url.toString(), {
      headers: authHeaders(accessToken)
    });

    if (!response.ok) {
      throw new Error('Yoklama defterleri Google Drive üzerinden listelenemedi.');
    }

    const data = (await response.json()) as RawDriveFileListResponse;
    for (const file of data.files || []) {
      if (!file.id || byId.has(file.id)) continue;
      byId.set(file.id, mapRawFileToNotebook(file));
    }

    if (!data.nextPageToken || data.nextPageToken === pageToken) break;
    pageToken = data.nextPageToken;
  }

  return Array.from(byId.values());
}

/**
 * Fetches metadata (`id`, `name`, `ownedByMe`, `capabilities.canEdit`) for a single Drive file.
 */
export async function getNotebookDriveInfo(
  accessToken: string,
  fileId: string
): Promise<ConnectedNotebook> {
  const url = new URL(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`);
  url.searchParams.set('fields', 'id,name,ownedByMe,capabilities(canEdit),appProperties');

  const response = await fetch(url.toString(), {
    headers: authHeaders(accessToken)
  });

  if (!response.ok) {
    throw new Error('Seçilen yoklama defterinin bilgilerine erişilemedi.');
  }

  const file = (await response.json()) as RawDriveFile;
  return mapRawFileToNotebook(file);
}

/**
 * Tags an eYoklama Google Sheet with `appProperties: { eyoklama: 'true' }`
 * so it can be automatically recovered across devices via `discoverNotebooks`.
 */
export async function tagNotebookAppProperties(
  accessToken: string,
  fileId: string
): Promise<void> {
  const url = `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({
      appProperties: {
        eyoklama: 'true'
      }
    })
  });

  if (!response.ok) {
    throw new Error('Yoklama defteri Drive etiketi (appProperties) güncellenemedi.');
  }
}

/**
 * Shares an eYoklama notebook with a teacher (`writer` / Düzenleyen) or read-only staff (`reader` / Görüntüleyici).
 */
export async function shareNotebookWithEmail(
  accessToken: string,
  fileId: string,
  emailAddress: string,
  role: DriveShareRole
): Promise<DrivePermissionItem> {
  const cleanEmail = emailAddress.trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Geçerli bir e-posta adresi girin.');
  }

  const url = new URL(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}/permissions`);
  url.searchParams.set('fields', 'id,emailAddress,displayName,role');
  url.searchParams.set('sendNotificationEmail', 'true');

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({
      type: 'user',
      role,
      emailAddress: cleanEmail
    })
  });

  if (!response.ok) {
    throw new Error(`${cleanEmail} adresine paylaşım yetkisi verilemedi.`);
  }

  const perm = (await response.json()) as RawDrivePermission;
  return {
    id: perm.id || '',
    emailAddress: perm.emailAddress || cleanEmail,
    displayName: perm.displayName,
    role: perm.role || role
  };
}

/**
 * Lists all current user permissions on an eYoklama notebook.
 */
export async function listNotebookPermissions(
  accessToken: string,
  fileId: string
): Promise<DrivePermissionItem[]> {
  const url = new URL(`${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}/permissions`);
  url.searchParams.set('fields', 'permissions(id,emailAddress,displayName,role)');

  const response = await fetch(url.toString(), {
    headers: authHeaders(accessToken)
  });

  if (response.status === 401) {
    throw new Error('Oturum süresi doldu (401). Lütfen oturumu yenileyin.');
  }
  if (!response.ok) {
    throw new Error('Paylaşım listesi alınamadı.');
  }

  const data = (await response.json()) as RawDrivePermissionsResponse;
  return (data.permissions || [])
    .filter((p) => Boolean(p.id))
    .map((p) => ({
      id: p.id as string,
      emailAddress: p.emailAddress || '',
      displayName: p.displayName,
      role: p.role || 'reader'
    }));
}

/**
 * Removes a user's permission from an eYoklama notebook ("Erişimi Kaldır").
 */
export async function removeNotebookPermission(
  accessToken: string,
  fileId: string,
  permissionId: string
): Promise<void> {
  const url = `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}/permissions/${encodeURIComponent(permissionId)}`;
  const response = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(accessToken)
  });

  if (!response.ok) {
    throw new Error('Kullanıcının dosyaya erişimi kaldırılamadı.');
  }
}

/**
 * Creates a temporary converted Google Sheet copy (`mimeType: application/vnd.google-apps.spreadsheet`)
 * from an `.xlsx` file on Google Drive without modifying the original `.xlsx` file (PLAN.md §8 Phase 2E).
 */
export async function createTemporarySheetCopyFromXlsx(
  accessToken: string,
  xlsxFileId: string,
  originalName = 'Kaynak.xlsx'
): Promise<string> {
  const url = new URL(`${DRIVE_FILES_URL}/${encodeURIComponent(xlsxFileId)}/copy`);
  url.searchParams.set('fields', 'id');

  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({
      name: `_eYoklama_Gecici_Okuma_${originalName}`,
      mimeType: 'application/vnd.google-apps.spreadsheet'
    })
  });

  if (!response.ok) {
    throw new Error('Excel (.xlsx) dosyası geçici Google E-Tablosuna dönüştürülemedi.');
  }

  const data = (await response.json()) as { id?: string };
  if (!data.id) {
    throw new Error('Geçici dönüştürülen Google E-Tablosunun kimliği alınamadı.');
  }
  return data.id;
}

/**
 * Permanently deletes a temporary converted Google Sheet copy after reading its tabs/grid.
 */
export async function deleteTemporaryDriveFile(
  accessToken: string,
  tempFileId: string
): Promise<void> {
  const url = `${DRIVE_FILES_URL}/${encodeURIComponent(tempFileId)}`;
  await fetch(url, {
    method: 'DELETE',
    headers: authHeaders(accessToken)
  }).catch(() => {});
}

/**
 * Moves a Google Drive file to trash (`{ trashed: true }`).
 */
export async function trashDriveFile(
  accessToken: string,
  fileId: string
): Promise<void> {
  const url = `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`;
  const response = await fetch(url, {
    method: 'PATCH',
    headers: authHeaders(accessToken, true),
    body: JSON.stringify({ trashed: true })
  });

  if (!response.ok) {
    throw new Error('Dosya Google Drive çöp kutusuna taşınamadı.');
  }
}

/**
 * Executes an async reader callback against a source file:
 * - If `mimeType` is `.xlsx` (`XLSX_MIME`), creates a temporary Google Sheet copy via `files.copy`,
 *   runs `reader(tempSheetId)`, and always cleans up (`DELETE`) the temporary copy in `finally`.
 * - If `mimeType` is already a Google Sheet, runs `reader(sourceFileId)` directly.
 */
export async function withReadableSourceSheet<T>(
  accessToken: string,
  sourceFileId: string,
  sourceMimeType: string | undefined,
  reader: (readableSpreadsheetId: string) => Promise<T>
): Promise<T> {
  const isXlsx =
    sourceMimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    sourceMimeType?.toLowerCase().endsWith('.sheet');

  if (!isXlsx) {
    return await reader(sourceFileId);
  }

  const tempSheetId = await createTemporarySheetCopyFromXlsx(accessToken, sourceFileId);
  try {
    return await reader(tempSheetId);
  } finally {
    await deleteTemporaryDriveFile(accessToken, tempSheetId);
  }
}
