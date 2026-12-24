import { SYSTEM_PROMPT, mapToolCallToCommand } from './tools';
import { callBestAvailableModel, type ChatTurn, type WorkerAiEnv } from './providers';

const ALLOWED_ORIGINS = new Set([
  'https://eyoklama.hiyel.studio',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);
const RELATIVE_DAY_TAGS: Record<number, string> = {
  [-2]: ' (öbür gün)',
  [-1]: ' (yarın)',
  0: ' (bugün)',
  1: ' (dün)'
};
const dailyCounts = new Map<string, { day: string; count: number }>();
const DEFAULT_DAILY_LIMIT = 80;

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.eyoklama-hiyel-studio\.pages\.dev$/.test(origin);
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = isAllowedOrigin(origin) ? origin! : 'https://eyoklama.hiyel.studio';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin'
  };
}

function jsonResponse(payload: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), { status, headers });
}

function checkRateLimit(ip: string, limit = DEFAULT_DAILY_LIMIT): boolean {
  const day = new Date().toISOString().slice(0, 10);
  const entry = dailyCounts.get(ip);
  if (!entry || entry.day !== day) {
    dailyCounts.set(ip, { day, count: 1 });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

function parseHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ChatTurn[] = [];
  for (const item of raw.slice(-10)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (obj.role !== 'user' && obj.role !== 'assistant') continue;
    if (typeof obj.content !== 'string' || !obj.content.trim()) continue;
    turns.push({ role: obj.role, content: obj.content.trim().slice(0, 300) });
  }
  return turns;
}

function buildSystemPrompt(groups: string[]): string {
  const now = new Date();
  const dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' });
  const weekdayFormatter = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', weekday: 'long' });
  const calendarDays: string[] = [];

  for (let offset = -2; offset < 7; offset += 1) {
    const day = new Date(now.getTime() - offset * 86_400_000);
    const tag = RELATIVE_DAY_TAGS[offset] || '';
    calendarDays.push(`${dateFormatter.format(day)} ${weekdayFormatter.format(day)}${tag}`);
  }

  const parts = [SYSTEM_PROMPT, `Takvim (İstanbul): ${calendarDays.join(', ')}`];
  if (groups.length) parts.push(`Mevcut defterdeki sınıflar: ${groups.join(', ')}`);
  return parts.join('\n\n');
}

export default {
  async fetch(request: Request, env: WorkerAiEnv): Promise<Response> {
    const headers = { ...corsHeaders(request.headers.get('Origin')), 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname === '/health') {
      const provider = env.GEMINI_API_KEY ? 'gemini' : env.OPENAI_API_KEY ? 'openai' : 'workers-ai';
      return jsonResponse({ ok: true, provider, mode: 'native-tools' }, 200, headers);
    }
    if (request.method !== 'POST' || url.pathname !== '/ask') {
      return jsonResponse({ error: 'not-found' }, 404, headers);
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limit = Number(env.DAILY_LIMIT) || DEFAULT_DAILY_LIMIT;
    if (!checkRateLimit(ip, limit)) return jsonResponse({ error: 'rate-limit' }, 429, headers);

    let body: { question?: unknown; groups?: unknown; history?: unknown };
    try {
      body = (await request.json()) as { question?: unknown; groups?: unknown; history?: unknown };
    } catch {
      return jsonResponse({ error: 'invalid-json' }, 400, headers);
    }

    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 240) : '';
    if (!question) return jsonResponse({ error: 'empty-question' }, 400, headers);
    if (!/[a-zçğıöşü]/i.test(question)) {
      return jsonResponse({ action: 'clarify', clarify: 'Buyurun hocam, yoklamalarla ilgili neye bakalım?' }, 200, headers);
    }

    const groups = Array.isArray(body.groups)
      ? body.groups.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, 40)
      : [];
    const history = parseHistory(body.history);
    const messages: ChatTurn[] = [...history, { role: 'user', content: question }];
    const userContextText = messages.filter((turn) => turn.role === 'user').map((turn) => turn.content).join(' ');
    const systemPrompt = buildSystemPrompt(groups);

    const { outcome, errors } = await callBestAvailableModel(env, systemPrompt, messages);
    if (!outcome) {
      console.error(JSON.stringify({ event: 'ai_tool_run_failed', errors }));
      return jsonResponse({ error: 'assistant-unavailable' }, 503, headers);
    }
    if (outcome.toolCall) {
      const mapped = mapToolCallToCommand(outcome.toolCall.name, outcome.toolCall.args, userContextText, question);
      if (mapped) return jsonResponse(mapped, 200, headers);
    }
    if (outcome.text) {
      return jsonResponse({ action: 'clarify', clarify: outcome.text.slice(0, 1200) }, 200, headers);
    }
    return jsonResponse({ action: 'unsupported' }, 200, headers);
  }
};
