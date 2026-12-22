import { createHmac } from 'node:crypto';
import { expect, test } from 'vitest';
import { latestSubscription, readSubscriptionEvent } from '../../services/plus/paddle-events';

const secret = 'sandbox-fixture';
const now = Date.parse('2026-12-22T09:00:00Z');

function event(status: string, time = now, price = 'pri_plus') {
  const body = JSON.stringify({
    event_type: 'subscription.updated', occurred_at: new Date(time).toISOString(),
    data: { id: 'sub_example', status, items: [{ price: { id: price } }] }
  });
  const ts = String(Math.floor(now / 1000));
  const h1 = createHmac('sha256', secret).update(ts + ':' + body).digest('hex');
  return { body, signature: 'ts=' + ts + ';h1=' + h1 };
}

test('üyelik yalnız doğrulanmış ve uygun fiyat kimlikli olayla açılır', () => {
  const { body, signature } = event('active');
  expect(readSubscriptionEvent(body, signature, secret, 'pri_plus', now)?.active).toBe(true);
  expect(readSubscriptionEvent(body + ' ', signature, secret, 'pri_plus', now)).toBeUndefined();
  expect(readSubscriptionEvent(body, signature, secret, 'pri_plus', now + 6000)).toBeUndefined();
  expect(readSubscriptionEvent(body, signature, secret, 'pri_other', now)?.active).toBe(false);
});

test('eski etkinleştirme olayı iptal edilen üyeliği tekrar açmaz', () => {
  const older = event('active', now - 1000);
  const newer = event('canceled');
  const olderState = readSubscriptionEvent(older.body, older.signature, secret, 'pri_plus', now)!;
  const newerState = readSubscriptionEvent(newer.body, newer.signature, secret, 'pri_plus', now)!;
  expect(latestSubscription(newerState, olderState).active).toBe(false);
  expect(latestSubscription(olderState, newerState).active).toBe(false);
});
