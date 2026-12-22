import { expect, test } from '@playwright/test';
import type { FeatureContext } from '../../src/data/models/types';

test('hesap A çıkışı sonrası hesap B önceki hesabın defterini, hocasını ve yerel verisini görmez', async ({ page }) => {
  await page.route('**/drive/v3/**', (route) => {
    const auth = route.request().headers()['authorization'] || '';
    const url = route.request().url();
    if (url.includes('/permissions')) {
      return route.fulfill({
        json: {
          permissions: [
            {
              id: 'p-a',
              emailAddress: auth.includes('token-a') ? 'gizli-hoca-a@okul.edu.tr' : 'hoca-b@okul.edu.tr',
              role: 'writer'
            }
          ]
        }
      });
    }
    return route.fulfill({
      json: {
        files: auth.includes('token-a')
          ? [{ id: 'nb-a', name: 'eYoklama — Gizli Defter A', ownedByMe: true, capabilities: { canEdit: true } }]
          : [{ id: 'nb-b', name: 'eYoklama — Defter B', ownedByMe: true, capabilities: { canEdit: true } }]
      }
    });
  });

  await page.route('**/sheets.googleapis.com/**', (route) => {
    const url = route.request().url();
    const isA = url.includes('/spreadsheets/nb-a');
    return route.fulfill({
      json: {
        spreadsheetId: isA ? 'nb-a' : 'nb-b',
        properties: { title: isA ? 'eYoklama — Gizli Defter A' : 'eYoklama — Defter B' },
        sheets: [
          {
            properties: { sheetId: 200, title: isA ? 'Gizli Sınıf A' : 'Sınıf B' },
            developerMetadata: [{ metadataKey: 'yoklamaId', metadataValue: isA ? 'yok_a' : 'yok_b' }],
            data: [
              {
                rowData: [
                  { values: [{ formattedValue: 'ÖğrenciNo' }, { formattedValue: 'İsimler' }, { formattedValue: 'Durum' }] },
                  { values: [{ formattedValue: '101' }, { formattedValue: isA ? 'Öğrenci A' : 'Öğrenci B' }, { formattedValue: 'aktif' }] }
                ]
              }
            ]
          }
        ]
      }
    });
  });

  await page.goto('/');
  await page.evaluate(async () => {
    localStorage.setItem('eyoklama_seen_patterns_v1', JSON.stringify(['101::Pazartesi']));
    localStorage.setItem('eyoklama_v4_starred_groups', JSON.stringify(['yok_a']));
    localStorage.setItem('eyoklama_v4_active_notebook_id', 'nb-a');
    const path = '/src/app/bootstrap.ts';
    const { context }: { context: FeatureContext } = await import(path);
    context.setState({
      session: {
        isAuthenticated: true,
        userId: 'user-a',
        displayName: 'Hesap A',
        email: 'a@okul.edu.tr',
        accessToken: 'token-a',
        currentTab: 'classes'
      },
      classes: {
        activeNotebookId: 'nb-a',
        notebooks: [{ fileId: 'nb-a', name: 'eYoklama — Gizli Defter A', ownedByMe: true, canEdit: true }],
        groups: [
          {
            yoklamaId: 'yok_a',
            sheetId: 200,
            name: 'Gizli Sınıf A',
            students: [{ studentNo: '101', fullName: 'Öğrenci A', status: 'aktif' }]
          }
        ],
        starredIds: ['yok_a']
      }
    });
    document.getElementById('loginView')?.classList.add('hidden');
    document.getElementById('appView')?.classList.remove('hidden');
    await context.refresh();
  });

  await expect(page.getByText('Gizli Sınıf A')).toBeVisible();

  // Open Settings -> Hocalar ve Erişim to populate sharing state with Account A's teacher
  await page.locator('#topSettingsBtn').click();
  await page.locator('[data-action="settings-open-advanced"]').click();
  await page.locator('[data-action="settings-open-teachers"]').click();
  await expect(page.getByText('gizli-hoca-a@okul.edu.tr')).toBeVisible();

  // Return to settings main and log out (auto-confirm dialog)
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#topBackBtn').click();
  await page.locator('#topBackBtn').click();
  await page.locator('[data-action="settings-logout"]').click();
  await expect(page.locator('#loginView')).toBeVisible();

  // Verify localStorage cleared Account A preferences and never stored accessToken
  const storageAfterLogout = await page.evaluate(() => ({
    cachedSession: localStorage.getItem('eyoklama_cached_google_session'),
    connected: localStorage.getItem('eyoklama_v4_connected_notebooks'),
    activeNb: localStorage.getItem('eyoklama_v4_active_notebook_id'),
    starred: localStorage.getItem('eyoklama_v4_starred_groups'),
    seenPatterns: localStorage.getItem('eyoklama_seen_patterns_v1')
  }));
  expect(storageAfterLogout).toEqual({
    cachedSession: null,
    connected: null,
    activeNb: null,
    starred: null,
    seenPatterns: null
  });

  // Sign in as Account B and load notebooks from Drive
  await page.evaluate(async () => {
    const bootPath = '/src/app/bootstrap.ts';
    const connectPath = '/src/features/classes/notebook-connect.ts';
    const { context }: { context: FeatureContext } = await import(bootPath);
    const { discoverAndLoadInitialNotebooks } = await import(connectPath);
    context.setState({
      session: {
        isAuthenticated: true,
        userId: 'user-b',
        displayName: 'Hesap B',
        email: 'b@okul.edu.tr',
        accessToken: 'token-b',
        currentTab: 'classes'
      }
    });
    document.getElementById('loginView')?.classList.add('hidden');
    document.getElementById('appView')?.classList.remove('hidden');
    context.navigate('classes');
    await discoverAndLoadInitialNotebooks(context);
  });

  await expect(page.getByText('Sınıf B')).toBeVisible();
  await expect(page.getByText('Gizli Sınıf A')).toHaveCount(0);
  await expect(page.getByText('gizli-hoca-a@okul.edu.tr')).toHaveCount(0);
});

