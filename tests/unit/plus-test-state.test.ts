import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { openTestState } from '../../services/plus/test-state';

test('üyelik, soru kotası ve tekil bildirim sunucu yeniden açılsa da korunur', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'eyoklama-state-'));
  try {
    const path = join(folder, 'state.json');
    const original = await openTestState(path);
    await original.setSubscription(() => ({ subscriptionId: 'sub_test', occurredAt: 100, active: true }));
    const reservations = await Promise.all(Array.from({ length: 6 }, () => original.reserveQuestion('2026-12-22')));
    expect(reservations.filter(Boolean)).toHaveLength(5);
    expect(await Promise.all([
      original.queueNotice('notice-1'), original.queueNotice('notice-1')
    ])).toEqual(['queued', 'duplicate']);

    const restarted = await openTestState(path);
    expect(restarted.subscription()).toEqual({ subscriptionId: 'sub_test', occurredAt: 100, active: true });
    expect(await restarted.reserveQuestion('2026-12-22')).toBe(false);
    expect(await restarted.queueNotice('notice-1')).toBe('duplicate');
    expect(await restarted.reserveQuestion('2026-12-23')).toBe(true);
    await restarted.setSubscription(current => ({ ...current!, occurredAt: 200, active: false }));
    expect((await openTestState(path)).subscription()?.active).toBe(false);

    await writeFile(path, '{"questions":null}');
    await expect(openTestState(path)).rejects.toThrow('Invalid Plus test state');
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
