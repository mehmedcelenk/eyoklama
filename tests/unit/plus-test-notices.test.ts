import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { submitTestNotice } from '../../services/plus/test-notices';
import { openTestState } from '../../services/plus/test-state';

test('stores Meta acknowledgement and never resends a claimed notice, even after restart', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'eyoklama-test-notices-'));
  try {
    const path = join(folder, 'notices.json');
    const state = await openTestState(path);
    const send = vi.fn(async () => 'wamid.test');
    expect(await submitTestNotice(state, 'confirmed', send)).toBe('submitted');
    expect(state.receipt('confirmed')).toBe('wamid.test');

    const lostResponse = vi.fn(async () => { throw new Error('connection lost'); });
    expect(await submitTestNotice(state, 'unconfirmed', lostResponse)).toBe('unconfirmed');
    const restarted = await openTestState(path);
    expect(restarted.receipt('confirmed')).toBe('wamid.test');
    expect(await submitTestNotice(restarted, 'confirmed', send)).toBe('duplicate');
    expect(await submitTestNotice(restarted, 'unconfirmed', send)).toBe('unconfirmed');
    expect(send).toHaveBeenCalledTimes(1);
    expect(lostResponse).toHaveBeenCalledTimes(1);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
