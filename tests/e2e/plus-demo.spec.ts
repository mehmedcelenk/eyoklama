import { expect, test } from '@playwright/test';

for (const width of [390, 1280]) test(`(${width}px) Plus demosunda örnek deftere sorup klasik sınıf ekranına geçilebilir`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await page.goto('/demo/plus');
  const notebookName = page.getByText(/^Demo · İBKK eYoklama$/i);
  const nav = page.locator('#topNavActions');
  const aiButton = page.getByRole('button', { name: 'AI görünümü', includeHidden: true });
  const menuBtn = page.locator('#topMenuBtn');
  const composer = page.locator('#plus-question-form');
  const welcomeHeading = page.locator('.plus-welcome h1');
  await expect(notebookName).toHaveCount(1);
  await expect(notebookName).toBeVisible();
  await expect(menuBtn).toBeVisible();
  await expect(page.locator('#topBrandLogo')).toBeHidden();
  await expect(nav).toBeHidden();
  await expect(aiButton).toBeHidden();
  await expect(welcomeHeading).toBeVisible();
  const initialGreeting = (await welcomeHeading.textContent())?.trim() || '';
  expect(initialGreeting.length).toBeGreaterThan(2);
  await expect(composer).toBeInViewport({ ratio: 1 });
  const formBox = await composer.boundingBox();
  expect(formBox!.y + formBox!.height).toBeGreaterThan(820);

  // Suggestions stacked vertically and right-aligned
  const sugButtons = page.locator('.plus-suggestions button');
  await expect(sugButtons).toHaveCount(3);
  const box0 = await sugButtons.nth(0).boundingBox();
  const box1 = await sugButtons.nth(1).boundingBox();
  expect(box1!.y).toBeGreaterThan(box0!.y + box0!.height - 1);
  expect(Math.abs((box0!.x + box0!.width) - (box1!.x + box1!.width))).toBeLessThanOrEqual(2);

  await page.getByRole('button', { name: 'Bu hafta en çok kim gelmedi?' }).click();
  await expect(page.locator('.plus-suggestions')).toBeHidden();
  await expect(page.locator('.plus-msg-user').first()).toBeVisible();
  await expect(page.locator('#plus-answer')).toContainText('En çok gelmeyenler');
  await page.getByRole('textbox', { name: 'Sorun' }).fill('Bugün sil');
  await page.getByRole('button', { name: 'Soruyu gönder', exact: true }).click();
  await expect(page.locator('#plus-answer')).toContainText('Bu soruyu yanıtlayamadım.');

  await menuBtn.click();
  await expect(page.locator('#plusMenuPanel .plus-menu-icon svg')).toHaveCount(6);
  await page.getByRole('button', { name: 'Klasik görünüm' }).click();
  await expect(page.locator('#homeLists')).toBeVisible();
  await expect(page.locator('#topBrandLogo')).toBeVisible();
  await expect(menuBtn).toBeHidden();
  await expect(nav.locator('button:visible')).toHaveCount(3);

  await page.locator('#homeLists [data-action="open-take-attendance"]').first().click();
  await expect(page.locator('.student-tap-row').first()).toBeVisible();
  await page.locator('#topBackBtn').click();
  await page.getByRole('button', { name: 'AI görünümü' }).click();
  await expect(composer).toBeVisible();
  await expect(nav).toBeHidden();
  await expect(page.locator('#plus-answer')).toContainText('En çok gelmeyenler');

  await menuBtn.click();
  await page.getByRole('button', { name: 'İzinli Ver' }).click();
  await expect(page.locator('#historyPage')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Kimler izinli?' })).toBeVisible();
  await expect(nav).toBeVisible();
  await expect(page.locator('#topBackBtn')).toBeVisible();
  await page.locator('#topBackBtn').click();
  await page.locator('#topBackBtn').click();
  await expect(composer).toBeVisible();
  await expect(nav).toBeHidden();
  await expect(page.locator('#plus-answer')).toContainText('En çok gelmeyenler');

  await menuBtn.click();
  await page.getByRole('button', { name: 'Yeni sohbet' }).click();
  await expect(welcomeHeading).toBeVisible();
  const nextGreeting = (await welcomeHeading.textContent())?.trim() || '';
  expect(nextGreeting).not.toBe(initialGreeting);
  await expect(page.locator('#plus-answer')).toBeEmpty();

  await page.goto('/demo');
  await expect(page.locator('#homeLists')).toBeVisible();
  await expect(page.locator('#plus-question')).toHaveCount(0);
  await page.getByRole('button', { name: 'AI görünümü' }).click();
  await expect(page.locator('#plus-question')).toBeVisible();
});
