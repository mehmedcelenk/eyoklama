import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { isDeliveryStatus, newestDelivery, type Delivery } from './meta-delivery.ts';
import type { SubscriptionEvent } from './paddle-events';

interface TestState {
  subscription?: SubscriptionEvent;
  questions: { day: string; count: number };
  notices: string[];
  deliveries: Delivery[];
  receipts: { key: string; messageId: string }[];
}

export async function openTestState(file: string) {
  let state = await loadState(file);
  let queue: Promise<void> = Promise.resolve();

  function update<Result>(edit: (draft: TestState) => Result): Promise<Result> {
    const pending = queue.then(async () => {
      const draft = structuredClone(state);
      const result = edit(draft);
      await saveState(file, draft);
      state = draft;
      return result;
    });
    queue = pending.then(() => undefined, () => undefined);
    return pending;
  }

  return {
    subscription: () => structuredClone(state.subscription),
    setSubscription: (apply: (current: SubscriptionEvent | undefined) => SubscriptionEvent) => update(draft => {
      draft.subscription = apply(draft.subscription);
    }),
    reserveQuestion: (day: string) => update(draft => {
      if (draft.questions.day !== day) draft.questions = { day, count: 0 };
      if (draft.questions.count >= 5) return false;
      draft.questions.count++;
      return true;
    }),
    noticeStatus: (key: string) => {
      const id = state.receipts.find(item => item.key === key)?.messageId;
      if (id) return state.deliveries.find(item => item.id === id)?.status || 'submitted';
      return state.notices.includes(key) ? 'unconfirmed' : undefined;
    },
    recordDeliveries: (events: Delivery[]) => update(draft => {
      for (const event of events) {
        const previous = draft.deliveries.find(item => item.id === event.id);
        const latest = newestDelivery(previous, event);
        if (latest === previous) continue;
        draft.deliveries = draft.deliveries.filter(item => item.id !== event.id);
        draft.deliveries.push(latest);
      }
      const knownIds = new Set(draft.receipts.map(item => item.messageId));
      const recent = draft.deliveries.filter(item => !knownIds.has(item.id)).slice(-128);
      draft.deliveries = [...draft.deliveries.filter(item => knownIds.has(item.id)), ...recent];
    }),
    receipt: (key: string) => state.receipts.find(receipt => receipt.key === key)?.messageId,
    saveReceipt: (key: string, messageId: string) => update(draft => {
      if (!draft.notices.includes(key) || draft.receipts.some(receipt => receipt.key === key)) {
        throw new Error('Notice receipt does not match a pending notice');
      }
      draft.receipts.push({ key, messageId });
    }),
    queueNotice: (key: string) => update(draft => {
      if (draft.notices.includes(key)) return 'duplicate' as const;
      draft.notices.push(key);
      return 'queued' as const;
    })
  };
}

async function loadState(file: string): Promise<TestState> {
  let body: string;
  try {
    body = await readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { questions: { day: '', count: 0 }, notices: [], receipts: [], deliveries: [] };
    }
    throw error;
  }
  const state = JSON.parse(body) as Partial<TestState>;
  if (!state || typeof state.questions?.day !== 'string'
    || !Number.isInteger(state.questions.count) || state.questions.count < 0 || state.questions.count > 5
    || !Array.isArray(state.notices) || !state.notices.every(value => typeof value === 'string')) {
    throw new Error('Invalid Plus test state');
  }
  if (state.subscription && (typeof state.subscription.subscriptionId !== 'string'
    || !Number.isFinite(state.subscription.occurredAt) || typeof state.subscription.active !== 'boolean')) {
    throw new Error('Invalid Plus test subscription');
  }
  const receipts = state.receipts ?? [];
  if (!Array.isArray(receipts) || receipts.some(item => !item || typeof item.key !== 'string'
    || typeof item.messageId !== 'string' || !item.messageId)) throw new Error('Invalid Plus test receipts');
  const deliveries = state.deliveries ?? [];
  if (!Array.isArray(deliveries) || deliveries.some(item => !item || typeof item.id !== 'string'
    || !Number.isSafeInteger(item.at) || !isDeliveryStatus(item.status))) throw new Error('Invalid Plus test delivery status');
  return { subscription: state.subscription, questions: state.questions, notices: state.notices, receipts, deliveries };
}

async function saveState(file: string, state: TestState): Promise<void> {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const pending = file + '.' + randomUUID();
  try {
    await writeFile(pending, JSON.stringify(state), { flag: 'wx', mode: 0o600 });
    await rename(pending, file);
  } catch (error) {
    await rm(pending, { force: true });
    throw error;
  }
}
