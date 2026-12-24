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

function summarizeForHistory(result: AskResult | undefined): string | undefined {
  if (!result) return undefined;
  if (result.isChat) return result.title.slice(0, 300);
  if (result.scope) return `Yoklama sonucu gösterildi (${result.scope}).`;
  return 'Yoklama sonucu gösterildi.';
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

export function renderPlusAnswers(): void {
  const output = document.getElementById('plus-answer');
  if (!output) return;
  output.innerHTML = turns
    .map(
      ({ question, result, pending }) => `
    <div class="plus-turn">
      <div class="plus-msg-user">${escapeHtml(question)}</div>
      <article class="plus-msg-ai">
        ${
          pending
            ? '<span class="muted">Düşünüyor…</span>'
            : result?.isChat
              ? `<p class="plus-ai-chat">${escapeHtml(result.title)}</p>`
              : `<strong class="plus-ai-title">${escapeHtml(result?.title || 'Bu soruyu yanıtlayamadım.')}</strong>
             ${
               result
                 ? result.scope
                   ? `<small class="muted">${escapeHtml(result.scope)}</small>`
                   : ''
                 : '<small class="muted">Dönem ve istersen sınıf belirterek yoklama, izin veya katılım oranını sorabilirsin.</small>'
             }
             ${(result?.lines || []).map((line) => `<div class="plus-ai-line">${escapeHtml(line)}</div>`).join('')}`
        }
      </article>
    </div>
  `
    )
    .join('');
  const messages = output.parentElement;
  if (messages) messages.scrollTop = messages.scrollHeight;
}
