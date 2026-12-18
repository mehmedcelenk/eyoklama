import { test, expect } from '@playwright/test';

test('demo hesaba dokunmaz, aramadan kopyalama izinle çalışır', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const requests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('google') && !request.url().includes('localhost')) requests.push(request.url());
  });
  await page.goto('/demo');
  await expect(page.locator('#homeSearch')).toBeVisible();
  await expect(page.locator('[data-action="open-take-attendance"]')).toHaveCount(3);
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
  await page.locator('[data-step="report-period"]').click();
  await page.locator('[data-preset="today"]').click();
  await page.locator('[data-group-id="sample-1"]').click();
  const dialog = page.getByRole('dialog');
  for (const format of ['class-pdf', 'day-pdf', 'pdf', 'word', 'csv']) {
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
    await expect(page.getByText('Bugün · 9-A · 2 ders')).toBeVisible();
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
  await expect(dialog.locator('tbody tr')).toHaveCount(127);
  await expect(dialog.locator('table')).toHaveCount(3);
  expect(await page.locator('body').getAttribute('data-shared')).toBeNull();
  await dialog.getByText('Paylaş').click();
  await expect(page.locator('body')).toHaveAttribute('data-shared', 'application/pdf %PDF');
  await page.keyboard.press('Escape');
  await expect(page.getByText('Hangi sınıfın boş listesi?')).toBeVisible();
});
