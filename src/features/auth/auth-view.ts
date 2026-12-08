import type { FeatureContext } from '../../data/models/types';
import {
  clearCachedGoogleSession,
  clearRememberedGoogleAccount,
  getCachedGoogleSession,
  getGoogleSession,
  getRememberedGoogleAccount,
  requestGoogleToken,
  saveCachedGoogleSession,
  saveRememberedGoogleAccount
} from '../../data/google/auth';
import { toast } from '../../shared/toast';
import { logout } from './logout';
import { initPwaInstall, handlePwaInstallClick } from './pwa-install';
import {
  closeLandingPreview,
  handleLandingDemoTap,
  initLandingView,
  isLandingPreviewMode,
  openLandingPreview,
  openQuoteDialog
} from './landing-view';

export {
  logout,
  handlePwaInstallClick,
  handleLandingDemoTap,
  openQuoteDialog,
  openLandingPreview,
  closeLandingPreview,
  isLandingPreviewMode
};

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export function renderLoginMode(): void {
  $('loginMsg')?.classList.add('hidden');
  const remembered = getRememberedGoogleAccount();
  const rememberedWrap = $('rememberedAccountWrap');
  const defaultBtn = $('googleLoginBtn');
  const loginHintText = $('loginHintText');

  if (remembered && rememberedWrap && defaultBtn) {
    const avatarEl = $('rememberedAvatar');
    const nameEl = $('rememberedName');
    const emailEl = $('rememberedEmail');
    const label = remembered.displayName || remembered.email;
    if (avatarEl) avatarEl.textContent = label.charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = remembered.displayName || 'Kayıtlı Hesap';
    if (emailEl) emailEl.textContent = remembered.email;
    rememberedWrap.classList.remove('hidden');
    defaultBtn.classList.add('hidden');
    if (loginHintText) loginHintText.textContent = 'Kayıtlı hesabınla tek tıkla devam et.';
  } else {
    rememberedWrap?.classList.add('hidden');
    defaultBtn?.classList.remove('hidden');
    if (loginHintText) loginHintText.textContent = 'Google hesabınızla devam edin.';
  }
  initPwaInstall();
  initLandingView();
}

export function tryRestoreRememberedSession(context: FeatureContext): boolean {
  const cached = getCachedGoogleSession();
  if (!cached) return false;
  context.setState({ session: { ...cached, isAuthenticated: true } });
  $('loginView')?.classList.add('hidden');
  $('appView')?.classList.remove('hidden');
  context.navigate('classes');
  return true;
}

export async function handleGoogleSignIn(
  context: FeatureContext,
  mode: 'default' | 'remembered' | 'switch' = 'default'
): Promise<void> {
  const activeBtn = (mode === 'remembered'
    ? $('rememberedLoginBtn')
    : mode === 'switch'
      ? $('switchAccountBtn')
      : $('googleLoginBtn')) as HTMLButtonElement | null;
  const message = $('loginMsg');
  if (activeBtn?.disabled) return;
  if (activeBtn) activeBtn.disabled = true;
  message?.classList.add('hidden');
  try {
    const remembered = mode === 'remembered' ? getRememberedGoogleAccount() : null;
    const token = await requestGoogleToken({
      loginHint: remembered?.email,
      forceAccountSelect: mode === 'switch'
    });
    const session = await getGoogleSession(token);
    const rememberBox = $('rememberMeCheck') as HTMLInputElement | null;
    const shouldRemember = rememberBox ? rememberBox.checked : true;
    if (shouldRemember) {
      saveRememberedGoogleAccount({ displayName: session.displayName, email: session.email });
      saveCachedGoogleSession(session);
    } else {
      clearRememberedGoogleAccount();
      clearCachedGoogleSession();
    }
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
    if (activeBtn) activeBtn.disabled = false;
  }
}
