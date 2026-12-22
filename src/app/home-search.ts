import { demoAnswer } from '../features/ask/demo-questions';
import { isPlusNotebook } from '../shared/plus';
import type { AppState, FeatureContext } from '../data/models/types';
import { menuRow, renderCategoryMenuHtml, renderHistoryHomeHtml } from '../features/history/history-home-menus';
import { getHistoryFlowStep } from '../features/history/history-filter';
import { resetHistoryFilterState } from '../features/history/history-view';
import { renderAdvancedSubViewHtml } from '../features/settings/settings-subviews';
import { resetSharingState } from '../features/settings/settings-view';
import { getWizardState, renderGroupCardHtml } from '../features/classes/classes-view';

function plain(text: string) {
  return text.toLocaleLowerCase('tr-TR').replaceAll('ı', 'i').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

function menuItems(state: AppState) {
  const { classes, history } = state;
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  const total = history.records.length;
  const items: HTMLButtonElement[] = [];

  // Gerçek menüleri kullan. Yeni işlem eklendiğinde aramaya da gelir.
  function addRows(html: string, tab = '') {
    const template = document.createElement('template');
    template.innerHTML = html;
    for (const row of template.content.querySelectorAll<HTMLButtonElement>('button.ios-list-row')) {
      if (tab && !row.closest('.copy-row') && row.dataset.action !== 'open-roster-update' && row.dataset.action !== 'cancel-my-last') row.dataset.searchTab = tab;
      items.push(row);
    }
  }

  addRows(renderHistoryHomeHtml(total, 0, book?.canEdit), 'history');
  addRows(renderCategoryMenuHtml('cat-absence', total, 0), 'history');
  addRows(renderCategoryMenuHtml('cat-export', total, 0), 'history');
  addRows(menuRow('', 'Defter oluştur', 'Yeni bir yoklama defteri aç', 'open-create-wizard'));
  addRows(menuRow('', 'Defter bağla', 'Paylaşılan defteri aç', 'connect-shared-notebook'));
  if (book?.ownedByMe) {
    addRows(menuRow('', 'Yeni Yoklama Ekle', 'Bu deftere grup ekle', 'open-add-attendance-to-notebook'));
    addRows(menuRow('', 'Defter Ayarları', 'Hocalar, tercihler ve yoklama listeleri', 'settings-open-advanced'), 'settings');
    addRows(renderAdvancedSubViewHtml(book), 'settings');
  }
  return items;
}

function keywords(row: HTMLButtonElement) {
  if (row.dataset.action === 'settings-open-teachers') return 'idareci telefon numara whatsapp';
  if (row.dataset.action === 'settings-open-preferences') return 'ayar ders not sıralama';
  if (row.dataset.step === 'excused') return 'izin dakika gün';
  if (row.dataset.step === 'parent-notify') return 'wp mesaj';
  if (row.dataset.step === 'report-purpose') return 'pdf çıktı rapor csv';
  return '';
}

export function openSearchTarget(tab: string, context: FeatureContext) {
  if (tab === 'settings') {
    resetSharingState();
    context.navigate('settings');
  } else if (tab === 'history') {
    resetHistoryFilterState();
    context.navigate('history');
  }
}

export function attachHomeSearch(context: FeatureContext) {
  document.querySelectorAll('.home-search, .global-search-results, .global-search-lists').forEach(el => el.remove());
  document.querySelectorAll('.search-hidden').forEach(el => el.classList.remove('search-hidden'));
  if (getWizardState().isOpen) return;
  const state = context.getState();
  const page = document.getElementById(state.session.currentTab + 'Page');
  if (!page) return;
  if (page.querySelector('.student-tap-row, .page-actions-dock')) return;
  if (state.session.currentTab === 'history' && getHistoryFlowStep() === 'patterns') return;
  let lists = page.querySelector<HTMLElement>('#homeLists');
  const isHome = Boolean(lists);
  if (!lists) {
    lists = document.createElement('div');
    lists.className = 'global-search-lists hidden';
    const book = state.classes.notebooks?.find(item => item.fileId === state.classes.activeNotebookId);
    const hidden = new Set([...(book?.meta?.hiddenGroupIds || []), ...(book?.meta?.deletedGroupIds || [])]);
    lists.innerHTML = (state.classes.groups || []).filter(group => !hidden.has(group.yoklamaId))
      .map(group => renderGroupCardHtml(group, (state.classes.starredIds || []).includes(group.yoklamaId), Boolean(book?.canEdit))).join('');
    page.append(lists);
  }
  const results = document.createElement('div');
  results.className = 'stack global-search-results';
  const dock = document.createElement('div');
  dock.className = 'page-actions-dock home-search';
  dock.innerHTML = `<input id="homeSearch" type="search" class="clean-search-input" autocomplete="off"
    placeholder="Yoklama veya işlem ara" aria-label="Yoklama veya işlem ara">`;
  const input = dock.querySelector('input')!;
  const activeBook = state.classes.notebooks?.find(item => item.fileId === state.classes.activeNotebookId);
  const canAsk = isHome && isPlusNotebook(state.classes.activeNotebookId, activeBook?.name || activeBook?.meta?.notebookName);
  const isSample = state.classes.activeNotebookId === 'local-report-sample';
  if (canAsk) input.placeholder = 'Ara veya sor · Bugün kim gelmedi?';
  lists.after(results, dock);
  const pageContent = [...page.children].filter(el => el !== lists && el !== results && el !== dock);
  const cards = [...lists.querySelectorAll<HTMLElement>('[data-action="open-take-attendance"]')];
  const items = menuItems(context.getState());
  let scroll = 0;

  const update = () => {
    const query = input.value.trim();
    const terms = query.split(/\s+/).map(plain).filter(Boolean);
    const matches = (text: string) => terms.length && terms.every(term => plain(text).includes(term));
    if (isHome && !lists.classList.contains('hidden')) scroll = window.scrollY;
    pageContent.forEach(el => el.classList.toggle('search-hidden', Boolean(query)));
    lists.classList.toggle('hidden', Boolean(query));
    if (!isHome) lists.classList.add('hidden');
    results.replaceChildren();
    context.updateTopBar();
    if (query) {
      for (const card of cards) {
        const name = card.querySelector('strong')?.textContent || '';
        if (matches(name)) results.append(card.cloneNode(true));
      }
      const group = document.createElement('div');
      group.className = 'ios-settings-group';
      for (const row of items) {
        const title = row.querySelector('.ios-list-row-title')?.textContent || '';
        const help = row.querySelector('.ios-list-row-sub')?.textContent || '';
        const words = (title + ' ' + help + ' ' + keywords(row)).split(/\s+/).map(plain);
        if (terms.length && terms.every(term => words.some(word => word.startsWith(term)))) group.append(row.closest('.copy-row') || row);
      }
      if (group.childElementCount) results.append(group);
      if (canAsk && !results.childElementCount && query.includes(' ')) {
        const answer = demoAnswer(query, state.history.records);
        const heading = document.createElement('strong');
        heading.textContent = answer?.title || (isSample ? 'Örnek deftere sor' : 'Deftere sor');
        const scope = document.createElement('small');
        scope.className = 'muted';
        scope.textContent = 'Yerel AI · ' + (answer?.scope || 'Bu soruyu eşleştiremedim. Bir örnek seçin.');
        results.append(heading, scope);
        for (const line of answer?.lines || []) {
          const row = document.createElement('div');
          row.textContent = line;
          results.append(row);
        }
        if (!answer) {
          const questions = ['Bugün kim gelmedi?', 'Dün kim izinli?', 'Bu hafta en çok kim gelmedi?', 'Son 7 gün katılım oranı kaç?'];
          group.innerHTML = questions.map(q => menuRow('', q, isSample ? 'Örnek defter' : 'Hızlı soru', 'demo-question')).join('');
          results.append(group);
        }
      }
      if (!results.childElementCount) results.innerHTML = '<p class="muted">Yoklama veya işlem bulunamadı.</p>';
    }
    window.scrollTo(0, query ? 0 : scroll);
  };

  input.addEventListener('input', update);
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      input.value = '';
      update();
      input.blur();
    }
    if (event.key === 'Enter') input.blur();
  });
  context.updateTopBar();
}
