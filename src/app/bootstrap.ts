/**
 * eYoklama Application Bootstrap
 * Thin Operator & Reporting Architecture
 */

import '../styles/main.css';
import type { FeatureContext } from '../data/models/types';
import { getState, setState } from './store';
import { router, setRouteRenderer } from './router';
import { updateTopBar, renderCurrentTab, initEventDelegation } from './shell';
import { renderLoginMode, tryRestoreRememberedSession } from '../features/auth/auth-view';
import { discoverAndLoadInitialNotebooks } from '../features/classes/classes-view';

/**
 * Shared FeatureContext instance wired to reactive store and router.
 */
export const context: FeatureContext = {
  getState,
  setState,
  navigate: (tab) => router.navigate(tab),
  refresh: async () => {
    renderCurrentTab(getState().session.currentTab, context);
  },
  updateTopBar: () => updateTopBar(context)
};

/**
 * Registers PWA Service Worker for offline capabilities.
 */
function registerServiceWorker(): void {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          registration.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('[eYoklama] ServiceWorker registration skipped:', err);
        });

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    });
  }
}

let appInitialized = false;

/**
 * Main application bootstrap lifecycle.
 */
export function initApp(): void {
  if (appInitialized) return;
  appInitialized = true;

  setRouteRenderer((tab) => renderCurrentTab(tab, context));
  renderLoginMode();
  initEventDelegation(context);
  if (tryRestoreRememberedSession(context)) {
    void discoverAndLoadInitialNotebooks(context);
  }
  registerServiceWorker();

  console.info('[eYoklama] Thin Operator & Reporting Architecture initialized.');
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}
