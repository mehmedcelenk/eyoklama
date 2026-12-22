declare const __PLUS_SANDBOX__: boolean;

export function isPlusTestRoute(): boolean {
  return import.meta.env.DEV && __PLUS_SANDBOX__ && location.pathname === '/demo/plus-test';
}

const testBook = 'ibkk-billing-test';
let entitled = false;

export function canOpenPlusTest(): boolean {
  return isPlusTestRoute() && entitled;
}

export async function loadPlusTestAccess(): Promise<void> {
  if (!isPlusTestRoute()) return;
  try {
    const response = await postTestRequest('access', {});
    const body: unknown = response.ok ? await response.json() : null;
    entitled = Boolean(body && typeof body === 'object' && 'plus' in body && body.plus === true);
  } catch {
    entitled = false;
  }
}

type TestPath = 'access' | 'question' | 'notice' | 'notice-status';

export function postTestRequest(path: TestPath, input: Record<string, string>): Promise<Response> {
  return fetch('/_plus-test/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ book: testBook, ...input }),
    signal: AbortSignal.timeout(4000)
  });
}
