import type { AttendanceRecord, FeatureContext, NotebookGroup } from '../data/models/types';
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
import { handlePlusCardAction } from './plus-home-actions';
import {
  isBottomDockCard,
  isTabularReadReport,
  renderBottomDecisionDock,
  renderPlusActionCard,
  renderReadSheetTable
} from './plus-home-cards';

interface ChatTurnState {
  question: string;
  maskedQuestion: string;
  result?: AskResult;
  historySummary?: string;
  pending?: boolean;
}

const turns: ChatTurnState[] = [];
const sessionStudents: StudentMaskMap = {};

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

function summarizeForHistory(result: AskResult | undefined): string | undefined {
  if (!result) return undefined;
  if (result.isChat || result.title.endsWith('?')) return result.title.slice(0, 300);
  const label = SAFE_HISTORY_PREFIXES.find((prefix) => result.title.startsWith(prefix)) || 'Yoklama sonucu';
  return result.scope ? `${label} gösterildi (${result.scope}).` : `${label} gösterildi.`;
}

async function askTestServer(records: AttendanceRecord[]): Promise<AskResult> {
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

async function resolveQuestionAnswer(
  text: string,
  masked: { safe: boolean; text: string },
  firstSuggestion: string,
  records: AttendanceRecord[],
  groups: NotebookGroup[],
  priorHistory: AiHistoryMessage[]
): Promise<AskResult | undefined> {
  if (canOpenPlusTest() && text === firstSuggestion) {
    return askTestServer(records);
  }
  if (!masked.safe) {
    return (
      demoAnswer(text, records) || {
        title: 'Telefon numarası içeren sorular dış modele gönderilmez.',
        scope: 'Telefon yazmadan soru sorabilirsin.',
        lines: []
      }
    );
  }

  const groupNames = groups.map((group) => group.name);
  const response = await requestAiCommand(masked.text, groupNames, priorHistory);
  if (response.command) {
    const parsed = parseAskCommand(response.command);
    return parsed ? executeAskCommand(parsed, records, groups, undefined, sessionStudents) : undefined;
  }
  if (response.error === 'rate_limit') {
    return (
      demoAnswer(text, records) || {
        title: 'Günlük soru sınırına ulaştın.',
        scope: 'Klasik yoklama ve rapor ekranlarını kullanmaya devam edebilirsin.',
        lines: []
      }
    );
  }
  return demoAnswer(text, records);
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

  const result = await resolveQuestionAnswer(text, masked, firstSuggestion, records, groups, priorHistory);
  turn.pending = false;
  turn.result = result;
  turn.historySummary = summarizeForHistory(result);
  renderPlusAnswers();
}

export async function runPlusCardAction(
  action: string,
  button: HTMLElement,
  firstSuggestion: string,
  context: FeatureContext
): Promise<boolean> {
  const turnIndex = Number(button.dataset.turnIdx);
  const card = turns[turnIndex]?.result?.card;
  if (!card) return false;
  await handlePlusCardAction(action, button, card, context, renderPlusAnswers, (followUpText) =>
    submitPlusQuestion(followUpText, firstSuggestion, context)
  );
  return true;
}

function syncDecisionDock(): void {
  const dock = document.getElementById('plus-decision-dock');
  if (!dock) return;

  const lastIndex = turns.length - 1;
  const lastTurn = turns[lastIndex];
  const card = lastTurn && !lastTurn.pending ? lastTurn.result?.card : undefined;
  if (card && isBottomDockCard(card)) {
    dock.innerHTML = renderBottomDecisionDock(card, lastIndex);
    dock.classList.remove('hidden');
  } else {
    dock.innerHTML = '';
    dock.classList.add('hidden');
  }
}

function renderAiReplyBody(turn: ChatTurnState, turnIndex: number): string {
  if (turn.pending) {
    return '<span class="plus-thinking" aria-label="Düşünüyor"><span></span><span></span><span></span></span>';
  }
  const result = turn.result;
  if (!result) {
    return `<strong class="plus-ai-title">Bu soruyu yanıtlayamadım.</strong>
      <small class="muted">Dönem ve istersen sınıf belirterek yoklama, izin veya katılım oranını sorabilirsin.</small>`;
  }
  if (result.isChat) {
    return `<p class="plus-ai-chat">${escapeHtml(result.title)}</p>`;
  }
  if (result.card?.type === 'attendance-draft' || result.card?.type === 'excused-draft') {
    return renderPlusActionCard(result.card, turnIndex);
  }
  if (isTabularReadReport(result)) {
    const cardHtml = result.card ? renderPlusActionCard(result.card, turnIndex) : '';
    return `${renderReadSheetTable(result)}${cardHtml}`;
  }

  const scopeHtml = result.scope ? `<small class="muted">${escapeHtml(result.scope)}</small>` : '';
  const linesHtml = result.lines.map((line) => `<div class="plus-ai-line">${escapeHtml(line)}</div>`).join('');
  const cardHtml = result.card ? renderPlusActionCard(result.card, turnIndex) : '';
  return `<strong class="plus-ai-title">${escapeHtml(result.title)}</strong>${scopeHtml}${linesHtml}${cardHtml}`;
}

export function renderPlusAnswers(): void {
  const output = document.getElementById('plus-answer');
  if (!output) return;

  output.innerHTML = turns
    .map(
      (turn, turnIndex) => `<div class="plus-turn">
        <div class="plus-msg-user">${escapeHtml(turn.question)}</div>
        <article class="plus-msg-ai">${renderAiReplyBody(turn, turnIndex)}</article>
      </div>`
    )
    .join('');

  syncDecisionDock();
  const messages = output.parentElement;
  if (messages) messages.scrollTop = messages.scrollHeight;
}
