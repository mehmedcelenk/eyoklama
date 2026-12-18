const SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.file'
];

interface TokenResponse {
  access_token?: string;
  expires_in?: number | string;
  scope?: string;
  error?: string;
}

interface TokenError {
  type?: string;
}

interface GoogleOAuth {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    hint?: string;
    callback: (response: TokenResponse) => void;
    error_callback: (error?: TokenError) => void;
  }): { requestAccessToken(overrideConfig?: { prompt?: string; hint?: string }): void };
}

declare global {
  interface GoogleWindowNamespace {
    accounts: { oauth2: GoogleOAuth };
  }
  interface Window {
    google?: GoogleWindowNamespace;
  }
}

interface UserInfoProfile {
  sub?: string;
  id?: string;
  name?: string;
  email?: string;
}

export interface GoogleSession {
  userId: string;
  displayName: string;
  email: string;
  accessToken: string;
}

export interface RememberedGoogleAccount {
  displayName: string;
  email: string;
}

const REMEMBERED_ACCOUNT_KEY = 'eyoklama_last_google_account';
const CACHED_SESSION_KEY = 'eyoklama_cached_google_session';
let lastTokenExpiresInSec = 3500;

export function getLastTokenExpiresIn(): number {
  return lastTokenExpiresInSec;
}

export function getCachedGoogleSession(): GoogleSession | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHED_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GoogleSession> & { expiresAt?: number };
    if (!parsed.accessToken || !parsed.email || !parsed.expiresAt || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(CACHED_SESSION_KEY);
      return null;
    }
    return {
      userId: parsed.userId || '',
      displayName: parsed.displayName || '',
      email: parsed.email,
      accessToken: parsed.accessToken
    };
  } catch {
    return null;
  }
}

export function saveCachedGoogleSession(session: GoogleSession, expiresInSec = lastTokenExpiresInSec): void {
  if (typeof localStorage === 'undefined' || !session.accessToken) return;
  try {
    const safeTtlMs = Math.max(60, expiresInSec - 120) * 1000;
    localStorage.setItem(CACHED_SESSION_KEY, JSON.stringify({
      ...session,
      expiresAt: Date.now() + safeTtlMs
    }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearCachedGoogleSession(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(CACHED_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getRememberedGoogleAccount(): RememberedGoogleAccount | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(REMEMBERED_ACCOUNT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<RememberedGoogleAccount>;
    if (!parsed.email) return null;
    return { displayName: parsed.displayName || '', email: parsed.email };
  } catch {
    return null;
  }
}

export function saveRememberedGoogleAccount(account: RememberedGoogleAccount): void {
  if (typeof localStorage === 'undefined' || !account.email) return;
  try {
    localStorage.setItem(REMEMBERED_ACCOUNT_KEY, JSON.stringify({
      displayName: account.displayName || '',
      email: account.email
    }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRememberedGoogleAccount(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(REMEMBERED_ACCOUNT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export interface GoogleTokenOptions {
  loginHint?: string;
  forceAccountSelect?: boolean;
}

async function waitForGoogleOAuth(timeoutMs = 2500): Promise<GoogleOAuth | null> {
  if (window.google?.accounts?.oauth2) return window.google.accounts.oauth2;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 120));
    if (window.google?.accounts?.oauth2) return window.google.accounts.oauth2;
  }
  return null;
}

export async function requestGoogleToken(options?: GoogleTokenOptions): Promise<string> {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  if (!clientId || clientId.startsWith('your-')) {
    throw new Error('Google giriş ayarı eksik.');
  }
  const oauth = await waitForGoogleOAuth();
  if (!oauth) throw new Error('Google giriş servisi yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.');

  return new Promise((resolve, reject) => {
    try {
      const client = oauth.initTokenClient({
        client_id: clientId,
        scope: SCOPES.join(' '),
        ...(options?.loginHint ? { hint: options.loginHint } : {}),
        callback: (response) => {
          const granted = new Set((response.scope || '').split(' '));
          const hasDriveScope = granted.has('https://www.googleapis.com/auth/drive.file');
          if (response.error || !response.access_token || !hasDriveScope) {
            reject(new Error('Giriş tamamlanamadı. İstenen izinleri onaylayıp tekrar deneyin.'));
            return;
          }
          const exp = Number(response.expires_in);
          lastTokenExpiresInSec = Number.isFinite(exp) && exp > 0 ? exp : 3500;
          resolve(response.access_token);
        },
        error_callback: (error) => {
          if (error?.type === 'popup_failed_to_open') {
            reject(new Error('Giriş penceresi açılamadı. Tarayıcı açılır pencere (popup) engelini kapatıp tekrar deneyin.'));
            return;
          }
          if (error?.type === 'popup_closed') {
            reject(new Error('Google giriş penceresi kapatıldı. Devam etmek için tekrar deneyin.'));
            return;
          }
          reject(new Error('Google giriş penceresi açılamadı veya kapatıldı.'));
        }
      });
      if (options?.forceAccountSelect) {
        client.requestAccessToken({ prompt: 'select_account' });
      } else if (options?.loginHint) {
        client.requestAccessToken({ hint: options.loginHint });
      } else {
        client.requestAccessToken();
      }
    } catch {
      reject(new Error('Google girişi başlatılamadı. Tekrar deneyin.'));
    }
  });
}

export async function getGoogleSession(accessToken: string): Promise<GoogleSession> {
  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!response.ok) throw new Error('Google kullanıcı profili alınamadı. Hesap erişimini kontrol edin.');
  const profile = await response.json() as UserInfoProfile;
  const userId = profile.sub || profile.id;
  if (!userId) throw new Error('Google kullanıcı kimliği alınamadı.');
  return {
    userId,
    displayName: profile.name || '',
    email: profile.email || '',
    accessToken
  };
}

export async function refreshSameAccount(email: string): Promise<string> {
  const token = await requestGoogleToken({loginHint: email});
  const profile = await getGoogleSession(token);
  if (!email.trim() || profile.email.trim().toLowerCase() !== email.trim().toLowerCase()) {
    throw new Error('Farklı Google hesabı seçildi. İşleme aynı hesapla devam edin.');
  }
  return token;
}
