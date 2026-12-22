import type { FeatureContext } from '../data/models/types';
import { getTakeAttendanceState } from '../features/classes/take-attendance';
import { handleHistoryFilterAction } from '../features/history/history-filter';
import { menuRow } from '../features/history/history-home-menus';
import { answerWeeklyQuery, demoAnswer } from '../features/ask/demo-questions';
import { toast } from '../shared/toast';
import { escapeHtml } from '../shared/sanitization';
import { isPlusNotebook } from '../shared/plus';

import { renderTestNotice, handleTestNotice } from './plus-test-notice';
import { canOpenPlusTest, postTestRequest } from './plus-test';

const suggestions = [
  'Bu hafta en çok kim gelmedi?',
  'Son 7 gün katılım oranı kaç?',
  'Bugün kim izinli?'
];

let chatOpen = location.pathname.replace(/\/$/, '') !== '/demo';
let lastNotebookId = '';
const turns: { question: string; result: ReturnType<typeof demoAnswer> }[] = [];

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
  panel.className = 'plus-home stack';
  const { classes } = context.getState();
  const book = classes.notebooks?.find(item => item.fileId === classes.activeNotebookId);
  if (!book) return false;
  if (lastNotebookId !== book.fileId) {
    turns.length = 0;
    lastNotebookId = book.fileId;
  }
  const isSample = book.fileId === 'local-report-sample';
  lists.classList.add('hidden');
  panel.innerHTML = `
    <div class="row between plus-home-header">
      <details class="plus-menu">
        <summary class="icon-btn ghost" aria-label="Menü" title="Menü"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></summary>
        <div class="ios-settings-group">
          ${menuRow('', 'Yeni sohbet', '', 'plus-new')}
          ${menuRow('', 'Klasik görünüm', '', 'plus-classes')}
          ${menuRow('', 'İşlemler', '', 'plus-history')}
          ${menuRow('cat-absence', 'Devamsızlık', '', 'plus-history')}
          ${menuRow('excused', 'İzinli Ver', '', 'plus-history')}
          ${menuRow('', 'Profil', '', 'plus-profile')}
        </div>
      </details>
      <small class="muted">${escapeHtml(book.name)}</small>
    </div>
    <h1>Deftere ne soralım?</h1>
    <p class="muted">${isSample ? 'Örnek defterdeki' : 'Defterdeki'} yoklama ve izin bilgilerini sorabilirsin.</p>
    <div class="ios-settings-group">
      ${suggestions.map((question, index) => `
        <button type="button" class="ios-list-row" data-action="plus-ask" data-question="${index}">
          <span class="ios-list-row-title">${question}</span>
        </button>
      `).join('')}
    </div>
    <div id="plus-answer" class="stack" aria-live="polite"></div>
    <form id="plus-question-form" class="row">
      <input id="plus-question" aria-label="Sorun" maxlength="160" required placeholder="Deftere sor">
      <button class="btn" type="submit">Sor</button>
    </form>
    ${canOpenPlusTest() ? renderTestNotice() : ''}
  `;
  lists.before(panel);
  renderAnswers();
  panel.querySelector('form')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = panel.querySelector<HTMLInputElement>('#plus-question');
    if (!input) return;
    void showAnswer(input.value, context);
    input.value = '';
  });
  return true;
}

export async function handlePlusHomeAction(
  action: string, el: HTMLElement, context: FeatureContext
): Promise<boolean> {
  const data = el.dataset;
  if (action === 'plus-home' && getTakeAttendanceState().isOpen) {
    toast('Önce açık yoklamaya dönüp işlemi tamamla.');
    return true;
  }
  if (action === 'plus-home' && !canOpenChat(context)) {
    toast('AI görünümü bu defterde kullanılamıyor.', 'err');
    return true;
  }
  if (!canOpenChat(context)) return false;
  if (action === 'plus-home' || action === 'plus-classes') {
    chatOpen = action === 'plus-home';
    context.navigate('classes');
    return true;
  }
  if (action === 'plus-new') {
    turns.length = 0;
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
  if (action !== 'plus-ask') return false;
  const question = suggestions[Number(data.question)];
  if (question) await showAnswer(question, context);
  return true;
}

async function showAnswer(question: string, context: FeatureContext): Promise<void> {
  const text = question.trim();
  if (!text) return;
  const records = context.getState().history.records;
  const result = canOpenPlusTest() && text === suggestions[0]
    ? await askTestServer(records)
    : demoAnswer(text, records);
  turns.push({ question: text, result });
  if (turns.length > 6) turns.shift();
  renderAnswers();
}

async function askTestServer(records: Parameters<typeof answerWeeklyQuery>[1]) {
  try {
    const response = await postTestRequest('question', { question: 'weekly-most-absent' });
    if (response.status === 403) {
      return { title: 'Bu defterin Plus üyeliği kapalı.', scope: 'Sınıflara Menü’den ulaşabilirsin.', lines: [] };
    }
    if (response.status === 429) {
      return { title: 'Soru sınırına ulaştın.', scope: 'Yoklama ve rapor ekranları kullanılabilir.', lines: [] };
    }
    if (response.ok) {
      const answer = answerWeeklyQuery(await response.json(), records);
      if (answer) return answer;
    }
  } catch {
    // A disconnected test server should leave the classic workflows available.
  }
  return { title: 'Asistana şu anda ulaşılamıyor.', scope: 'Biraz sonra tekrar dene.', lines: [] };
}

function renderAnswers(): void {
  const output = document.getElementById('plus-answer');
  if (!output) return;
  output.innerHTML = turns.map(({ question, result }) => `
    <article class="stack card">
      <p class="muted">${escapeHtml(question)}</p>
      <strong>${escapeHtml(result?.title || 'Bu soruyu yanıtlayamadım.')}</strong>
      <small class="muted">${escapeHtml(result?.scope || 'Bir dönem belirtip yoklama, izin veya katılım oranını sorabilirsin.')}</small>
      ${(result?.lines || []).map(line => `<div>${escapeHtml(line)}</div>`).join('')}
    </article>
  `).join('');
}
