import type { FeatureContext } from '../../data/models/types';
import {
  clearCachedGoogleSession,
  clearRememberedGoogleAccount,
  getGoogleSession,
  getRememberedGoogleAccount,
  requestGoogleToken,
  saveRememberedGoogleAccount
} from '../../data/google/auth';
import { clearAccountLocalPreferences } from '../../data/storage/local-storage';
import { toast } from '../../shared/toast';
import { logout } from './logout';
import { initPwaInstall, handlePwaInstallClick } from './pwa-install';
import {
  closeLandingPreview,
  initLandingView,
  isLandingPreviewMode,
  openLandingPreview,
  openQuoteDialog
} from './landing-view';

export {
  logout,
  handlePwaInstallClick,
  openQuoteDialog,
  openLandingPreview,
  closeLandingPreview,
  isLandingPreviewMode
};

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export function renderLoginMode(): void {
  clearCachedGoogleSession();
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

export function tryRestoreRememberedSession(_context: FeatureContext): boolean {
  clearCachedGoogleSession();
  return false;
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
    const previousEmail = (
      context.getState().session.email || getRememberedGoogleAccount()?.email || ''
    ).trim().toLowerCase();
    const remembered = mode === 'remembered' ? getRememberedGoogleAccount() : null;
    const token = await requestGoogleToken({
      loginHint: remembered?.email,
      forceAccountSelect: mode === 'switch'
    });
    const session = await getGoogleSession(token);
    const nextEmail = session.email.trim().toLowerCase();
    clearCachedGoogleSession();
    if (!previousEmail || previousEmail !== nextEmail) {
      clearAccountLocalPreferences();
    }
    const rememberBox = $('rememberMeCheck') as HTMLInputElement | null;
    const shouldRemember = rememberBox ? rememberBox.checked : true;
    if (shouldRemember) {
      saveRememberedGoogleAccount({ displayName: session.displayName, email: session.email });
    } else {
      clearRememberedGoogleAccount();
    }
    context.setState({
      session: { ...session, isAuthenticated: true },
      classes: {
        notebooks: [],
        activeNotebookId: previousEmail === nextEmail ? context.getState().classes.activeNotebookId : '',
        groups: [],
        starredIds: previousEmail === nextEmail ? context.getState().classes.starredIds : [],
        lists: [],
        isLoading: false,
        loadError: undefined
      },
      history: { records: [], sessionDetailsCache: {}, groupIndex: {} }
    });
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
