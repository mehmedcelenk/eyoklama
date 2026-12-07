import type { FeatureContext } from '../../data/models/types';
import { getGoogleSession, requestGoogleToken } from '../../data/google/auth';
import { toast } from '../../shared/toast';
import { logout } from './logout';
import { initPwaInstall, handlePwaInstallClick } from './pwa-install';

export { logout, handlePwaInstallClick };

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export function renderLoginMode(): void {
  $('loginMsg')?.classList.add('hidden');
  initPwaInstall();
}

export async function handleGoogleSignIn(context: FeatureContext): Promise<void> {
  const button = $('googleLoginBtn') as HTMLButtonElement | null;
  const message = $('loginMsg');
  if (button?.disabled) return;
  if (button) button.disabled = true;
  message?.classList.add('hidden');
  try {
    const token = await requestGoogleToken();
    const session = await getGoogleSession(token);
    context.setState({ session: { ...session, isAuthenticated: true } });
    $('loginView')?.classList.add('hidden');
    $('appView')?.classList.remove('hidden');
    toast('Giriş yapıldı.');
    context.navigate('classes');
  } catch (error) {
    if (message) {
      message.textContent = error instanceof Error ? error.message : 'Giriş yapılamadı. Tekrar deneyin.';
      message.classList.remove('hidden');
    }
  } finally {
    if (button) button.disabled = false;
  }
}
