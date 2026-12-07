/**
 * Filtered Google Picker Integration (Source Sheet & Shared eYoklama Notebook Picker)
 * Thin Operator & Reporting Architecture — Phase 2B
 */

export type PickerMode = 'connect-notebook' | 'select-source';

export interface PickedDriveFile {
  id: string;
  name: string;
  mimeType: string;
}

interface PickerDoc {
  id?: string;
  name?: string;
  mimeType?: string;
}

interface PickerCallbackData {
  action?: string;
  docs?: PickerDoc[];
}

interface DocsViewInstance {
  setMimeTypes(mimeTypes: string): DocsViewInstance;
  setOwnedByMe(owned: boolean): DocsViewInstance;
  setQuery(query: string): DocsViewInstance;
  setIncludeFolders(include: boolean): DocsViewInstance;
  setMode?(mode: string): DocsViewInstance;
}

interface PickerBuilderInstance {
  setOAuthToken(token: string): PickerBuilderInstance;
  setDeveloperKey(apiKey: string): PickerBuilderInstance;
  setAppId(appId: string): PickerBuilderInstance;
  setLocale(locale: string): PickerBuilderInstance;
  setTitle(title: string): PickerBuilderInstance;
  addView(view: DocsViewInstance): PickerBuilderInstance;
  setCallback(cb: (data: PickerCallbackData) => void): PickerBuilderInstance;
  build(): { setVisible(visible: boolean): void };
}

interface GooglePickerNamespace {
  Action: { PICKED: string; CANCEL: string };
  ViewId: { SPREADSHEETS: string; DOCS: string };
  DocsViewMode?: { LIST: string; GRID: string };
  DocsView: new (viewId?: string) => DocsViewInstance;
  PickerBuilder: new () => PickerBuilderInstance;
}

declare global {
  interface GoogleWindowNamespace {
    picker?: GooglePickerNamespace;
  }
  interface Window {
    gapi?: {
      load(api: string, callback: () => void): void;
    };
  }
}

export const GOOGLE_SHEET_MIME = 'application/vnd.google-apps.spreadsheet';
export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

let pickerScriptPromise: Promise<void> | null = null;

/**
 * Dynamically loads Google API script and initializes the `picker` module if not already present.
 */
export function ensureGooglePickerLoaded(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Tarayıcı ortamı bulunamadı.'));
  }
  if (window.google?.picker) {
    return Promise.resolve();
  }
  if (pickerScriptPromise) {
    return pickerScriptPromise;
  }

  pickerScriptPromise = new Promise<void>((resolve, reject) => {
    const initPicker = (): void => {
      if (window.google?.picker) {
        resolve();
        return;
      }
      if (!window.gapi?.load) {
        pickerScriptPromise = null;
        reject(new Error('Google Picker servisi başlatılamadı.'));
        return;
      }
      window.gapi.load('picker', () => {
        if (window.google?.picker) {
          resolve();
        } else {
          pickerScriptPromise = null;
          reject(new Error('Google Picker modülü yüklenemedi.'));
        }
      });
    };

    if (window.gapi?.load) {
      initPicker();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.addEventListener('load', initPicker);
    script.addEventListener('error', () => {
      pickerScriptPromise = null;
      reject(new Error('Google Picker betiği yüklenemedi. İnternet bağlantınızı kontrol edin.'));
    });
    document.head.appendChild(script);
  });

  return pickerScriptPromise;
}

/**
 * Resets internal picker loader cache (useful in tests).
 */
export function resetPickerLoaderCache(): void {
  pickerScriptPromise = null;
}

/**
 * Opens filtered Google Picker modal:
 * - 'connect-notebook': Opens in "Shared with me" (`setOwnedByMe(false)`) with `eYoklama` query and Google Spreadsheets filter.
 * - 'select-source': Opens Google Spreadsheets (and detects `.xlsx` selection to provide clear Turkish guidance).
 */
export async function openGooglePicker(
  accessToken: string,
  mode: PickerMode
): Promise<PickedDriveFile | null> {
  const apiKey = import.meta.env.VITE_GOOGLE_API_KEY as string | undefined;
  const appId = import.meta.env.VITE_GOOGLE_APP_ID as string | undefined;

  if (!apiKey || apiKey.startsWith('your-') || !appId || appId.startsWith('your-')) {
    throw new Error('Google Picker ayarları (VITE_GOOGLE_API_KEY / VITE_GOOGLE_APP_ID) eksik.');
  }

  await ensureGooglePickerLoaded();
  const pickerNs = window.google?.picker;
  if (!pickerNs) {
    throw new Error('Google Picker hazır değil.');
  }

  return new Promise<PickedDriveFile | null>((resolve, reject) => {
    try {
      const view = new pickerNs.DocsView(pickerNs.ViewId.SPREADSHEETS);
      if (pickerNs.DocsViewMode?.LIST && typeof view.setMode === 'function') {
        view.setMode(pickerNs.DocsViewMode.LIST);
      }
      if (mode === 'connect-notebook') {
        view.setMimeTypes(GOOGLE_SHEET_MIME);
        view.setOwnedByMe(false);
        view.setQuery('eYoklama');
      } else {
        view.setMimeTypes(`${GOOGLE_SHEET_MIME},${XLSX_MIME}`);
      }

      const builder = new pickerNs.PickerBuilder()
        .setOAuthToken(accessToken)
        .setDeveloperKey(apiKey)
        .setAppId(appId)
        .setLocale('tr')
        .setTitle(
          mode === 'connect-notebook'
            ? 'Paylaşılan eYoklama Defterini Seçin'
            : 'Kaynak Google E-Tablosunu Seçin'
        )
        .addView(view)
        .setCallback((data: PickerCallbackData) => {
          if (data.action === pickerNs.Action.PICKED) {
            const doc = data.docs?.[0];
            if (!doc?.id) {
              resolve(null);
              return;
            }
            const mimeType = doc.mimeType || GOOGLE_SHEET_MIME;
            resolve({
              id: doc.id,
              name: doc.name || 'Adsız E-Tablo',
              mimeType
            });
          } else if (data.action === pickerNs.Action.CANCEL) {
            resolve(null);
          }
        });

      builder.build().setVisible(true);
    } catch {
      reject(new Error('Google dosya seçici açılamadı.'));
    }
  });
}