test('çevrimdışı ve yanıt kaybında seçimler korunur, tekrar deneme ikinci sütun üretmez', async ({ page }) => {
  let writeAttempts = 0;
  let verifyGets = 0;
  let writtenHeader = '';

  await page.route('**/sheets.googleapis.com/**', async (route) => {
    const req = route.request();
    if (req.method() === 'POST' && req.url().includes(':batchUpdate')) {
      writeAttempts++;
      const body = JSON.parse(req.postData() || '{}') as {
        requests?: Array<{ updateCells?: { rows?: Array<{ values?: Array<{ userEnteredValue?: { stringValue?: string } }> }> } }>;
      };
      writtenHeader = body.requests?.[0]?.updateCells?.rows?.[0]?.values?.[0]?.userEnteredValue?.stringValue || '';
      // Simulate server committed the column, then network response dropped
      return route.abort('failed');
    }
    if (req.method() === 'GET' && req.url().includes('/values/')) {
      verifyGets++;
      return route.fulfill({
        json: {
          values: [[writtenHeader, '+']]
        }
      });
    }
    return route.fulfill({ json: {} });
  });

  await page.goto('/');
  await page.evaluate(async () => {
    const path = '/src/app/bootstrap.ts';
    const { context }: { context: FeatureContext } = await import(path);
    context.setState({
      session: {
        isAuthenticated: true,
        userId: 'u-1',
        displayName: 'Test Hoca',
        email: 'hoca@okul.edu.tr',
        accessToken: 'token-1',
        currentTab: 'classes'
      },
      classes: {
        activeNotebookId: 'sample-nb',
        notebooks: [{ fileId: 'sample-nb', name: 'eYoklama — Test', ownedByMe: true, canEdit: true }],
        groups: [
          {
            yoklamaId: 'yok_8a',
            sheetId: 200,
            name: '8-A',
            students: [{ studentNo: '101', fullName: 'Ada Yılmaz', status: 'aktif' }],
            sessionHeaders: [],
            sessionColumns: []
          }
        ]
      }
    });
    document.getElementById('loginView')?.classList.add('hidden');
    document.getElementById('appView')?.classList.remove('hidden');
    await context.refresh();
  });

  // Open class, mark Ada present (+), confirm date
  await page.locator('[data-action="open-take-attendance"]').click();
  await page.locator('[data-action="tap-student-mark"]').click();
  await expect(page.locator('.student-mark-pill')).toHaveText('+');
  await page.locator('[data-action="take-confirm-date"]').click();

  // 1) Offline save attempt: preserves mark, never queues offline
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
  });
  await page.locator('[data-action="submit-take-attendance"]').click();
  await page.locator('[data-action="submit-take-attendance"]').click();

  await expect(page.getByRole('alert').getByText('İnternet bağlantınız yok. Yoklamanız henüz kaydedilmedi.')).toBeVisible();
  await expect(page.getByRole('alert').getByText('Açık sekme kapanırsa kaydedilmemiş işaretlemeler kaybolur.')).toBeVisible();
  await expect(page.locator('.student-mark-pill')).toHaveText('+');
  expect(await page.evaluate(() => localStorage.getItem('eyoklama_v4_offline_queue'))).toBeNull();
  expect(writeAttempts).toBe(0);

  // 2) Back online, retry save -> response drops after commit
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
  });
  await page.locator('[data-action="retry-take-attendance"]').click();
  await expect(page.getByRole('alert').getByText(/Kayıt doğrulanamadı/)).toBeVisible();
  expect(writeAttempts).toBe(1);

  // 3) Retry again -> verifies via GET, finds column, ZERO duplicate POST!
  await page.locator('[data-action="retry-take-attendance"]').click();
  await expect(page.locator('[data-action="open-take-attendance"]')).toBeVisible();
  expect(verifyGets).toBe(1);
  expect(writeAttempts).toBe(1);
});

