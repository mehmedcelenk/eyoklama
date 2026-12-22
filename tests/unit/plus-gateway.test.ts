import { expect, test, vi } from 'vitest';
import { makePlusGateway, type PlusServices } from '../../services/plus/gateway';

function setup() {
  const services = {
    authenticate: vi.fn(async (request: Request) =>
      request.headers.get('Authorization') ? { account: 'test-teacher' } : null),
    bookAccess: vi.fn(async (_account: string, book: string) => {
      if (book === 'other') return null;
      return { plus: book !== 'free', canNotify: book === 'ibkk-test' };
    }),
    reserveQuestion: vi.fn(async () => true),
    classifyWeeklyQuestion: vi.fn<PlusServices['classifyWeeklyQuestion']>().mockResolvedValue({
      action: 'mostAbsent', period: 'thisWeek'
    }),
    queueNotice: vi.fn<PlusServices['queueNotice']>().mockResolvedValue('queued')
  } satisfies PlusServices;

  const gateway = makePlusGateway(services);
  function call(route: string, body: object, signedIn = true) {
    const headers = new Headers({ 'Content-Type': 'application/json' });
    if (signedIn) headers.set('Authorization', 'Bearer fixture');
    return gateway(new Request('https://test.example/plus/' + route, {
      method: 'POST', headers, body: JSON.stringify(body)
    }));
  }
  return { call, services };
}

test('Plus erişimi defter ve hesapla sınırlıdır', async () => {
  const { call } = setup();
  expect((await call('access', { book: 'ibkk-test' }, false)).status).toBe(401);
  expect((await call('access', { book: 'other' })).status).toBe(403);
  expect(await (await call('access', { book: 'free' })).json()).toEqual({ plus: false });
  expect(await (await call('access', { book: 'ibkk-test' })).json()).toEqual({ plus: true });
});

test('asistan yalnız sabit anonim soru, kota ve doğrulanmış yanıtla çalışır', async () => {
  const { call, services } = setup();
  const question = { book: 'ibkk-test', question: 'weekly-most-absent' };
  expect((await call('question', { ...question, name: 'örnek' })).status).toBe(400);
  expect((await call('question', { ...question, book: 'free' })).status).toBe(403);
  expect(services.classifyWeeklyQuestion).not.toHaveBeenCalled();
  expect(await (await call('question', question)).json()).toEqual({ action: 'mostAbsent', period: 'thisWeek' });
  services.reserveQuestion.mockResolvedValueOnce(false);
  expect((await call('question', question)).status).toBe(429);
  services.classifyWeeklyQuestion.mockResolvedValueOnce({ action: 'delete', period: 'thisWeek' });
  expect((await call('question', question)).status).toBe(502);
});

test('bildirim için ayrı yetki gerekir ve istemciden alıcı bilgisi alınmaz', async () => {
  const { call, services } = setup();
  const notice = { book: 'ibkk-test', attendance: 'test-lesson', audience: 'manager' };
  expect((await call('notice', { ...notice, book: 'readonly' })).status).toBe(403);
  expect((await call('notice', { ...notice, phone: '000000000' })).status).toBe(400);
  expect(services.queueNotice).not.toHaveBeenCalled();
  expect((await call('notice', notice)).status).toBe(202);
  expect(services.queueNotice).toHaveBeenCalledWith(notice, 'test-teacher');
  services.queueNotice.mockResolvedValueOnce('duplicate');
  expect(await (await call('notice', notice)).json()).toEqual({ status: 'duplicate' });
});

test('sağlayıcı isteği yalnız sabit örnek soruyu ve katı şemayı gönderir', async () => {
  const { makeWeeklyClassifier } = await import('../../services/plus/providers');
  const request = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({
    status: 'completed',
    output: [{ type: 'message', content: [
      { type: 'output_text', text: '{"action":"mostAbsent","period":"thisWeek"}' }
    ] }]
  }));
  const classify = makeWeeklyClassifier('fixture-key', 'fixture-model', request);
  expect(await classify()).toEqual({ action: 'mostAbsent', period: 'thisWeek' });
  const [url, options] = request.mock.calls[0]!;
  const body = JSON.parse(String(options?.body));
  expect(url).toBe('https://api.openai.com/v1/responses');
  expect(body.input).toBe('Bu hafta en çok kim gelmedi?');
  expect(body.store).toBe(false);
  expect(body.text.format.strict).toBe(true);
  request.mockResolvedValueOnce(Response.json({ status: 'incomplete' }));
  await expect(classify()).rejects.toThrow('Incomplete model response');
});

test('Meta denemesi yalnız sunucuda tanımlanan örnek alıcıya gider', async () => {
  const { makeMetaTestSender } = await import('../../services/plus/providers');
  const request = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ messages: [{ id: 'fixture' }] }));
  const send = makeMetaTestSender({
    token: 'fixture', version: 'v25.0', phoneId: '123', testRecipient: '15550100101',
    template: 'hello_world', language: 'en_US'
  }, request);
  expect(await send()).toBe('fixture');
  expect(JSON.parse(String(request.mock.calls[0]?.[1]?.body))).toMatchObject({
    to: '15550100101', template: { name: 'hello_world' }
  });
});
