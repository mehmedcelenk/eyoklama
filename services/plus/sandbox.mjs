import { createHash, timingSafeEqual } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { readMetaDeliveries } from './meta-delivery.ts';
import { openTestState } from './test-state.ts';
import { makeGoogleAccess } from './google-access.ts';
import { submitTestNotice } from './test-notices.ts';
import { makeMetaTestSender, makeWeeklyClassifier } from './providers.ts';
import { makePlusGateway } from './gateway.ts';
import { latestSubscription, readSubscriptionEvent } from './paddle-events.ts';

const port = Number(process.env.EYOKLAMA_PLUS_TEST_PORT || 8097);
const account = 'test-teacher';
const providerConfig = process.env.EYOKLAMA_PLUS_FIXTURES_ONLY === '1' ? {} : process.env;
const googleBook = providerConfig.EYOKLAMA_PLUS_TEST_GOOGLE_BOOK;
const googleAccount = providerConfig.EYOKLAMA_PLUS_TEST_GOOGLE_SUB;
const model = providerConfig.EYOKLAMA_PLUS_TEST_MODEL;
const modelKey = providerConfig.EYOKLAMA_PLUS_TEST_OPENAI_KEY;
const paddle = {
  secret: providerConfig.EYOKLAMA_PLUS_TEST_PADDLE_WEBHOOK_SECRET,
  price: providerConfig.EYOKLAMA_PLUS_TEST_PADDLE_PRICE_ID,
  subscription: providerConfig.EYOKLAMA_PLUS_TEST_PADDLE_SUBSCRIPTION_ID
};
const fixtureBilling = {
  secret: 'eyoklama-test-webhook',
  price: 'pri_eyoklama_test',
  subscription: 'sub_eyoklamatest'
};
const usePaddle = Object.values(paddle).some(value => value !== undefined);

if (Boolean(googleBook) !== Boolean(googleAccount)) {
  throw new Error('Plus Google test requires both book ID and account subject');
}
if (Boolean(model) !== Boolean(modelKey)) {
  throw new Error('Plus model test requires both model and API key');
}
if (usePaddle && (!paddle.secret?.trim() || paddle.secret === fixtureBilling.secret
  || !/^pri_[a-z0-9]+$/.test(paddle.price || '') || !/^sub_[a-z0-9]+$/.test(paddle.subscription || '')
  || paddle.subscription === fixtureBilling.subscription)) {
  throw new Error('Plus Paddle test requires a sandbox webhook secret, price ID and subscription ID');
}
const billing = usePaddle ? paddle : googleBook ? undefined : fixtureBilling;

const meta = {
  token: providerConfig.EYOKLAMA_PLUS_TEST_META_TOKEN,
  version: providerConfig.EYOKLAMA_PLUS_TEST_META_VERSION,
  phoneId: providerConfig.EYOKLAMA_PLUS_TEST_META_PHONE_ID,
  testRecipient: providerConfig.EYOKLAMA_PLUS_TEST_META_RECIPIENT,
  template: providerConfig.EYOKLAMA_PLUS_TEST_META_TEMPLATE,
  language: providerConfig.EYOKLAMA_PLUS_TEST_META_LANGUAGE
};
const useMeta = Object.values(meta).some(Boolean);
if (useMeta && (!Object.values(meta).every(Boolean) || googleBook)) {
  throw new Error('Meta test requires all test credentials and the sample notebook');
}
const verifyToken = providerConfig.EYOKLAMA_PLUS_TEST_META_VERIFY_TOKEN;
const appSecret = providerConfig.EYOKLAMA_PLUS_TEST_META_APP_SECRET;
if ((verifyToken || appSecret) && (!useMeta || !verifyToken || !appSecret)) {
  throw new Error('Meta delivery tests require sender configuration, verify token and app secret');
}
const sendTestMessage = useMeta ? makeMetaTestSender(meta) : undefined;
const scope = googleBook || useMeta || usePaddle
  ? createHash('sha256').update(JSON.stringify([
    googleBook, googleAccount, meta.phoneId, meta.testRecipient, meta.template, meta.language,
    ...(usePaddle ? ['paddle', paddle.price, paddle.subscription] : [])
  ])).digest('hex').slice(0, 24)
  : 'fixture';
const statePath = process.env.EYOKLAMA_PLUS_TEST_STATE;
const state = await openTestState(statePath
  ? (usePaddle || googleBook ? `${statePath}.${scope}.json` : statePath)
  : join(homedir(), '.local', 'state', 'eyoklama', 'plus-test', `${port}-${scope}.json`));
const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', dateStyle: 'short' });

function hasBillingAccess() {
  const event = state.subscription();
  return Boolean(billing && event?.subscriptionId === billing.subscription && event.active);
}

