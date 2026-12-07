import { afterEach, describe, expect, it, vi } from 'vitest';
import { getGoogleSession, requestGoogleToken } from '../../src/data/google/auth';

const scopes = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.file'
];

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  delete window.google;
});

describe('Google authorization', () => {
  it('requests only openid email profile and drive.file scopes and returns the token', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    const initTokenClient = vi.fn((config: Parameters<NonNullable<Window['google']>['accounts']['oauth2']['initTokenClient']>[0]) => ({
      requestAccessToken: () => config.callback({ access_token: 'token', scope: scopes.join(' ') })
    }));
    window.google = { accounts: { oauth2: { initTokenClient } } };
    await expect(requestGoogleToken()).resolves.toBe('token');
    expect(initTokenClient.mock.calls[0]?.[0].scope.split(' ')).toEqual(scopes);
  });

  it('rejects incomplete consent when drive.file is missing', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    window.google = { accounts: { oauth2: { initTokenClient: (config) => ({
      requestAccessToken: () => config.callback({ access_token: 'token', scope: 'openid email profile' })
    }) } } };
    await expect(requestGoogleToken()).rejects.toThrow('izinleri');
  });

  it('loads the identity from OAuth2 userinfo using the access token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ sub: '42', name: 'Ada', email: 'ada@example.com' })
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(getGoogleSession('token')).resolves.toEqual({
      userId: '42',
      displayName: 'Ada',
      email: 'ada@example.com',
      accessToken: 'token'
    });
    expect(fetchMock).toHaveBeenCalledWith('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: 'Bearer token' }
    });
  });

  it('rejects a profile without an identity', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    await expect(getGoogleSession('token')).rejects.toThrow('kimliği');
  });

  it('surfaces popup_failed_to_open clearly for Safari/mobile popup blockers', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    window.google = { accounts: { oauth2: { initTokenClient: (config) => ({
      requestAccessToken: () => config.error_callback({ type: 'popup_failed_to_open' })
    }) } } };
    await expect(requestGoogleToken()).rejects.toThrow('popup');
  });

  it('surfaces popup_closed clearly when user closes the Google window', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test.apps.googleusercontent.com');
    window.google = { accounts: { oauth2: { initTokenClient: (config) => ({
      requestAccessToken: () => config.error_callback({ type: 'popup_closed' })
    }) } } };
    await expect(requestGoogleToken()).rejects.toThrow('kapatıldı');
  });
});
