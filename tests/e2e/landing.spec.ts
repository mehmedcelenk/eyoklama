import { test, expect } from '@playwright/test';

test.describe('Single-Screen Welcome & Quote Dialog', () => {
  test('fits on mobile 390x844 with zero vertical scroll and opens/closes quote dialog', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /Google altyapılı, basit yoklama aracı/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Google ile Giriş Yap/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Ana Ekrana Ekle/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Kurumsal Teklif Al/i })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    expect(overflow).toBeLessThanOrEqual(2);

    await page.getByRole('button', { name: /Kurumsal Teklif Al/i }).click();
    const dialog = page.locator('#quoteDialog');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#quoteWhatsappLink')).toHaveAttribute('href', /wa\.me/);
    await expect(page.locator('#quoteEmailLink')).toHaveAttribute('href', /^mailto:/);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
