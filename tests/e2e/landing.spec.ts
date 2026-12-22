import { test, expect } from '@playwright/test';
import { openSampleBook } from './sample-book';

test('giriş ekranı telefonda kaydırma gerektirmez', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ücretsiz, hızlı, eyoklama.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Giriş Yap' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ana Ekrana Ekle' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  expect(overflow).toBeLessThanOrEqual(2);
});

test('kurumsal destek formu profilden açılır ve Escape ile kapanır', async ({ page }) => {
  await openSampleBook(page);
  await page.getByRole('button', { name: 'Profil' }).click();
  await page.getByRole('button', { name: /Kurumsal kurulum ve destek/ }).click();
  const dialog = page.locator('#quoteDialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#quoteNameInput')).toBeVisible();
  await expect(page.locator('#quotePhoneInput')).toBeVisible();
  await expect(page.getByRole('button', { name: /Beni Arayın/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('hızlı menü kartı büyütmez ve önceki dersi kopyalar', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openSampleBook(page);
  const menu = page.locator('#topNavActions');
  await expect(menu.locator('button:visible')).toHaveCount(3);
  await expect(menu).toHaveText('');
  const card = page.locator('[data-action="open-take-attendance"]');
  const before = await card.boundingBox();
  await page.getByRole('button', {name:'8-A hızlı yoklama'}).click();
  const popup = page.getByRole('dialog', {name:'8-A hızlı yoklama'});
  await expect(popup.getByRole('button')).toHaveCount(4);
  expect(await card.boundingBox()).toEqual(before);
  await popup.getByRole('button', { name: 'Tümü var' }).click();
  await expect(popup.getByRole('button', { name: 'Eminim' })).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(popup).toBeHidden();
  await page.locator('.quick-trigger').click();
  await expect(popup.getByRole('button', { name: 'Tümü var' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(popup).toBeHidden();
  let writes = 0;
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
  });
  await page.route('**/sheets.googleapis.com/**', route => {
    if (route.request().method() === 'PUT') writes++;
    return route.fulfill({json:{}});
  });
  await page.locator('.quick-trigger').click();
  await popup.getByText('Tümü var').click();
  await expect(popup.getByRole('button', { name: 'Eminim' })).toBeVisible();
  await expect(popup.getByRole('button')).toHaveCount(4);
  expect(writes).toBe(0);
  await expect(card).toHaveCSS('filter', 'none');
  await expect(page.locator('.student-tap-row')).toHaveCount(0);
  await popup.getByText('Önceki dersi kopyala').click();
  await popup.getByText('Eminim').dblclick();
  await expect(popup).toBeHidden();
  expect(writes).toBe(1);
  await expect(card).toBeVisible();
  await expect(page.locator('.student-tap-row')).toHaveCount(0);
  await card.click();
  await expect(page.locator('#homeSearch')).toHaveCount(0);
  await expect(page.locator('[data-action="take-copy-previous"]')).toHaveCount(0);
  await page.locator('[data-action="take-toggle-more-menu"]').click();
  await page.getByText('Önceki dersi kopyala').click();
  await expect(page.locator('.take-more-dropdown')).toHaveCount(0);
});

test('izin ekranında dakika ve gün ayrı seçilir', async ({page}) => {
  await openSampleBook(page);
  await page.locator('#topHistoryBtn').click();
  await page.locator('[data-step="excused"]').click();
  await page.locator('[data-action="excused-toggle-student"]').click();
  await page.locator('[data-action="excused-confirm-students"]').click();
  await expect(page.locator('#leaveMinutes')).toHaveCount(0);
  await page.getByRole('button', {name:'Dakika', exact:true}).click();
  await expect(page.locator('#leaveMinutes')).toHaveValue('15');
  await page.getByRole('button', {name:'5 dakika artır'}).click();
  await expect(page.locator('#leaveMinutes')).toHaveValue('20');
  await expect(page.locator('[data-action="excused-confirm-days"]')).toHaveCount(0);
});

test('idareci telefonu ücretsiz defterde Hocalar ve Erişim ekranındadır', async ({page}) => {
  await page.route('**/drive/v3/**', route => route.fulfill({json:{permissions:[]}}));
  await openSampleBook(page);
  await page.locator('#topSettingsBtn').click();
  await page.locator('[data-action="settings-open-advanced"]').click();
  await page.locator('[data-action="settings-open-teachers"]').click();
  await expect(page.locator('[data-action="settings-teacher-start-add"]')).toBeVisible();
  await page.locator('.manager-phone summary').click();
  const phone = page.getByLabel('WhatsApp numarası');
  await expect(phone).toBeVisible();
  await page.route('**/sheets.googleapis.com/**', route => route.fulfill({json:{}}));
  const saved = page.waitForRequest(request =>
    request.method() === 'PUT' && request.url().includes('/spreadsheets/sample/values/')
  );
  await phone.fill('0532 000 00 00');
  await page.locator('[data-action="save-manager"]').click();
  const request = await saved;
  expect(request.postData()).toContain('905320000000');
  await expect(page.locator('.manager-phone summary')).toContainText('•••• 0000');
});
