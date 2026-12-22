import { createHmac, timingSafeEqual } from 'node:crypto';

export interface SubscriptionEvent {
  subscriptionId: string;
  occurredAt: number;
  active: boolean;
}

const subscriptionEvents = new Set([
  'subscription.created', 'subscription.updated', 'subscription.activated',
  'subscription.resumed', 'subscription.paused', 'subscription.canceled', 'subscription.past_due'
]);

export function readSubscriptionEvent(
  rawBody: string, signature: string, secret: string, priceId: string, now = Date.now()
): SubscriptionEvent | undefined {
  if (!secret || !priceId || !validSignature(rawBody, signature, secret, now)) return;
  try {
    const event = JSON.parse(rawBody) as {
      event_type?: string;
      occurred_at?: string;
      data?: { id?: string; status?: string; items?: { price?: { id?: string } }[] };
    };
    if (!event.event_type || !subscriptionEvents.has(event.event_type)) return;
    const occurredAt = Date.parse(event.occurred_at || '');
    const sub = event.data;
    if (!Number.isFinite(occurredAt) || !sub?.id || !/^sub_[a-z0-9]+$/.test(sub.id)
      || !sub.status || !Array.isArray(sub.items)) return;
    const eligible = sub.items.some(item => item?.price?.id === priceId);
    const active = eligible && (sub.status === 'active' || sub.status === 'trialing');
    return { subscriptionId: sub.id, occurredAt, active };
  } catch {
    return;
  }
}

function validSignature(rawBody: string, header: string, secret: string, now: number): boolean {
  const parts = header.split(';').map(part => part.trim().split('='));
  const timestamp = parts.find(([key]) => key === 'ts')?.[1];
  if (!timestamp || !/^\d{1,12}$/.test(timestamp) || Math.abs(now - Number(timestamp) * 1000) > 5000) return false;
  const expected = createHmac('sha256', secret).update(timestamp + ':' + rawBody).digest();
  return parts.some(([key, value]) => key === 'h1' && Boolean(value && /^[a-f0-9]{64}$/i.test(value)
    && timingSafeEqual(expected, Buffer.from(value, 'hex'))));
}

export function latestSubscription(
  previous: SubscriptionEvent | undefined, next: SubscriptionEvent
): SubscriptionEvent {
  if (!previous) return next;
  if (next.subscriptionId !== previous.subscriptionId || next.occurredAt < previous.occurredAt) return previous;
  // Equal timestamps are expected on retries. An inactive state takes precedence.
  if (next.occurredAt === previous.occurredAt && next.active) return previous;
  return next;
}
