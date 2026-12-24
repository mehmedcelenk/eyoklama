import { ATTENDANCE_TOOLS, SYSTEM_PROMPT, mapToolCallToCommand } from './tools';

interface Env {
  AI: {
    run(model: string, input: Record<string, unknown>): Promise<unknown>;
  };
  GEMINI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  OPENAI_MODEL?: string;
  AI_MODEL?: string;
  DAILY_LIMIT?: string;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface ModelOutcome {
  toolCall?: { name: string; args: unknown };
  text?: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://eyoklama.hiyel.studio',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

const dailyCounts = new Map<string, { day: string; count: number }>();
const DAILY_LIMIT = 80;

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
    'Vary': 'Origin'
  };
}

function checkRateLimit(ip: string, limit = DAILY_LIMIT): boolean {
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
  const isoFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' });
  const wdFmt = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', weekday: 'long' });
  const recentDays: string[] = [];
  for (let i = -2; i < 7; i += 1) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const tag =
      i === -2 ? ' (öbür gün)' : i === -1 ? ' (yarın)' : i === 0 ? ' (bugün)' : i === 1 ? ' (dün)' : '';
    recentDays.push(`${isoFmt.format(d)} ${wdFmt.format(d)}${tag}`);
  }
  const parts = [SYSTEM_PROMPT, `Takvim (İstanbul): ${recentDays.join(', ')}`];
  if (groups.length) parts.push(`Mevcut defterdeki sınıflar: ${groups.join(', ')}`);
  return parts.join('\n\n');
}

function tryParseInlineToolCall(text: string): { name: string; args: unknown } | undefined {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return undefined;
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    if (typeof parsed.name === 'string') {
      return { name: parsed.name, args: parsed.arguments ?? parsed.parameters ?? {} };
    }
  } catch {
    return undefined;
  }
  return undefined;
}

async function runGemini(
  apiKey: string,
  systemPrompt: string,
  messages: ChatTurn[],
  model: string
): Promise<ModelOutcome> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      tools: [{ functionDeclarations: ATTENDANCE_TOOLS }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 512 }
    }),
    signal: AbortSignal.timeout(12_000)
  });
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = (await res.json()) as {
    candidates?: {
      content?: { parts?: { text?: string; functionCall?: { name: string; args?: unknown } }[] };
    }[];
  };
  const parts = data.candidates?.[0]?.content?.parts || [];
  const fnPart = parts.find((p) => p.functionCall);
  if (fnPart?.functionCall) {
    return { toolCall: { name: fnPart.functionCall.name, args: fnPart.functionCall.args || {} } };
  }
  const text = parts.map((p) => p.text || '').join('').trim();
  return { text };
}

async function runOpenAi(
  apiKey: string,
  systemPrompt: string,
  messages: ChatTurn[],
  model: string,
  baseUrl = 'https://api.openai.com/v1'
): Promise<ModelOutcome> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      max_tokens: 512,
      tools: ATTENDANCE_TOOLS.map((t) => ({ type: 'function', function: t })),
      messages: [{ role: 'system', content: systemPrompt }, ...messages]
    }),
    signal: AbortSignal.timeout(12_000)
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
  const data = (await res.json()) as {
    choices?: {
      message?: {
        content?: string;
        tool_calls?: { function?: { name?: string; arguments?: string } }[];
      };
    }[];
  };
  const msg = data.choices?.[0]?.message;
  const tc = msg?.tool_calls?.[0]?.function;
  if (tc?.name) {
    let args: unknown = {};
    try {
      args = tc.arguments ? JSON.parse(tc.arguments) : {};
    } catch {
      args = {};
    }
    return { toolCall: { name: tc.name, args } };
  }
  return { text: (msg?.content || '').trim() };
}

