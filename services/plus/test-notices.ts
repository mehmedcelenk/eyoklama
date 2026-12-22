import type { NoticeResult } from './gateway';
import type { openTestState } from './test-state';

type State = Pick<Awaited<ReturnType<typeof openTestState>>, 'queueNotice' | 'receipt' | 'saveReceipt'>;

export async function submitTestNotice(
  state: State, key: string, send?: () => Promise<string>
): Promise<NoticeResult> {
  const claim = await state.queueNotice(key);
  if (!send) return claim;

  if (claim === 'duplicate') return state.receipt(key) ? 'duplicate' : 'unconfirmed';
  try {
    const messageId = await send();
    await state.saveReceipt(key, messageId);
    return 'submitted';
  } catch {
    // A response can be lost after Meta accepts a message. The saved claim prevents a repeat.
    return 'unconfirmed';
  }
}
