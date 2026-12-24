import type { FeatureContext } from '../data/models/types';
import { requestAiCommand, type AiHistoryMessage } from '../data/ai/ask-client';
import { answerWeeklyQuery, demoAnswer } from '../features/ask/demo-questions';
import {
  executeAskCommand,
  maskQuestionForAi,
  parseAskCommand,
  type AskResult,
  type StudentMaskMap
} from '../features/ask/query-engine';
import { escapeHtml } from '../shared/sanitization';
import { canOpenPlusTest, postTestRequest } from './plus-test';
import {
  handlePlusCardAction,
  isBottomDockCard,
  renderBottomDecisionDock,
  renderPlusActionCard
} from './plus-home-actions';

interface ChatTurnState {
  question: string;
  maskedQuestion: string;
  result?: AskResult;
  historySummary?: string;
  pending?: boolean;
}

const turns: ChatTurnState[] = [];
const sessionStudents: StudentMaskMap = {};

export function clearPlusChat(): void {
  turns.length = 0;
  for (const key of Object.keys(sessionStudents)) delete sessionStudents[key];
}

function buildSafeHistory(): AiHistoryMessage[] {
  const history: AiHistoryMessage[] = [];
  for (const turn of turns) {
    if (turn.pending || !turn.historySummary) continue;
    history.push({ role: 'user', content: turn.maskedQuestion });
    history.push({ role: 'assistant', content: turn.historySummary });
  }
  return history.slice(-10);
}

const SAFE_HISTORY_PREFIXES = [
  'Gelmeyenler',
  'İzinliler',
  'En çok gelmeyenler',
  'Katılım',
  'Art arda devamsızlık',
  'Tam katılım',
  'Kayıtlı sınıflar',
  'Dönem karşılaştırması',
  'Yoklama taslağı hazır',
  'İzin kaydı taslağı hazır'
];

function summarizeForHistory(result: AskResult | undefined): string | undefined {
  if (!result) return undefined;
  if (result.isChat || result.title.endsWith('?')) return result.title.slice(0, 300);
  const label = SAFE_HISTORY_PREFIXES.find((p) => result.title.startsWith(p)) || 'Yoklama sonucu';
  return result.scope ? `${label} gösterildi (${result.scope}).` : `${label} gösterildi.`;
}

async function askTestServer(records: Parameters<typeof answerWeeklyQuery>[1]): Promise<AskResult> {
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
    // Disconnected test server leaves classic workflows available.
  }
  return { title: 'Asistana şu anda ulaşılamıyor.', scope: 'Biraz sonra tekrar dene.', lines: [] };
}

export async function submitPlusQuestion(
  question: string,
  firstSuggestion: string,
  context: FeatureContext
): Promise<void> {
  const text = question.trim();
  if (!text) return;

  const { history, classes } = context.getState();
  const records = history.records;
  const groups = classes.groups || [];
  const priorHistory = buildSafeHistory();

  const masked = maskQuestionForAi(text, groups, sessionStudents);
  Object.assign(sessionStudents, masked.studentMap);

  const turn: ChatTurnState = {
    question: text,
    maskedQuestion: masked.safe ? masked.text : '',
    pending: true
  };
  turns.push(turn);
  if (turns.length > 10) turns.shift();
  renderPlusAnswers();

  let result: AskResult | undefined;
  if (canOpenPlusTest() && text === firstSuggestion) {
    result = await askTestServer(records);
  } else if (!masked.safe) {
    result = demoAnswer(text, records) || {
      title: 'Telefon numarası içeren sorular dış modele gönderilmez.',
      scope: 'Telefon yazmadan soru sorabilirsin.',
      lines: []
    };
  } else {
    const response = await requestAiCommand(
      masked.text,
      groups.map((g) => g.name),
      priorHistory
    );
    if (response.command) {
      const parsed = parseAskCommand(response.command);
      result = parsed ? executeAskCommand(parsed, records, groups, undefined, sessionStudents) : undefined;
    } else if (response.error === 'rate_limit') {
      result = demoAnswer(text, records) || {
        title: 'Günlük soru sınırına ulaştın.',
        scope: 'Klasik yoklama ve rapor ekranlarını kullanmaya devam edebilirsin.',
        lines: []
      };
    } else {
      result = demoAnswer(text, records);
    }
  }

  turn.pending = false;
  turn.result = result;
  turn.historySummary = summarizeForHistory(result);
  renderPlusAnswers();
}

