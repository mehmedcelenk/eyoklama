import { expect, test, vi } from 'vitest';
import { makeGoogleAccess } from '../../services/plus/google-access';

const testRequest = new Request('https://plus.example/plus/access', {
  headers: { Authorization: 'Bearer test-access-token' }
});
const sheet = {
  id: 'ibkk-test', mimeType: 'application/vnd.google-apps.spreadsheet', trashed: false,
  appProperties: { eyoklama: 'true' }, capabilities: { canEdit: true }
};

test('Google kimliğini ve aktif defter iznini aynı yetkiyle doğrular', async () => {
  const fetchGoogle = vi.fn<typeof fetch>();
  fetchGoogle.mockResolvedValueOnce(Response.json({ sub: 'google-subject', email: 'ignored@example.org' }))
    .mockResolvedValueOnce(Response.json(sheet));
  const findBook = vi.fn(async () => ({ active: true, notifyAccounts: new Set(['google-subject']) }));
  const google = makeGoogleAccess(findBook, fetchGoogle);

  expect(await google.authenticate(testRequest)).toEqual({ account: 'google-subject' });
  expect(await google.bookAccess('google-subject', sheet.id, testRequest)).toEqual({ plus: true, canNotify: true });
  expect(findBook).toHaveBeenCalledWith(sheet.id);
  for (const [, options] of fetchGoogle.mock.calls) {
    expect(new Headers(options?.headers).get('Authorization')).toBe('Bearer test-access-token');
  }
});

test('erişimi kaldırılan, farklı veya silinmiş dosya Plus hakkı vermez', async () => {
  const fetchGoogle = vi.fn<typeof fetch>();
  fetchGoogle.mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ ...sheet, id: 'other' }))
    .mockResolvedValueOnce(Response.json({ ...sheet, trashed: true }));
  const findBook = vi.fn(async () => ({ active: true, notifyAccounts: new Set<string>() }));
  const google = makeGoogleAccess(findBook, fetchGoogle);
  for (let index = 0; index < 3; index++) {
    expect(await google.bookAccess('user', sheet.id, testRequest)).toBeNull();
  }
  expect(findBook).not.toHaveBeenCalled();
});

test('okuyabilen öğretmen Plus kullanabilir ama otomatik bildirim başlatamaz', async () => {
  const fetchGoogle = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({
    ...sheet, capabilities: { canEdit: false }
  }));
  const google = makeGoogleAccess(async () => ({ active: true, notifyAccounts: new Set(['user']) }), fetchGoogle);
  expect(await google.bookAccess('user', sheet.id, testRequest)).toEqual({ plus: true, canNotify: false });
});
