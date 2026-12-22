type PlusBook = { active: boolean; notifyAccounts: ReadonlySet<string> };

export function makeGoogleAccess(
  findBook: (book: string) => Promise<PlusBook | undefined>,
  fetchGoogle = fetch
) {
  return {
    async authenticate(request: Request) {
      const headers = googleHeaders(request);
      if (!headers) return null;
      const response = await fetchGoogle('https://openidconnect.googleapis.com/v1/userinfo', {
        headers, signal: AbortSignal.timeout(4000)
      });
      if (response.status === 401 || response.status === 403) return null;
      if (!response.ok) throw new Error('Google authentication unavailable');
      const claims = await response.json() as { sub?: unknown };
      if (typeof claims.sub !== 'string' || !claims.sub) return null;
      return { account: claims.sub };
    },

    async bookAccess(account: string, book: string, request: Request) {
      const headers = googleHeaders(request);
      if (!headers) return null;
      const url = new URL('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(book));
      url.searchParams.set('fields', 'id,mimeType,trashed,appProperties,capabilities(canEdit)');
      url.searchParams.set('supportsAllDrives', 'true');
      const response = await fetchGoogle(url, { headers, signal: AbortSignal.timeout(4000) });
      if ([401, 403, 404].includes(response.status)) return null;
      if (!response.ok) throw new Error('Google Drive unavailable');
      const file = await response.json() as {
        id?: string; mimeType?: string; trashed?: boolean;
        appProperties?: { eyoklama?: string }; capabilities?: { canEdit?: boolean };
      };
      if (file.id !== book || file.trashed !== false || file.mimeType !== 'application/vnd.google-apps.spreadsheet'
        || file.appProperties?.eyoklama !== 'true') return null;
      const membership = await findBook(book);
      return {
        plus: membership?.active === true,
        canNotify: file.capabilities?.canEdit === true && membership?.notifyAccounts.has(account) === true
      };
    }
  };
}

function googleHeaders(request: Request): Headers | null {
  const authorization = request.headers.get('Authorization');
  if (!authorization || authorization.length > 4096 || !/^Bearer [A-Za-z0-9._~-]+$/i.test(authorization)) return null;
  return new Headers({ Authorization: authorization });
}
