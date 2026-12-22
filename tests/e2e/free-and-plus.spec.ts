import { test, expect } from '@playwright/test';
import { openSampleBook } from './sample-book';

const VIEWPORTS = [
  { name: 'dar telefon', width: 390, height: 844 },
  { name: 'geniş masaüstü', width: 1280, height: 800 }
];

for (const vp of VIEWPORTS) {
  test(`klasik giriş, ücretsiz akış, SSS ve Ek hizmetler (${vp.name})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openSampleBook(page);

    // Classic home screen & 3-icon top bar remain untouched (including in pilot mode)
    await expect(page.locator('#topNavActions button:visible')).toHaveCount(3);
    await expect(page.locator('#homeLists')).toBeVisible();
    await expect(page.locator('[data-action="open-take-attendance"]')).toBeVisible();
    await expect(page.locator('#homeSearch')).toBeVisible();
    await expect(page.locator('[data-plus-workspace="true"]')).toHaveCount(0);

    // Devamsızlık & Veli Bilgilendir: no locked bulk buttons, individual draft works
    await page.locator('#topHistoryBtn').click();
    await page.locator('[data-step="cat-absence"]').click();
    await page.locator('[data-step="absences"]').click();
    await expect(page.locator('[data-action="absence-wa-student"]')).toHaveCount(1);
    await expect(page.locator('[data-action="parent-notify-bulk-locked"]')).toHaveCount(0);

    await page.locator('#topBackBtn').click();
    await page.locator('[data-step="parent-notify"]').click();
    await expect(page.getByText('Hangi öğrencinin velisi?')).toBeVisible();
    await expect(page.getByText('Toplu Bilgilendir')).toHaveCount(0);
    await page.locator('[data-action="parent-pick-student"]').first().click();
    await page.locator('[data-action="parent-pick-period"]').first().click();
    await page.locator('[data-action="parent-pick-style"]').first().click();
    await expect(page.getByRole('button', { name: /Velinin WhatsApp’ını Aç/ })).toBeVisible();

    // Profil: Ek hizmetler + 5 FAQ questions + universal back
    await page.locator('#topSettingsBtn').click();
    await expect(page.getByRole('button', { name: /Ek hizmetler/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Sıkça Sorulan Sorular/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Kurumsal kurulum ve destek/ })).toBeVisible();

    await page.locator('[data-action="settings-open-plus-services"]').click();
    await expect(page.locator('.brand-title')).toHaveText('Ek hizmetler');
    await expect(page.locator('#settingsPage').getByText('Türkçe AI Asistanı', { exact: true })).toBeVisible();
    await page.locator('#topBackBtn').click();
    await expect(page.locator('.brand-title')).toHaveText('Profil');

    await page.locator('[data-action="settings-open-faq"]').click();
    await expect(page.locator('.brand-title')).toHaveText('Sıkça Sorulan Sorular');
    for (const q of [
      'Verilerim nerede tutuluyor?',
      'Google hesabıma ne kadar erişiyorsunuz?',
      'Uygulamayı kullanmayı bırakırsam kayıtlarıma ne olur?',
      'İnternet kesilirse ne olur?',
      'AI öğrenci bilgilerimi görüyor mu?'
    ]) {
      await expect(page.getByText(q)).toBeVisible();
    }
    await page.locator('#topBackBtn').click();
    await expect(page.locator('.brand-title')).toHaveText('Profil');

    // Return to classic home via top bar
    await page.locator('#topClassesBtn').click();
    await expect(page.locator('#homeLists')).toBeVisible();

    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflowX).toBeLessThanOrEqual(2);
  });
}
