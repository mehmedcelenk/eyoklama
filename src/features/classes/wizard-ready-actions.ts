import { type FeatureContext, shareNotebookWithEmail } from '../../data/index';
import { toast } from '../../shared/toast';
import type { SetupWizardState } from './wizard-manual-view';

export async function handleWizardReadyAction(action: string, ds: DOMStringMap, wiz: SetupWizardState, context: FeatureContext): Promise<boolean> {
  if (action === 'wizard-ready-start-add') {
    wiz.shareEmailDraft = '';
    wiz.errorMsg = '';
    wiz.readyPhase = 'email';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-ready-submit-email') {
    const emailInput = typeof document !== 'undefined'
      ? (document.getElementById('wizReadyShareEmail') as HTMLInputElement | null)
      : null;
    const email = (emailInput?.value ?? wiz.shareEmailDraft).trim();
    if (!email || !email.includes('@')) {
      wiz.errorMsg = 'Geçerli bir Google e-posta adresi yaz.';
      await context.refresh();
      return true;
    }
    wiz.errorMsg = '';
    wiz.shareEmailDraft = email;
    wiz.readyPhase = 'role';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-ready-pick-role' && (ds.role === 'writer' || ds.role === 'reader')) {
    wiz.errorMsg = '';
    wiz.shareRoleDraft = ds.role;
    wiz.readyPhase = 'confirm';
    await context.refresh();
    return true;
  }

  if (action === 'wizard-ready-confirm-add') {
    const email = wiz.shareEmailDraft.trim();
    const role = wiz.shareRoleDraft || 'writer';
    const fileId = wiz.createdNotebookId || context.getState().classes.activeNotebookId || '';
    if (!email || !email.includes('@') || !fileId) {
      wiz.errorMsg = 'Hoca eklemek için geçerli bilgi bulunamadı.';
      await context.refresh();
      return true;
    }
    wiz.isBusy = true;
    wiz.errorMsg = '';
    await context.refresh();
    try {
      await shareNotebookWithEmail(context.getState().session.accessToken, fileId, email, role);
      if (!wiz.shares.some((s) => s.email === email && s.role === role)) {
        wiz.shares.push({ email, role });
      }
      wiz.shareEmailDraft = '';
      wiz.readyPhase = 'another';
      toast(`${email} eklendi.`);
    } catch (err) {
      wiz.errorMsg = err instanceof Error ? err.message : 'Hoca eklenemedi.';
    } finally {
      wiz.isBusy = false;
    }
    await context.refresh();
    return true;
  }

  if (action === 'wizard-ready-back') {
    wiz.errorMsg = '';
    if (wiz.readyPhase === 'confirm') wiz.readyPhase = 'role';
    else if (wiz.readyPhase === 'role') wiz.readyPhase = 'email';
    else if (wiz.readyPhase === 'email') wiz.readyPhase = wiz.shares.length > 0 ? 'another' : 'ask';
    await context.refresh();
    return true;
  }

  return false;
}