export async function runPlusCardAction(
  action: string,
  el: HTMLElement,
  firstSuggestion: string,
  context: FeatureContext
): Promise<boolean> {
  const turnIdx = Number(el.dataset.turnIdx);
  const card = turns[turnIdx]?.result?.card;
  if (!card) return false;
  await handlePlusCardAction(action, el, card, context, renderPlusAnswers, (text) =>
    submitPlusQuestion(text, firstSuggestion, context)
  );
  return true;
}

function syncDecisionDock(): void {
  const form = document.getElementById('plus-question-form');
  const dock = document.getElementById('plus-decision-dock');
  if (!form || !dock) return;
  const lastIdx = turns.length - 1;
  const lastTurn = turns[lastIdx];
  const card = lastTurn && !lastTurn.pending ? lastTurn.result?.card : undefined;
  if (card && isBottomDockCard(card)) {
    dock.innerHTML = renderBottomDecisionDock(card, lastIdx);
    dock.classList.remove('hidden');
    form.classList.add('hidden');
  } else {
    dock.innerHTML = '';
    dock.classList.add('hidden');
    form.classList.remove('hidden');
  }
}

function isTabularReadReport(result: AskResult | undefined): boolean {
  return Boolean(
    result &&
      !result.isChat &&
      result.lines.length > 0 &&
      result.lines.every((line) => line.includes(' — '))
  );
}

function renderReadSheetTable(result: AskResult): string {
  const rows = result.lines
    .map((line) => {
      const sep = line.indexOf(' — ');
      const name = line.slice(0, sep);
      const detail = line.slice(sep + 3);
      return `<tr><td>${escapeHtml(name)}</td><td class="plus-sheet-col-detail">${escapeHtml(detail)}</td></tr>`;
    })
    .join('');
  return `<div class="plus-sheet-card">
    <div class="plus-sheet-head">
      <strong>${escapeHtml(result.title)}</strong>
      ${result.scope ? `<span class="muted">${escapeHtml(result.scope)}</span>` : ''}
    </div>
    <table class="plus-sheet-table" aria-label="${escapeHtml(result.title)}">
      <thead><tr><th>Ad</th><th class="plus-sheet-col-detail">Detay</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

export function renderPlusAnswers(): void {
  const output = document.getElementById('plus-answer');
  if (!output) return;
  output.innerHTML = turns
    .map(
      ({ question, result, pending }, idx) => {
        const hasSheetCard =
          result?.card?.type === 'attendance-draft' || result?.card?.type === 'excused-draft';
        return `
    <div class="plus-turn">
      <div class="plus-msg-user">${escapeHtml(question)}</div>
      <article class="plus-msg-ai">
        ${
          pending
            ? '<span class="muted">Düşünüyor…</span>'
            : result?.isChat
              ? `<p class="plus-ai-chat">${escapeHtml(result.title)}</p>`
              : hasSheetCard
                ? renderPlusActionCard(result!.card!, idx)
                : result && isTabularReadReport(result)
                  ? `${renderReadSheetTable(result)}${result.card ? renderPlusActionCard(result.card, idx) : ''}`
                  : `<strong class="plus-ai-title">${escapeHtml(result?.title || 'Bu soruyu yanıtlayamadım.')}</strong>
             ${
               result
                 ? result.scope
                   ? `<small class="muted">${escapeHtml(result.scope)}</small>`
                   : ''
                 : '<small class="muted">Dönem ve istersen sınıf belirterek yoklama, izin veya katılım oranını sorabilirsin.</small>'
             }
             ${(result?.lines || []).map((line) => `<div class="plus-ai-line">${escapeHtml(line)}</div>`).join('')}
             ${result?.card ? renderPlusActionCard(result.card, idx) : ''}`
        }
      </article>
    </div>
  `;
      }
    )
    .join('');
  syncDecisionDock();
  const messages = output.parentElement;
  if (messages) messages.scrollTop = messages.scrollHeight;
}