const google = makeGoogleAccess(async book => book === googleBook
  ? { active: hasBillingAccess(), notifyAccounts: new Set() }
  : undefined);
const classify = model && modelKey
  ? makeWeeklyClassifier(modelKey, model)
  : async () => ({ action: 'mostAbsent', period: 'thisWeek' });
const books = new Map([
  ['ibkk-test', { plus: true, canNotify: true }],
  ['free-test', { plus: false, canNotify: false }]
]);

const gateway = makePlusGateway({
  async authenticate(request) {
    if (!googleBook) return request.headers.get('authorization') === 'Bearer eyoklama-sandbox' ? { account } : null;
    const principal = await google.authenticate(request);
    return principal?.account === googleAccount ? principal : null;
  },
  async bookAccess(user, book, request) {
    if (googleBook) {
      if (book !== googleBook) return null;
      return google.bookAccess(user, book, request);
    }
    if (user !== account) return null;
    if (book === 'ibkk-billing-test') return { plus: hasBillingAccess(), canNotify: true };
    return books.get(book) ?? null;
  },
  async reserveQuestion() {
    return state.reserveQuestion(date.format(new Date()));
  },
  classifyWeeklyQuestion: classify,
  async noticeStatus(notice) {
    const key = noticeKey(notice);
    const status = key ? state.noticeStatus(key) : undefined;
    return status === 'unconfirmed' && !useMeta ? 'queued' : status;
  },
  async queueNotice(notice) {
    const key = noticeKey(notice);
    return key ? submitTestNotice(state, key, sendTestMessage) : 'missing';
  }
});

function noticeKey({ book, attendance, audience }) {
  if ((book !== 'ibkk-test' && book !== 'ibkk-billing-test') || attendance !== 'ders-1') return;
  return [useMeta ? 'meta-test' : 'simulated', book, attendance, audience].join('/');
}

async function readBoundedBody(incoming) {
  const chunks = [];
  let size = 0;
  for await (const chunk of incoming) {
    size += chunk.length;
    if (size > 256 * 1024) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function receiveBillingEvent(incoming) {
  if (!billing) return new Response(null, { status: 404 });
  const body = await readBoundedBody(incoming);
  if (!body) return Response.json({ error: 'too-large' }, { status: 413 });
  const event = readSubscriptionEvent(
    body.toString('utf8'),
    incoming.headers['paddle-signature'] || '',
    billing.secret,
    billing.price
  );
  if (!event || event.subscriptionId !== billing.subscription) {
    return Response.json({ error: 'invalid-event' }, { status: 400 });
  }
  await state.setSubscription(current => latestSubscription(current, event));
  return Response.json({ accepted: true });
}

async function receiveMetaEvent(incoming, url) {
  if (!verifyToken || !appSecret) return new Response(null, { status: 404 });
  if (incoming.method === 'GET') {
    const token = Buffer.from(url.searchParams.get('hub.verify_token') || '');
    const expected = Buffer.from(verifyToken);
    const challenge = url.searchParams.get('hub.challenge') || '';
    if (url.searchParams.get('hub.mode') !== 'subscribe' || !/^\d{1,40}$/.test(challenge)
      || token.length !== expected.length || !timingSafeEqual(token, expected)) return new Response(null, { status: 403 });
    return new Response(challenge);
  }
  if (incoming.method !== 'POST') return new Response(null, { status: 405 });
  const body = await readBoundedBody(incoming);
  if (!body) return new Response(null, { status: 413 });
  const signature = incoming.headers['x-hub-signature-256'] || '';
  const events = readMetaDeliveries(body, signature, appSecret, meta.phoneId, meta.testRecipient);
  if (!events) return new Response(null, { status: 400 });
  if (events.length) await state.recordDeliveries(events);
  return new Response(null, { status: 200 });
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url || '/', `http://127.0.0.1:${port}`);
    const billing = incoming.method === 'POST' && url.pathname === '/plus/paddle-test';
    const result = url.pathname === '/plus/meta-test'
      ? await receiveMetaEvent(incoming, url)
      : billing ? await receiveBillingEvent(incoming) : await gateway(new Request(url, {
      method: incoming.method,
      headers: incoming.headers,
      ...(incoming.method === 'POST' ? { body: Readable.toWeb(incoming), duplex: 'half' } : {})
    }));
    const headers = Object.fromEntries(result.headers);
    outgoing.writeHead(result.status, { ...headers, 'Cache-Control': 'no-store' });
    outgoing.end(await result.text());
  } catch {
    outgoing.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    outgoing.end(JSON.stringify({ error: 'service-unavailable' }));
  }
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Plus test sunucusu http://127.0.0.1:${server.address().port}`);
});
