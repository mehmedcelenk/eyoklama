import { createHmac } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';

const port = process.env.EYOKLAMA_PLUS_TEST_PORT;

async function applyMembership(request: APIRequestContext, status: 'active' | 'canceled', time: number) {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({
    event_type: 'subscription.updated', occurred_at: new Date(time).toISOString(),
    data: {
      id: 'sub_eyoklamatest', status,
      items: [{ price: { id: 'pri_eyoklama_test' } }]
    }
  });
  const signature = createHmac('sha256', 'eyoklama-test-webhook').update(timestamp + ':' + body).digest('hex');
  const response = await request.post(`http://127.0.0.1:${port}/plus/paddle-test`, {
    data: body,
    headers: { 'Content-Type': 'application/json', 'Paddle-Signature': `ts=${timestamp};h1=${signature}` }
  });
  expect(response.status()).toBe(200);
}

test('İBKK test üyeliği açılınca asistan gelir, iptal edilince sınıflar kalır', async ({ page, request }) => {
  test.skip(!port, 'Plus test sunucusu bu koşuda kapalı');
  const activation = Date.now();

  await page.goto('/demo/plus-test');
  await expect(page.locator('#homeLists')).toBeVisible();
  await expect(page.locator('#plus-question')).toHaveCount(0);

  await applyMembership(request, 'active', activation);
  await page.reload();
  const suggestion = page.getByRole('button', { name: 'Bu hafta en çok kim gelmedi?' });
  await suggestion.click();
  await expect(page.locator('#plus-answer')).toContainText('En çok gelmeyenler');
  await page.getByText('Bildirim denemesi', { exact: true }).click();
  const status = page.locator('#plus-test-notice-status');
  const send = page.getByRole('button', { name: 'Test bildirimi oluştur' });
  const check = page.getByRole('button', { name: 'Durumu kontrol et' });
  await check.click();
  await expect(status).toHaveText('Henüz örnek bildirim yok.');
  await send.click();
  await expect(status).toHaveText('Örnek bildirim kuyruğa alındı.');
  await send.click();
  await expect(status).toHaveText('Bu bildirim daha önce işlendi.');
  await check.click();
  await expect(status).toHaveText('Örnek bildirim kuyruğa alındı.');

  await applyMembership(request, 'canceled', activation + 1);
  await check.click();
  await expect(status).toHaveText('Bu defterin Plus üyeliği kapalı.');
  await page.getByRole('textbox', { name: 'Sorun' }).fill('Bu hafta en çok kim gelmedi?');
  await page.getByRole('button', { name: 'Soruyu gönder', exact: true }).click();
  await expect(page.locator('#plus-answer')).toContainText('Bu defterin Plus üyeliği kapalı.');
  await applyMembership(request, 'active', activation);
  await page.reload();
  await expect(page.locator('#homeLists')).toBeVisible();
  await expect(page.locator('#plus-question')).toHaveCount(0);
});
