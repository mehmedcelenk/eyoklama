import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  discoverNotebooks,
  getNotebookDriveInfo,
  listNotebookPermissions,
  removeNotebookPermission,
  shareNotebookWithEmail,
  tagNotebookAppProperties,
  trashDriveFile
} from '../../src/data/google/drive';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Google Drive Discovery & Sharing (drive.ts)', () => {
  it('discoverNotebooks queries files with appProperties eyoklama=true and maps capabilities', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        files: [
          {
            id: 'nb-1',
            name: 'eYoklama — Merkez Lisesi',
            ownedByMe: true,
            capabilities: { canEdit: true }
          },
          {
            id: 'nb-2',
            name: 'eYoklama — Vekil Okul',
            ownedByMe: false,
            capabilities: { canEdit: false }
          }
        ]
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    const notebooks = await discoverNotebooks('token-abc');
    expect(notebooks).toEqual([
      { fileId: 'nb-1', name: 'eYoklama — Merkez Lisesi', ownedByMe: true, canEdit: true },
      { fileId: 'nb-2', name: 'eYoklama — Vekil Okul', ownedByMe: false, canEdit: false }
    ]);

    const calledUrl = new URL(fetchMock.mock.calls[0]?.[0] as string);
    expect(calledUrl.searchParams.get('q')).toContain("appProperties has { key='eyoklama' and value='true' }");
  });

  it('discoverNotebooks follows nextPageToken across paginated Drive responses and deduplicates', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          nextPageToken: 'page-2',
          files: [
            { id: 'nb-1', name: 'eYoklama — A', ownedByMe: true, capabilities: { canEdit: true } }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          files: [
            { id: 'nb-1', name: 'eYoklama — A', ownedByMe: true, capabilities: { canEdit: true } },
            { id: 'nb-2', name: 'eYoklama — B', ownedByMe: false, capabilities: { canEdit: true } }
          ]
        })
      });
    vi.stubGlobal('fetch', fetchMock);

    const notebooks = await discoverNotebooks('token-abc');
    expect(notebooks.map((n) => n.fileId)).toEqual(['nb-1', 'nb-2']);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondUrl = new URL(fetchMock.mock.calls[1]?.[0] as string);
    expect(secondUrl.searchParams.get('pageToken')).toBe('page-2');
  });

  it('getNotebookDriveInfo fetches single file metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'nb-99',
        name: 'eYoklama — Fen Lisesi',
        ownedByMe: false,
        capabilities: { canEdit: true }
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    const info = await getNotebookDriveInfo('token-abc', 'nb-99');
    expect(info).toEqual({
      fileId: 'nb-99',
      name: 'eYoklama — Fen Lisesi',
      ownedByMe: false,
      canEdit: true
    });
  });

  it('tagNotebookAppProperties sends PATCH request with appProperties.eyoklama=true', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    await tagNotebookAppProperties('token-abc', 'file-123');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://www.googleapis.com/drive/v3/files/file-123',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ appProperties: { eyoklama: 'true' } })
      })
    );
  });

  it('shareNotebookWithEmail creates writer (Düzenleyen) and reader (Görüntüleyici) permissions', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 'perm-1',
        emailAddress: 'hoca@okul.edu.tr',
        displayName: 'Ayşe Hoca',
        role: 'writer'
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    const perm = await shareNotebookWithEmail('token-abc', 'file-123', ' hoca@okul.edu.tr ', 'writer');
    expect(perm).toEqual({
      id: 'perm-1',
      emailAddress: 'hoca@okul.edu.tr',
      displayName: 'Ayşe Hoca',
      role: 'writer'
    });

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body).toEqual({
      type: 'user',
      role: 'writer',
      emailAddress: 'hoca@okul.edu.tr'
    });
  });

  it('shareNotebookWithEmail rejects invalid email addresses before calling API', async () => {
    await expect(shareNotebookWithEmail('token-abc', 'file-123', 'gecersiz-eposta', 'reader')).rejects.toThrow(
      'Geçerli bir e-posta'
    );
  });

  it('listNotebookPermissions and removeNotebookPermission manage Drive access', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          permissions: [
            { id: 'p-owner', emailAddress: 'mudur@okul.edu.tr', role: 'owner' },
            { id: 'p-reader', emailAddress: 'mufettis@okul.edu.tr', role: 'reader' }
          ]
        })
      })
      .mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const list = await listNotebookPermissions('token-abc', 'file-123');
    expect(list).toHaveLength(2);
    expect(list[1]?.role).toBe('reader');

    await removeNotebookPermission('token-abc', 'file-123', 'p-reader');
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://www.googleapis.com/drive/v3/files/file-123/permissions/p-reader',
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('trashDriveFile moves a Drive file to trash with { trashed: true }', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);

    await trashDriveFile('token-abc', 'file-trash-1');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://www.googleapis.com/drive/v3/files/file-trash-1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ trashed: true })
      })
    );
  });
});
