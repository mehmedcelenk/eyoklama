import { ATTENDANCE_TOOLS } from './tool-schemas';

export interface WorkerAiEnv {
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

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ModelOutcome {
  toolCall?: { name: string; args: unknown };
  text?: string;
}

function parseJsonSafely(text: string | undefined): unknown {
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}

function tryParseInlineToolCall(text: string): { name: string; args: unknown } | undefined {
  const trimmed = text.trim();
  if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return undefined;
  const parsed = parseJsonSafely(trimmed) as Record<string, unknown>;
  if (typeof parsed.name !== 'string') return undefined;
  return { name: parsed.name, args: parsed.arguments ?? parsed.parameters ?? {} };
}

async function runGemini(
  apiKey: string,
  systemPrompt: string,
  messages: ChatTurn[],
  model: string
): Promise<ModelOutcome> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }]
  }));
  const response = await fetch(url, {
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
  if (!response.ok) throw new Error(`Gemini error ${response.status}`);

  const data = (await response.json()) as {
    candidates?: {
      content?: { parts?: { text?: string; functionCall?: { name: string; args?: unknown } }[] };
    }[];
  };
  const parts = data.candidates?.[0]?.content?.parts || [];
  const functionPart = parts.find((part) => part.functionCall);
  if (functionPart?.functionCall) {
    return { toolCall: { name: functionPart.functionCall.name, args: functionPart.functionCall.args || {} } };
  }
  return { text: parts.map((part) => part.text || '').join('').trim() };
}

async function runOpenAi(
  apiKey: string,
  systemPrompt: string,
  messages: ChatTurn[],
  model: string,
  baseUrl = 'https://api.openai.com/v1'
): Promise<ModelOutcome> {
  const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      max_tokens: 512,
      tools: ATTENDANCE_TOOLS.map((tool) => ({ type: 'function', function: tool })),
      messages: [{ role: 'system', content: systemPrompt }, ...messages]
    }),
    signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error(`OpenAI error ${response.status}`);

  const data = (await response.json()) as {
    choices?: {
      message?: {
        content?: string;
        tool_calls?: { function?: { name?: string; arguments?: string } }[];
      };
    }[];
  };
  const message = data.choices?.[0]?.message;
  const toolCall = message?.tool_calls?.[0]?.function;
  if (toolCall?.name) {
    return { toolCall: { name: toolCall.name, args: parseJsonSafely(toolCall.arguments) } };
  }
  return { text: (message?.content || '').trim() };
}

async function runWorkersAi(env: WorkerAiEnv, systemPrompt: string, messages: ChatTurn[]): Promise<ModelOutcome> {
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

  const nativeToolCall = result?.tool_calls?.[0];
  if (nativeToolCall?.name) {
    return { toolCall: { name: nativeToolCall.name, args: nativeToolCall.arguments ?? {} } };
  }
  const openAiToolCall = result?.choices?.[0]?.message?.tool_calls?.[0]?.function;
  if (openAiToolCall?.name) {
    return { toolCall: { name: openAiToolCall.name, args: parseJsonSafely(openAiToolCall.arguments) } };
  }

  const rawText =
    typeof result?.response === 'string'
      ? result.response.trim()
      : (result?.choices?.[0]?.message?.content || '').trim();
  const inlineToolCall = tryParseInlineToolCall(rawText);
  if (inlineToolCall) return { toolCall: inlineToolCall };
  return { text: rawText };
}

export async function callBestAvailableModel(
  env: WorkerAiEnv,
  systemPrompt: string,
  messages: ChatTurn[]
): Promise<{ outcome?: ModelOutcome; errors: string[] }> {
  const errors: string[] = [];

  if (env.GEMINI_API_KEY) {
    try {
      const outcome = await runGemini(env.GEMINI_API_KEY, systemPrompt, messages, env.AI_MODEL || 'gemini-3.5-flash-lite');
      return { outcome, errors };
    } catch (err) {
      errors.push(String(err));
    }
  }

  if (env.OPENAI_API_KEY) {
    try {
      const outcome = await runOpenAi(
        env.OPENAI_API_KEY,
        systemPrompt,
        messages,
        env.OPENAI_MODEL || 'gpt-4o-mini',
        env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
      );
      return { outcome, errors };
    } catch (err) {
      errors.push(String(err));
    }
  }

  try {
    const outcome = await runWorkersAi(env, systemPrompt, messages);
    return { outcome, errors };
  } catch (err) {
    errors.push(String(err));
    return { errors };
  }
}
