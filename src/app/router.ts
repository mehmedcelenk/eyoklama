/**
 * Application Tab Router (3-Screen Architecture: classes, history, settings)
 * Thin Operator & Reporting Architecture
 */

import type { TabName } from '../data/models/types';
import { runViewTransition } from '../shared/web-apis';
import { setState } from './store';

const $ = (id: string): HTMLElement | null =>
  typeof document !== 'undefined' ? document.getElementById(id) : null;

export type RouteRenderCallback = (tab: TabName) => void;
let renderCallback: RouteRenderCallback | null = null;

/**
 * Registers callback invoked whenever active tab changes to render target view.
 */
export function setRouteRenderer(callback: RouteRenderCallback): void {
  renderCallback = callback;
}

/**
 * Navigates to target application tab ('classes' | 'history' | 'settings').
 */
export function navigate(tab: TabName): void {
  setState({ session: { currentTab: tab } });

  if (typeof document === 'undefined') return;

  const applyNavigation = (): void => {
    document.querySelectorAll('.page').forEach((x) => x.classList.add('hidden'));
    $(`${tab}Page`)?.classList.remove('hidden');

    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }

    if (renderCallback) {
      renderCallback(tab);
    }
  };

  runViewTransition(applyNavigation, `${tab}Page`);
}

export const router = {
  navigate,
  setRouteRenderer
};
