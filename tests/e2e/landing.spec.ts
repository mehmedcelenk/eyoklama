import { test, expect } from '@playwright/test';

test.describe('Single-Screen Welcome & Quote Dialog', () => {
  test('fits on mobile 390x844 with zero vertical scroll and opens/closes quote dialog', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /Google altyapılı, basit yoklama aracı/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Google ile Giriş Yap/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Ana Ekrana Ekle/i })).toBeVisible();
    const quoteBtn = page.getByRole('button', { name: /Okul veya kurs için mi/i });
    await expect(quoteBtn).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(overflow).toBeLessThanOrEqual(2);

    await quoteBtn.click();
    const dialog = page.locator('#quoteDialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#quoteNameInput')).toBeVisible();
    await expect(page.locator('#quotePhoneInput')).toBeVisible();
    await expect(page.getByRole('button', { name: /Beni Arayın/i })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
