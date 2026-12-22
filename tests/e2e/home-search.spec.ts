import { test, expect } from '@playwright/test';
import { openSampleBook } from './sample-book';

test('arama sınıf ve işlem satırlarını açar, geri ile listeye döner', async ({page}) => {
  await page.setViewportSize({width: 360, height: 740});
  await openSampleBook(page);
  const input = page.getByRole('searchbox', {name:'Yoklama veya işlem ara'});
  await input.fill('8a');
  await expect(page.locator('.brand-title')).toHaveText('Arama');
  await expect(page.getByRole('button', {name:'8-A hızlı yoklama'})).toBeVisible();
  await input.fill('Ada');
  await expect(page.getByText('Yoklama veya işlem bulunamadı.')).toBeVisible();
  await page.locator('#topBackBtn').click();
  await expect(input).toHaveValue('');
  await input.fill('pdf');
  await page.getByRole('button', {name:'Rapor al'}).click();
  await expect(page.locator('.brand-title')).toHaveText('Rapor al');
  await page.locator('#topClassesBtn').click();
  await expect(page.locator('#classesPage #homeSearch')).toBeVisible();
  await input.fill('siralama');
  await page.getByRole('button', {name:/Yoklama Tercihleri/}).click();
  await expect(page.getByText('Öğrenci Sıralaması')).toBeVisible();
});

test('iptal sadece doğrulanmış hesabın son sütununu onaydan sonra günceller', async ({page}) => {
  await openSampleBook(page);
  await page.evaluate(async () => {
    const path = '/src/app/bootstrap.ts';
    const {context} = await import(path);
    context.setState({session:{accessToken:'sample-token',email:'teacher@example.org'}});
  });
  await page.route('**/oauth2/v3/userinfo', route => route.fulfill({json:{sub:'sample',email:'teacher@example.org'}}));
  let writes = 0;
  const header = '16.12.2026 · 09:15 · Deneme';
  await page.route('**/sheets.googleapis.com/**', async route => {
    const url = route.request().url();
    if (url.endsWith('developerMetadata:search')) {
      return route.fulfill({json:{matchedDeveloperMetadata:[{developerMetadata:{
        metadataKey:'eyoklama.last',metadataValue:'teacher@example.org',metadataId:41,
        location:{dimensionRange:{sheetId:1,dimension:'COLUMNS',startIndex:3,endIndex:4}}
      }}]}});
    }
    if (url.endsWith('values:batchGetByDataFilter')) {
      return route.fulfill({json:{valueRanges:[{valueRange:{values:[[header,'+']]}}]}});
    }
    if (url.endsWith('values:batchUpdateByDataFilter')) {
      const body = route.request().postDataJSON();
      expect(body.data[0].dataFilter.developerMetadataLookup.metadataId).toBe(41);
      expect(body.data[0].values).toEqual([['İPTAL · '+header,'']]);
      writes++;
      return route.fulfill({json:{totalUpdatedColumns:1}});
    }
    if (url.includes('values:batchGet')) return route.fulfill({json:{valueRanges:[{values:[['No','Ad','Durum','İPTAL · '+header]]}]}});
    return route.fulfill({json:{sheets:[{properties:{sheetId:1,title:'8-A'}}]}});
  });
  await page.locator('#topHistoryBtn').click();
  const cancel = page.getByRole('button', {name:/Son aldığım yoklamayı iptal et/});
  await cancel.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('8-A · '+header);
  await dialog.getByText('Vazgeç').click();
  expect(writes).toBe(0);
  await cancel.click();
  await dialog.getByText('Yoklamayı iptal et', {exact:true}).click();
  await expect.poll(() => writes).toBe(1);
  await expect(page.locator('#toast')).toContainText('iptal edildi');
});
