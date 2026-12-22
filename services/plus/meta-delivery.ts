import { createHmac, timingSafeEqual } from 'node:crypto';

const priority = { sent: 1, failed: 2, delivered: 3, read: 4 } as const;
export type DeliveryStatus = keyof typeof priority;
export type Delivery = { id: string; status: DeliveryStatus; at: number };

export function isDeliveryStatus(value: unknown): value is DeliveryStatus {
  return typeof value === 'string' && Object.hasOwn(priority, value);
}

export function newestDelivery(previous: Delivery | undefined, next: Delivery): Delivery {
  if (!previous) return next;
  if (priority[next.status] < priority[previous.status] || next.at < previous.at) return previous;
  return next;
}

export function readMetaDeliveries(raw: Uint8Array, signature: string, secret: string,
  expectedPhoneId: string, expectedRecipient: string): Delivery[] | null {
  const digest = /^sha256=([a-f0-9]{64})$/i.exec(signature)?.[1];
  if (!digest || !secret) return null;
  const actual = createHmac('sha256', secret).update(raw).digest();
  if (!timingSafeEqual(actual, Buffer.from(digest, 'hex'))) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(raw)) as {
      object?: string;
      entry?: { changes?: { field?: string; value?: {
        metadata?: { phone_number_id?: string };
        statuses?: { id?: unknown; status?: unknown; timestamp?: unknown; recipient_id?: string }[];
      } }[] }[];
    };
    if (payload.object !== 'whatsapp_business_account') return [];
    const deliveries: Delivery[] = [];
    for (const entry of payload.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field !== 'messages' || change.value?.metadata?.phone_number_id !== expectedPhoneId) continue;
        for (const item of change.value.statuses || []) {
          if (item.recipient_id !== expectedRecipient || typeof item.id !== 'string' || !/^wamid\.[\w+\-/=]{1,256}$/.test(item.id)
            || !isDeliveryStatus(item.status) || typeof item.timestamp !== 'string'
            || !/^\d{1,12}$/.test(item.timestamp)) continue;
          deliveries.push({ id: item.id, status: item.status, at: Number(item.timestamp) });
        }
      }
    }
    return deliveries;
  } catch {
    return null;
  }
}
