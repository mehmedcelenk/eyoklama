import type { FeatureContext } from '../data/models/types';
import { getTakeAttendanceState } from '../features/classes/take-attendance';
import { handleHistoryFilterAction } from '../features/history/history-filter';
import { toast } from '../shared/toast';
import { escapeHtml } from '../shared/sanitization';
import { isPlusNotebook } from '../shared/plus';

import { renderTestNotice, handleTestNotice } from './plus-test-notice';
import { canOpenPlusTest } from './plus-test';
import { clearPlusChat, renderPlusAnswers, runPlusCardAction, submitPlusQuestion } from './plus-home-chat';

const suggestions = [
  'Bu hafta en çok kim gelmedi?',
  'Son 7 gün katılım oranı kaç?',
  'Bugün kim izinli?'
];

const greetings = [
  'Buyurun',
  'Buyurun hocam',
  'Nasıl yardımcı olabilirim?',
  'Bugün neye bakalım?',
  'Dinliyorum',
  'Nereden başlayalım?',
  'Hangi sınıfa bakalım?',
  'Hazırım, sorabilirsiniz'
];

const menuItems = [
  {
    action: 'plus-new',
    step: '',
    label: 'Yeni sohbet',
    icon: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>'
  },
  {
    action: 'plus-classes',
    step: '',
    label: 'Klasik görünüm',
    icon: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'
  },
  {
    action: 'plus-history',
    step: '',
    label: 'İşlemler',
    icon: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'
  },
  {
    action: 'plus-history',
    step: 'cat-absence',
    label: 'Devamsızlık',
    icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/>'
  },
  {
    action: 'plus-history',
    step: 'excused',
    label: 'İzinli Ver',
    icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'
  },
  {
    action: 'plus-profile',
    step: '',
    label: 'Profil',
    icon: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/>'
  }
];

let chatOpen = location.pathname.replace(/\/$/, '') !== '/demo';
let lastNotebookId = '';
let greetingIndex = Math.floor(Math.random() * greetings.length);

function pickNextGreeting(): void {
  const offset = 1 + Math.floor(Math.random() * (greetings.length - 1));
  greetingIndex = (greetingIndex + offset) % greetings.length;
}

function setMenuOpen(open: boolean): void {
  const panel = document.getElementById('plusMenuPanel');
  const trigger = document.getElementById('topMenuBtn');
  if (panel) panel.classList.toggle('hidden', !open);
  if (trigger) trigger.setAttribute('aria-expanded', String(open));
}

function renderPlusMenuRow(item: (typeof menuItems)[number]): string {
  const stepAttr = item.step ? ` data-step="${item.step}"` : '';
  return `<button type="button" class="ios-list-row plus-menu-row" data-action="${item.action}"${stepAttr}>
    <span class="plus-menu-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${item.icon}</svg></span>
    <span class="ios-list-row-copy"><span class="ios-list-row-title">${item.label}</span></span>
    <span class="ios-chevron" aria-hidden="true">›</span>
  </button>`;
}

export function isPlusDemo(): boolean {
  return location.pathname.replace(/\/$/, '') === '/demo/plus';
}

function canOpenChat(context: FeatureContext) {
  if (location.pathname.replace(/\/$/, '') === '/demo/plus-test') return canOpenPlusTest();
  const { classes } = context.getState();
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  return isPlusNotebook(classes.activeNotebookId, book?.name || book?.meta?.notebookName);
}

export function renderPlusHome(context: FeatureContext): boolean {
  if (!chatOpen || !canOpenChat(context)) return false;
  const lists = document.getElementById('homeLists');
  if (!lists) return false;

  const panel = document.createElement('section');
  panel.className = 'plus-home';
  const { classes } = context.getState();
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  if (!book) return false;
  if (lastNotebookId !== book.fileId) {
    clearPlusChat();
    lastNotebookId = book.fileId;
    pickNextGreeting();
  }
  lists.classList.add('hidden');
  panel.innerHTML = `
    <div id="plusMenuPanel" class="plus-menu-panel hidden" role="menu" aria-label="Menü">
      <div class="ios-settings-group">
        ${menuItems.map(renderPlusMenuRow).join('')}
      </div>
    </div>
    <div class="plus-suggestions" role="group" aria-label="Örnek sorular">
      ${suggestions.map((question, index) => `
        <button type="button" class="btn secondary small" data-action="plus-ask" data-question="${index}">${question}</button>
      `).join('')}
    </div>
    <div class="plus-messages">
      <div class="plus-welcome">
        <h1>${escapeHtml(greetings[greetingIndex] || 'Buyurun')}</h1>
      </div>
      <div id="plus-answer" class="stack" aria-live="polite"></div>
    </div>
    ${canOpenPlusTest() ? renderTestNotice() : ''}
    <div class="plus-composer">
      <div id="plus-decision-dock" class="plus-decision-dock hidden" role="group" aria-label="Karar seçenekleri"></div>
      <form id="plus-question-form">
        <input id="plus-question" aria-label="Sorun" maxlength="240" required placeholder="Deftere sor">
        <button class="btn plus-send" type="submit" aria-label="Soruyu gönder" title="Soruyu gönder">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>
        </button>
      </form>
    </div>
  `;
  lists.before(panel);
  setMenuOpen(false);
  renderPlusAnswers();
  panel.querySelector('form')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = panel.querySelector<HTMLInputElement>('#plus-question');
    if (!input) return;
    void submitPlusQuestion(input.value, suggestions[0]!, context);
    input.value = '';
  });
  panel.addEventListener('click', event => {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('#plusMenuPanel')) setMenuOpen(false);
  });
  return true;
}

export async function handlePlusHomeAction(
  action: string, el: HTMLElement, context: FeatureContext
): Promise<boolean> {
  const data = el.dataset;
  if (action === 'plus-menu-toggle') {
    const menu = document.getElementById('plusMenuPanel');
    setMenuOpen(Boolean(menu?.classList.contains('hidden')));
    return true;
  }
  if (action === 'plus-home' && getTakeAttendanceState().isOpen) {
    toast('Önce açık yoklamaya dönüp işlemi tamamla.');
    return true;
  }
  if (action === 'plus-home' && !canOpenChat(context)) {
    toast('AI görünümü bu defterde kullanılamıyor.', 'err');
    return true;
  }
  if (!canOpenChat(context)) return false;
  setMenuOpen(false);
  if (action === 'plus-home' || action === 'plus-classes') {
    chatOpen = action === 'plus-home';
    context.navigate('classes');
    return true;
  }
  if (action === 'plus-new') {
    clearPlusChat();
    pickNextGreeting();
    context.navigate('classes');
    return true;
  }
  if (action === 'plus-history') {
    if (data.step) await handleHistoryFilterAction('history-flow-go', data, el, context);
    context.navigate('history');
    return true;
  }
  if (action === 'plus-profile') {
    context.navigate('settings');
    return true;
  }
  if (canOpenPlusTest() && (action === 'plus-test-send' || action === 'plus-test-status')) {
    await handleTestNotice(action === 'plus-test-send', el);
    return true;
  }
  if (action.startsWith('plus-card-')) {
    return runPlusCardAction(action, el, suggestions[0]!, context);
  }
  if (action !== 'plus-ask') return false;
  const question = suggestions[Number(data.question)];
  if (question) await submitPlusQuestion(question, suggestions[0]!, context);
  return true;
}