test('eski bekleyen kuyruk yalnız eşleşen hesap için kurtarılır, belirsiz ve başka hesap kayıtları korunur', async ({ page }) => {
  await page.route('**/sheets.googleapis.com/**', (route) => {
    if (route.request().method() === 'GET' && route.request().url().includes('/values/')) {
      return route.fulfill({ json: { values: [] } });
    }
    return route.fulfill({ json: {} });
  });

  await page.goto('/');
  await page.evaluate(async () => {
    localStorage.setItem(
      'eyoklama_v4_offline_queue',
      JSON.stringify([
        {
          id: 'mine-1',
          spreadsheetId: 'sample-nb',
          yoklamaId: 'yok_8a',
          sheetId: 200,
          groupName: '8-A',
          headerTitle: '22.11.2026 · 09:15',
          takenAtIso: '2026-11-22T09:15:00.000Z',
          teacherNote: 'Test Hoca',
          teacherEmail: 'hoca@okul.edu.tr',
          marksByStudentNo: { '101': '+' },
          createdAtMs: 1000
        },
        {
          id: 'unknown-owner',
          spreadsheetId: 'sample-nb',
          yoklamaId: 'yok_8a',
          sheetId: 200,
          groupName: '8-A',
          headerTitle: '21.11.2026 · 09:15',
          takenAtIso: '2026-11-21T09:15:00.000Z',
          teacherNote: 'Bilinmiyor',
          marksByStudentNo: { '101': '-' },
          createdAtMs: 900
        },
        {
          id: 'other-account',
          spreadsheetId: 'sample-nb',
          yoklamaId: 'yok_8a',
          sheetId: 200,
          groupName: '8-A',
          headerTitle: '20.11.2026 · 09:15',
          takenAtIso: '2026-11-20T09:15:00.000Z',
          teacherNote: 'Başka Hoca',
          teacherEmail: 'baska@okul.edu.tr',
          marksByStudentNo: { '101': '+' },
          createdAtMs: 800
        }
      ])
    );

    const path = '/src/app/bootstrap.ts';
    const { context }: { context: FeatureContext } = await import(path);
    context.setState({
      session: {
        isAuthenticated: true,
        userId: 'u-1',
        displayName: 'Test Hoca',
        email: 'hoca@okul.edu.tr',
        accessToken: 'token-1',
        currentTab: 'classes'
      },
      classes: {
        activeNotebookId: 'sample-nb',
        notebooks: [{ fileId: 'sample-nb', name: 'eYoklama — Test', ownedByMe: true, canEdit: true }],
        groups: [
          {
            yoklamaId: 'yok_8a',
            sheetId: 200,
            name: '8-A',
            students: [{ studentNo: '101', fullName: 'Ada Yılmaz', status: 'aktif' }],
            sessionHeaders: [],
            sessionColumns: []
          }
        ]
      }
    });
    document.getElementById('loginView')?.classList.add('hidden');
    document.getElementById('appView')?.classList.remove('hidden');
    await context.refresh();
  });

  await expect(page.getByText('hesabınıza ait 1 bekleyen kayıt bulundu')).toBeVisible();
  await page.locator('[data-action="recover-legacy-queue"]').click();
  await expect(page.getByText('hesabınıza ait 1 bekleyen kayıt bulundu')).toHaveCount(0);

  const remainingIds = await page.evaluate(() => {
    const raw = localStorage.getItem('eyoklama_v4_offline_queue');
    return raw ? (JSON.parse(raw) as Array<{ id: string }>).map((i) => i.id) : [];
  });
  expect(remainingIds).toEqual(['unknown-owner', 'other-account']);
});
