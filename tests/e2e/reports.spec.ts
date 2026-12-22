import { test, expect } from '@playwright/test';

test('demo hesaba dokunmaz, aramadan kopyalama izinle çalışır', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const requests: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== new URL(baseURL!).origin) requests.push(request.url());
  });
  await page.goto('/demo');
  await expect(page.locator('#homeSearch')).toBeVisible();
  await expect(page.locator('[data-action="open-take-attendance"]')).toHaveCount(9);
  expect(await page.evaluate(() => localStorage instanceof Storage)).toBe(false);
  await page.fill('#homeSearch', 'kopyala');
  const today = page.locator('[data-action="history-copy-today-absent"]');
  const icon = page.locator('.copy-whatsapp:visible');
  await expect(icon).toHaveCount(0);
  const before = await today.boundingBox();
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new Error('denied'); }
    } });
  });
  await today.click();
  await expect(page.locator('#toast')).toContainText('Kopyalanamadı');
  await expect(icon).toHaveCount(0);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { document.body.dataset.copied = text; }
    } });
  });
  await today.click();
  await expect(icon).toHaveCount(1);
  expect(await today.boundingBox()).toEqual(before);
  await expect(icon).toHaveAttribute('href', 'https://wa.me/?text=%20');
  await expect(page.locator('body')).toHaveAttribute('data-copied', /1002 · Muhammed/);
  await expect(page.locator('body')).not.toHaveAttribute('data-copied', /1004 ·/);
  await page.locator('[data-action="history-copy-weekly-admin"]').click();
  await expect(icon).toHaveCount(1);
  await expect(page.locator('body')).toHaveAttribute('data-copied', /Haftalık Yoklama Özeti/);
  expect(requests).toEqual([]);
  expect(page.context().pages()).toHaveLength(1);
});

test('rapor dosyası önce açılır, kapatınca sınıf ve dönem korunur', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const downloads: string[] = [];
  page.on('download', file => downloads.push(file.suggestedFilename()));
  await page.goto('/demo');
  await page.locator('#topHistoryBtn').click();
  await page.locator('[data-step="cat-export"]').click();
  const dialog = page.getByRole('dialog');
  for (const [purpose, format] of [['absence', 'class-pdf'], ['days', 'day-pdf'], ['grid', 'pdf'], ['grid', 'word'], ['grid', 'csv']]) {
    await page.locator('[data-step="report-purpose"]').click();
    await page.locator('[data-action="history-report-purpose"][data-step="' + purpose + '"]').click();
    await page.locator('[data-preset="today"]').click();
    await page.locator('[data-group-id="sample-1"]').click();
    await page.locator('[data-format="' + format + '"]').click();
    await expect(dialog).toBeVisible({ timeout: 12000 });
    await expect(dialog).toContainText('1002 · Muhammed');
    await expect(dialog).not.toContainText('1088 ·');
    expect(downloads).toEqual([]);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(360);
    if (format === 'csv') {
      const download = page.waitForEvent('download');
      await dialog.getByText('İndir').click();
      expect((await download).suggestedFilename()).toMatch(/\.csv$/);
    }
    await dialog.getByLabel('Kapat').click();
    await expect(page.getByText('Bugün · Sınıf 1 · 2 ders')).toBeVisible();
    for (let level = 0; level < 4; level++) await page.locator('#topBackBtn').click();
  }
});

test('boş liste yalnız aktif öğrencileri gösterir ve paylaşma kullanıcıyı bekler', async ({ page }) => {
  await page.goto('/demo');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true });
    Object.defineProperty(navigator, 'share', { value: async ({ files }: ShareData) => {
      const file = files![0]!;
      document.body.dataset.shared = file.type + ' ' + await file.slice(0, 4).text();
    } });
  });
  await page.locator('#topHistoryBtn').click();
  await page.locator('[data-step="cat-export"]').click();
  await page.locator('[data-step="blank-class"]').click();
  await page.locator('[data-group-id="all"]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 12000 });
  await expect(dialog.locator('tbody tr')).toHaveCount(9 * 11);
  await expect(dialog).not.toContainText('1012 ·');
  await expect(dialog.locator('table')).toHaveCount(9);
  expect(await page.locator('body').getAttribute('data-shared')).toBeNull();
  await dialog.getByText('Paylaş').click();
  await expect(page.locator('body')).toHaveAttribute('data-shared', 'application/pdf %PDF');
  await page.keyboard.press('Escape');
  await expect(page.getByText('Hangi sınıfın boş listesi?')).toBeVisible();
});

test('demo sorusu örnek defterden yanıtlanır, geri dönünce klasik liste açılır', async ({ page }) => {
  await page.goto('/demo');
  const input = page.locator('#homeSearch');
  await input.fill('Bugün kim gelmedi?');
  const results = page.locator('.global-search-results');
  await expect(results).toContainText('Gelmeyenler');
  await expect(results).toContainText('1002 · Muhammed');
  await input.fill('Bugün hava nasıl?');
  await page.getByRole('button', {name: /Son 7 gün katılım/}).click();
  await expect(results).toContainText('Katılım %');
  await page.locator('#topBackBtn').click();
  await expect(input).toHaveValue('');
  await expect(page.locator('#homeLists')).toBeVisible();
});

test('örnek izin Google isteği çıkarmadan görünür ve uyarı temizliği geçmişi silmez', async ({ page }) => {
  await page.goto('/demo');
  const googleRequests: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).hostname.endsWith('.googleapis.com')) googleRequests.push(request.url());
  });
  await page.locator('#topHistoryBtn').click();
  await page.locator('[data-step="excused"]').click();
  await page.locator('[data-action="excused-toggle-student"][data-student-no="1001"]').click();
  await page.locator('[data-action="excused-confirm-students"]').click();
  await page.locator('[data-action="excused-confirm-days"]').click();
  await page.getByRole('button', { name: 'Bugün' }).click();
  await page.getByText(/Şu an izinli/).click();
  await expect(page.locator('details[open] li').filter({ hasText: 'İpek Örnek' })).toBeVisible();
  expect(googleRequests).toEqual([]);
  await page.locator('#topBackBtn').click();
  await page.locator('[data-step="cat-absence"]').click();
  await page.locator('[data-step="patterns"]').click();
  await page.getByRole('button', { name: 'Tümünü temizle' }).click();
  await expect(page.getByText('Yeni uyarı yok.')).toBeVisible();
  await page.locator('#topBackBtn').click();
  await page.locator('[data-step="past"]').click();
  const period = page.locator('[aria-label="Yoklama dönemi"]');
  await period.getByRole('button', { name: 'Hafta' }).click();
  await expect(period.getByRole('button', { name: 'Hafta' })).toHaveAttribute('aria-pressed', 'true');
  await period.getByRole('button', { name: 'Ay' }).click();
  await expect(period.getByRole('button', { name: 'Ay' })).toHaveAttribute('aria-pressed', 'true');
  await period.getByRole('button', { name: 'Gün' }).click();
  await expect(period.getByRole('button', { name: 'Gün' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.history-item').first()).toBeVisible();
});