async function runWorkersAi(
  env: Env,
  systemPrompt: string,
  messages: ChatTurn[]
): Promise<ModelOutcome> {
  const model = env.AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const result = (await env.AI.run(model, {
    messages: [{ role: 'system', content: systemPrompt }, ...messages],
    tools: ATTENDANCE_TOOLS,
    temperature: 0.5,
    max_tokens: 512
  })) as {
    response?: unknown;
    tool_calls?: { name?: string; arguments?: unknown }[];
    choices?: {
      message?: {
        content?: string;
        tool_calls?: { function?: { name?: string; arguments?: string } }[];
      };
    }[];
  };

  const nativeTc = result?.tool_calls?.[0];
  if (nativeTc?.name) {
    return { toolCall: { name: nativeTc.name, args: nativeTc.arguments ?? {} } };
  }
  const oaiTc = result?.choices?.[0]?.message?.tool_calls?.[0]?.function;
  if (oaiTc?.name) {
    let args: unknown = {};
    try {
      args = oaiTc.arguments ? JSON.parse(oaiTc.arguments) : {};
    } catch {
      args = {};
    }
    return { toolCall: { name: oaiTc.name, args } };
  }

  const rawText =
    typeof result?.response === 'string'
      ? result.response.trim()
      : (result?.choices?.[0]?.message?.content || '').trim();
  const inlineTc = tryParseInlineToolCall(rawText);
  if (inlineTc) return { toolCall: inlineTc };
  return { text: rawText };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname === '/health') {
      const provider = env.GEMINI_API_KEY ? 'gemini' : env.OPENAI_API_KEY ? 'openai' : 'workers-ai';
      return new Response(JSON.stringify({ ok: true, provider, mode: 'native-tools' }), { status: 200, headers });
    }
    if (request.method !== 'POST' || url.pathname !== '/ask') {
      return new Response(JSON.stringify({ error: 'not-found' }), { status: 404, headers });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limit = Number(env.DAILY_LIMIT) || DAILY_LIMIT;
    if (!checkRateLimit(ip, limit)) {
      return new Response(JSON.stringify({ error: 'rate-limit' }), { status: 429, headers });
    }

    let body: { question?: unknown; groups?: unknown; history?: unknown };
    try {
      body = (await request.json()) as { question?: unknown; groups?: unknown; history?: unknown };
    } catch {
      return new Response(JSON.stringify({ error: 'invalid-json' }), { status: 400, headers });
    }

    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 240) : '';
    if (!question) {
      return new Response(JSON.stringify({ error: 'empty-question' }), { status: 400, headers });
    }
    if (!/[a-zçğıöşü]/i.test(question)) {
      return new Response(
        JSON.stringify({ action: 'clarify', clarify: 'Buyurun hocam, yoklamalarla ilgili neye bakalım?' }),
        { status: 200, headers }
      );
    }
    const groups = Array.isArray(body.groups)
      ? body.groups.filter((g): g is string => typeof g === 'string' && g.trim().length > 0).slice(0, 40)
      : [];
    const history = parseHistory(body.history);
    const messages: ChatTurn[] = [...history, { role: 'user', content: question }];
    const userContextText = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' ');
    const systemPrompt = buildSystemPrompt(groups);

    try {
      let outcome: ModelOutcome | undefined;
      const errors: string[] = [];
      if (env.GEMINI_API_KEY) {
        try {
          outcome = await runGemini(env.GEMINI_API_KEY, systemPrompt, messages, env.AI_MODEL || 'gemini-3.5-flash-lite');
        } catch (e) {
          errors.push(String(e));
        }
      }
      if (!outcome && env.OPENAI_API_KEY) {
        try {
          outcome = await runOpenAi(
            env.OPENAI_API_KEY,
            systemPrompt,
            messages,
            env.OPENAI_MODEL || 'gpt-4o-mini',
            env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
          );
        } catch (e) {
          errors.push(String(e));
        }
      }
      if (!outcome) {
        try {
          outcome = await runWorkersAi(env, systemPrompt, messages);
        } catch (e) {
          errors.push(String(e));
        }
      }
      if (!outcome) {
        console.error(JSON.stringify({ event: 'ai_tool_run_failed', errors }));
        return new Response(JSON.stringify({ error: 'assistant-unavailable' }), { status: 503, headers });
      }

      if (outcome.toolCall) {
        const mapped = mapToolCallToCommand(outcome.toolCall.name, outcome.toolCall.args, userContextText, question);
        if (mapped) return new Response(JSON.stringify(mapped), { status: 200, headers });
      }
      if (outcome.text) {
        return new Response(
          JSON.stringify({ action: 'clarify', clarify: outcome.text.slice(0, 1200) }),
          { status: 200, headers }
        );
      }
      return new Response(JSON.stringify({ action: 'unsupported' }), { status: 200, headers });
    } catch (err) {
      console.error(JSON.stringify({ event: 'ai_tool_run_failed', message: String(err) }));
      return new Response(JSON.stringify({ error: 'assistant-unavailable' }), { status: 503, headers });
    }
  }
};
