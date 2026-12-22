type Principal = { account: string };
type BookAccess = { plus: boolean; canNotify: boolean };
export type NoticeResult = 'queued' | 'duplicate' | 'missing' | 'submitted' | 'unconfirmed';
type Notice = { book: string; attendance: string; audience: 'manager' | 'parent' };

export interface PlusServices {
  authenticate(request: Request): Promise<Principal | null>;
  bookAccess(account: string, book: string, request: Request): Promise<BookAccess | null>;
  // Use a server-owned daily quota. A denied call uses no provider credits.
  reserveQuestion(account: string, book: string): Promise<boolean>;
  classifyWeeklyQuestion(): Promise<unknown>;
  // Resolve the recipient and saved record on the server. Keep delivery IDs durable.
  noticeStatus?(notice: Notice, account: string): Promise<string | undefined>;
  queueNotice(notice: Notice, account: string): Promise<NoticeResult>;
}

export function makePlusGateway(services: PlusServices) {
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const routes = ['/plus/access', '/plus/question', '/plus/notice', '/plus/notice-status'];
    if (request.method !== 'POST' || !routes.includes(url.pathname)) return reply(404, 'not-found');

    const user = await services.authenticate(request);
    if (!user) return reply(401, 'sign-in');
    const body = await readInput(request);
    if (!body || !isId(body.book)) return reply(400, 'invalid-input');

    const access = await services.bookAccess(user.account, body.book, request);
    if (!access) return reply(403, 'no-book-access');
    if (url.pathname === '/plus/access') {
      if (Object.keys(body).length !== 1) return reply(400, 'invalid-input');
      return Response.json({ plus: access.plus });
    }
    if (!access.plus) return reply(403, 'plus-required');
    if (url.pathname === '/plus/question') {
      if (Object.keys(body).length !== 2 || body.question !== 'weekly-most-absent') {
        return reply(400, 'invalid-input');
      }
      if (!await services.reserveQuestion(user.account, body.book)) return reply(429, 'limit');
      try {
        const result = await services.classifyWeeklyQuestion();
        if (!weeklyCommand(result)) return reply(502, 'unsupported-answer');
        return Response.json(result);
      } catch {
        return reply(503, 'assistant-unavailable');
      }
    }
    if (!access.canNotify) return reply(403, 'no-notify-access');
    if (Object.keys(body).length !== 3 || !isId(body.attendance)
      || (body.audience !== 'manager' && body.audience !== 'parent')) return reply(400, 'invalid-input');
    const notice: Notice = { book: body.book, attendance: body.attendance, audience: body.audience };
    if (url.pathname === '/plus/notice-status') {
      const status = await services.noticeStatus?.(notice, user.account);
      return status ? Response.json({ status }) : reply(404, 'notice-unavailable');
    }
    const result = await services.queueNotice(notice, user.account);
    if (result === 'missing') return reply(404, 'record-unavailable');
    if (result === 'unconfirmed') return reply(503, 'notice-unconfirmed');
    return Response.json({ status: result }, { status: result === 'queued' || result === 'submitted' ? 202 : 200 });
  };
}

function reply(status: number, reason: string): Response {
  return Response.json({ error: reason }, { status });
}

function isId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(value);
}

async function readInput(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.body || !request.headers.get('content-type')?.startsWith('application/json')) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let input = '';
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024) {
        await reader.cancel();
        return null;
      }
      input += decoder.decode(value, { stream: true });
    }
    const body: unknown = JSON.parse(input + decoder.decode());
    return typeof body === 'object' && body && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

function weeklyCommand(value: unknown): value is { action: 'mostAbsent'; period: 'thisWeek' } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.keys(value).length === 2 && 'action' in value && value.action === 'mostAbsent'
    && 'period' in value && value.period === 'thisWeek';
}
