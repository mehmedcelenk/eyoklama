/**
 * User Logout Workflow
 * Thin Operator & Reporting Architecture
 */

import type { FeatureContext } from '../../data/models/types';
import { clearCachedGoogleSession } from '../../data/google/auth';
import { toast } from '../../shared/toast';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

/**
 * Clears active session state and returns to login view.
 */
export async function logout(context: FeatureContext): Promise<void> {
  if (typeof window !== 'undefined' && !window.confirm('Çıkış yapılsın mı?')) {
    return;
  }

  clearCachedGoogleSession();
  context.setState({
    session: {
      isAuthenticated: false,
      userId: undefined,
      displayName: '',
      email: '',
      accessToken: '',
      currentTab: 'classes'
    },
    classes: { lists: [], isLoading: false, loadError: undefined },
    history: { records: [], sessionDetailsCache: {}, groupIndex: {} }
  });

  if (typeof document !== 'undefined') {
    $('appView')?.classList.add('hidden');
    $('loginView')?.classList.remove('hidden');
  }

  toast('Çıkış yapıldı.');
}
