import { createHmac } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readMetaDeliveries } from '../../services/plus/meta-delivery';
import { openTestState } from '../../services/plus/test-state';

function statusEvent(status: string, timestamp: string, phone = '123', recipient = '15550100101') {
  const body = Buffer.from(JSON.stringify({
    object: 'whatsapp_business_account',
    entry: [{ changes: [{ field: 'messages', value: {
      metadata: { phone_number_id: phone },
      statuses: [{ id: 'wamid.example', status, timestamp, recipient_id: recipient }]
    } }] }]
  }));
  const header = 'sha256=' + createHmac('sha256', 'fixture-secret').update(body).digest('hex');
  return { body, header };
}

test('validates Meta notification body and accepts only the configured sender and recipient', () => {
  const { body, header } = statusEvent('delivered', '1234');
  const read = (raw: Buffer, signature: string) => readMetaDeliveries(raw, signature, 'fixture-secret', '123', '15550100101');
  expect(read(body, header)).toEqual([{ id: 'wamid.example', status: 'delivered', at: 1234 }]);
  expect(read(Buffer.concat([body, Buffer.from(' ')]), header)).toBeNull();
  for (const other of [statusEvent('delivered', '1234', '456'), statusEvent('failed', '1234', '123', '15550100202')]) {
    expect(read(other.body, other.header)).toEqual([]);
  }
});

test('handles an early webhook followed by the receipt and never downgrades a delivered message', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'eyoklama-meta-delivery-'));
  try {
    const path = join(dir, 'state.json');
    const state = await openTestState(path);
    await state.queueNotice('key');
    await state.recordDeliveries([{ id: 'wamid.example', status: 'delivered', at: 4567 }]);
    await state.saveReceipt('key', 'wamid.example');
    await state.recordDeliveries([{ id: 'wamid.example', status: 'sent', at: 1234 }]);
    await state.recordDeliveries([{ id: 'wamid.example', status: 'failed', at: 7890 }]);
    expect((await openTestState(path)).noticeStatus('key')).toBe('delivered');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
