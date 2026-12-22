import { beforeEach, expect, test, vi } from 'vitest';
import { attachHomeSearch } from '../../src/app/home-search';
import { makeDemoBook } from '../../src/app/demo-book';
import { getState, setState } from '../../src/app/store';
import { resetWizardState } from '../../src/features/classes/setup-wizard';
import type { FeatureContext } from '../../src/data/models/types';

beforeEach(() => {
  document.body.innerHTML = '<section id="classesPage"><div id="homeLists"></div></section><section id="historyPage"><input id="draft" value="koru"></section>';
  resetWizardState();
  setState(makeDemoBook(new Date(2027, 0, 5)));
  setState({ session: { currentTab: 'history' } });
  vi.stubGlobal('scrollTo', vi.fn());
});

test('diğer ekranlarda arama sonuçları gösterir ve girilen veriyi korur', () => {
  const context: FeatureContext = { getState, setState, navigate: vi.fn(), refresh: vi.fn(), updateTopBar: vi.fn() };
  attachHomeSearch(context);
  const search = document.querySelector<HTMLInputElement>('#homeSearch')!;
  search.value = '2-a';
  search.dispatchEvent(new Event('input'));
  expect(document.querySelector('.global-search-results')?.textContent).toContain('2-A');
  expect(document.querySelector('#draft')?.classList.contains('search-hidden')).toBe(true);
  search.value = '';
  search.dispatchEvent(new Event('input'));
  expect(document.querySelector<HTMLInputElement>('#draft')?.value).toBe('koru');
  expect(document.querySelector('#draft')?.classList.contains('search-hidden')).toBe(false);
});
