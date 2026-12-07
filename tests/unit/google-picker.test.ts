import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  GOOGLE_SHEET_MIME,
  XLSX_MIME,
  openGooglePicker,
  resetPickerLoaderCache
} from '../../src/data/google/picker';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  resetPickerLoaderCache();
  delete window.google;
  delete window.gapi;
});

function setupMockPicker(pickedDoc?: { id?: string; name?: string; mimeType?: string }, cancel = false) {
  const viewCalls = {
    mimeTypes: '',
    ownedByMe: undefined as boolean | undefined,
    query: '',
    includeFolders: undefined as boolean | undefined,
    mode: ''
  };

  class MockDocsView {
    setMimeTypes(m: string) {
      viewCalls.mimeTypes = m;
      return this;
    }
    setOwnedByMe(o: boolean) {
      viewCalls.ownedByMe = o;
      return this;
    }
    setQuery(q: string) {
      viewCalls.query = q;
      return this;
    }
    setIncludeFolders(inc: boolean) {
      viewCalls.includeFolders = inc;
      return this;
    }
    setMode(mode: string) {
      viewCalls.mode = mode;
      return this;
    }
  }

  let registeredCallback: ((data: { action: string; docs?: Array<{ id?: string; name?: string; mimeType?: string }> }) => void) | null = null;

  class MockPickerBuilder {
    setOAuthToken() { return this; }
    setDeveloperKey() { return this; }
    setAppId() { return this; }
    setLocale() { return this; }
    setTitle() { return this; }
    addView() { return this; }
    setCallback(cb: typeof registeredCallback) {
      registeredCallback = cb;
      return this;
    }
    build() {
      return {
        setVisible: () => {
          if (cancel) {
            registeredCallback?.({ action: 'cancel' });
          } else if (pickedDoc) {
            registeredCallback?.({ action: 'picked', docs: [pickedDoc] });
          }
        }
      };
    }
  }

  window.google = {
    accounts: { oauth2: { initTokenClient: vi.fn() } },
    picker: {
      Action: { PICKED: 'picked', CANCEL: 'cancel' },
      ViewId: { SPREADSHEETS: 'spreadsheets', DOCS: 'docs' },
      DocsViewMode: { LIST: 'list', GRID: 'grid' },
      DocsView: MockDocsView as unknown as NonNullable<Window['google']>['picker'] extends { DocsView: infer D } ? D : never,
      PickerBuilder: MockPickerBuilder as unknown as NonNullable<Window['google']>['picker'] extends { PickerBuilder: infer P } ? P : never
    }
  };

  return viewCalls;
}

describe('Google Picker (picker.ts)', () => {
  it('Rejects when VITE_GOOGLE_API_KEY or VITE_GOOGLE_APP_ID is missing', async () => {
    vi.stubEnv('VITE_GOOGLE_API_KEY', '');
    vi.stubEnv('VITE_GOOGLE_APP_ID', '');
    await expect(openGooglePicker('tok', 'connect-notebook')).rejects.toThrow('VITE_GOOGLE_API_KEY');
  });

  it('Configures connect-notebook mode with Shared-with-me (ownedByMe=false) and eYoklama query', async () => {
    vi.stubEnv('VITE_GOOGLE_API_KEY', 'key-123');
    vi.stubEnv('VITE_GOOGLE_APP_ID', '987654');
    const viewCalls = setupMockPicker({
      id: 'sheet-shared-1',
      name: 'eYoklama — Atatürk Lisesi',
      mimeType: GOOGLE_SHEET_MIME
    });

    const result = await openGooglePicker('tok', 'connect-notebook');
    expect(viewCalls.mode).toBe('list');
    expect(viewCalls.mimeTypes).toBe(GOOGLE_SHEET_MIME);
    expect(viewCalls.ownedByMe).toBe(false);
    expect(viewCalls.query).toBe('eYoklama');
    expect(result).toEqual({
      id: 'sheet-shared-1',
      name: 'eYoklama — Atatürk Lisesi',
      mimeType: GOOGLE_SHEET_MIME
    });
  });

  it('Returns null when user cancels the picker', async () => {
    vi.stubEnv('VITE_GOOGLE_API_KEY', 'key-123');
    vi.stubEnv('VITE_GOOGLE_APP_ID', '987654');
    setupMockPicker(undefined, true);

    await expect(openGooglePicker('tok', 'select-source')).resolves.toBeNull();
  });

  it('Allows picking an .xlsx file in select-source mode for automatic temporary conversion (Phase 2E)', async () => {
    vi.stubEnv('VITE_GOOGLE_API_KEY', 'key-123');
    vi.stubEnv('VITE_GOOGLE_APP_ID', '987654');
    setupMockPicker({
      id: 'xlsx-file-1',
      name: 'Okul_Listesi.xlsx',
      mimeType: XLSX_MIME
    });

    await expect(openGooglePicker('tok', 'select-source')).resolves.toEqual({
      id: 'xlsx-file-1',
      name: 'Okul_Listesi.xlsx',
      mimeType: XLSX_MIME
    });
  });
});
