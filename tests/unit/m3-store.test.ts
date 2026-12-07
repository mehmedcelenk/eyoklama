import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getState, setState, subscribe, resetState } from '@app/store';
import { navigate, setRouteRenderer } from '@app/router';

describe('Central 3-Slice State Store', () => {
  beforeEach(() => {
    resetState();
    localStorage.clear();
  });

  it('handles multiple subscriber registrations and notifications correctly', () => {
    const logA: string[] = [];
    const logB: string[] = [];

    const unsubA = subscribe((s) => logA.push(s.session.displayName));
    const unsubB = subscribe((s) => logB.push(s.session.displayName));

    setState({ session: { displayName: 'Operator Alice' } });
    setState({ session: { displayName: 'Operator Bob' } });

    expect(logA).toEqual(['Operator Alice', 'Operator Bob']);
    expect(logB).toEqual(['Operator Alice', 'Operator Bob']);

    unsubA();
    setState({ session: { displayName: 'Operator Charlie' } });

    expect(logA).toEqual(['Operator Alice', 'Operator Bob']);
    expect(logB).toEqual(['Operator Alice', 'Operator Bob', 'Operator Charlie']);

    expect(() => {
      unsubA();
      unsubA();
      unsubB();
      unsubB();
    }).not.toThrow();
  });

  it('isolates subscriber errors so subsequent listeners still execute', () => {
    const errorListener = vi.fn().mockImplementation(() => {
      throw new Error('Subscriber intentional failure');
    });
    const successListener = vi.fn();

    const unsub1 = subscribe(errorListener);
    const unsub2 = subscribe(successListener);

    expect(() => setState({ session: { displayName: 'Resilient Operator' } })).not.toThrow();
    expect(errorListener).toHaveBeenCalledTimes(1);
    expect(successListener).toHaveBeenCalledTimes(1);

    unsub1();
    unsub2();
  });

  it('supports updater function and preserves immutability via shallow clone', () => {
    setState({ session: { displayName: 'Initial', currentTab: 'classes' } });
    const snap1 = getState();

    setState((prev) => ({ session: { displayName: `${prev.session.displayName} -> Updated` } }));
    const snap2 = getState();

    expect(snap1.session.displayName).toBe('Initial');
    expect(snap2.session.displayName).toBe('Initial -> Updated');
    expect(snap1).not.toBe(snap2);
  });

  it('sustains rapid high-volume state updates under multiple listeners', () => {
    let callCount = 0;
    const unsub = subscribe(() => {
      callCount++;
    });

    for (let i = 0; i < 500; i++) {
      setState({ session: { displayName: `Iter ${i}` } });
    }

    expect(callCount).toBe(500);
    expect(getState().session.displayName).toBe('Iter 499');
    unsub();
  });
});

describe('3-Screen Router Navigation', () => {
  beforeEach(() => {
    resetState();
    document.body.innerHTML = `
      <div id="topNav"></div>
      <div id="classesPage" class="page hidden"></div>
      <div id="historyPage" class="page hidden"></div>
      <div id="settingsPage" class="page hidden"></div>
    `;
  });

  it('switches views and updates DOM visibility according to target tab', () => {
    navigate('classes');
    expect(getState().session.currentTab).toBe('classes');
    expect(document.getElementById('classesPage')?.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('historyPage')?.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('settingsPage')?.classList.contains('hidden')).toBe(true);

    navigate('history');
    expect(getState().session.currentTab).toBe('history');
    expect(document.getElementById('historyPage')?.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('classesPage')?.classList.contains('hidden')).toBe(true);

    navigate('settings');
    expect(getState().session.currentTab).toBe('settings');
    expect(document.getElementById('settingsPage')?.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('historyPage')?.classList.contains('hidden')).toBe(true);
  });

  it('invokes registered route renderer callback', () => {
    const renderer = vi.fn();
    setRouteRenderer(renderer);

    navigate('classes');
    expect(renderer).toHaveBeenCalledWith('classes');

    navigate('history');
    expect(renderer).toHaveBeenCalledWith('history');

    navigate('settings');
    expect(renderer).toHaveBeenCalledWith('settings');
  });
});
