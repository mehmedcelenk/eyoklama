const SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/drive.file'
];

interface TokenResponse {
  access_token?: string;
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
    callback: (response: TokenResponse) => void;
    error_callback: (error?: TokenError) => void;
  }): { requestAccessToken(): void };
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

export function requestGoogleToken(): Promise<string> {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  if (!clientId || clientId.startsWith('your-')) {
    return Promise.reject(new Error('Google giriş ayarı eksik.'));
  }
  const oauth = window.google?.accounts.oauth2;
  if (!oauth) return Promise.reject(new Error('Google giriş servisi yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.'));

  return new Promise((resolve, reject) => {
    try {
      const client = oauth.initTokenClient({
        client_id: clientId,
        scope: SCOPES.join(' '),
        callback: (response) => {
          const granted = new Set((response.scope || '').split(' '));
          const hasDriveScope = granted.has('https://www.googleapis.com/auth/drive.file');
          if (response.error || !response.access_token || !hasDriveScope) {
            reject(new Error('Giriş tamamlanamadı. İstenen izinleri onaylayıp tekrar deneyin.'));
            return;
          }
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
      client.requestAccessToken();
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
