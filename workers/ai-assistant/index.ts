interface Env {
  AI: {
    run(model: string, input: Record<string, unknown>): Promise<unknown>;
  };
  GEMINI_API_KEY?: string;
  OPENAI_API_KEY?: string;
  AI_MODEL?: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://eyoklama.hiyel.studio',
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

const SYSTEM_PROMPT = `Sen eYoklama Türkçe yoklama asistanının komut sınıflandırıcısısın.
Görevin: Öğretmenin doğal Türkçe sorusunu SADECE geçerli bir JSON nesnesine çevirmek. Açıklama veya markdown YAZMA.

İzinli "action" değerleri:
- "absent": Gelmeyenler, yok yazılanlar, devamsızlar kimler?
- "excused": İzinli olanlar, izin alanlar kimler?
- "mostAbsent": En çok kim gelmedi, en fazla devamsızlık yapanlar kimler?
- "summary": Katılım oranı, devam oranı, yoklama özeti, bugün/bu hafta durum nasıl, kaç kişi geldi/gelmedi?
- "streak": Art arda / üst üste / peş peşe devamsızlık yapanlar (3+ ders).
- "clarify": Selamlaşma, hal hatır, sohbet, genel sorular ("selam", "nasılsın", "bu uygulama ne işe yarar", "bana bir tavsiye ver" vb.) veya yoklamayla ilgili belirsiz sorular için kullan. "clarify" alanına gerçek bir Türkçe yapay zekâ asistanı (Claude/Gemini) gibi özgün, doğal, akıcı ve mesaja özel 1-3 cümlelik yanıt yaz. Sabit kalıp kullanma.
- "unsupported": Sadece yetkisiz kayıt silme, değiştirme veya toplu mesaj gönderme istekleri için kullan (ör. "kayıtları sil", "bugün sil").

İzinli "period" değerleri (belirtilmemişse "today" seç, "mostAbsent" veya "streak" için belirtilmemişse "thisWeek" seç):
- "today" (bugün, bugünkü, günün)
- "yesterday" (dün, dünkü)
- "thisWeek" (bu hafta, haftalık)
- "lastWeek" (geçen hafta, önceki hafta)
- "last7Days" (son 7 gün, son bir hafta)
- "last30Days" (son 30 gün, son bir ay)
- "thisMonth" (bu ay, aylık)
- "last3Weekdays" (son 3 pazartesi / salı / cuma vb. -> "weekday" alanını 0=Pazar, 1=Pazartesi, 2=Salı, 3=Çarşamba, 4=Perşembe, 5=Cuma, 6=Cumartesi olarak ver)

İsteğe bağlı "group": SADECE öğretmen soruda açıkça bir sınıf/grup adı söylediyse mevcut listeden en yakın adı yaz; sınıf adı geçmiyorsa "group" alanını KESİNLİKLE EKLEME.

Sadece tek bir JSON nesnesi döndür. Örnekler:
{"action":"summary","period":"today"}
{"action":"mostAbsent","period":"lastWeek","group":"2-A"}
{"action":"absent","period":"last3Weekdays","weekday":1}
{"action":"clarify","clarify":"<mesaja özel kısa Türkçe yanıt>"}`;

const VALID_ACTIONS = new Set(['absent', 'excused', 'mostAbsent', 'summary', 'streak', 'clarify', 'unsupported']);
const VALID_PERIODS = new Set(['today', 'yesterday', 'thisWeek', 'lastWeek', 'last7Days', 'last30Days', 'thisMonth', 'last3Weekdays']);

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

function checkRateLimit(ip: string): boolean {
  const day = new Date().toISOString().slice(0, 10);
  const entry = dailyCounts.get(ip);
  if (!entry || entry.day !== day) {
    dailyCounts.set(ip, { day, count: 1 });
    return true;
  }
  if (entry.count >= DAILY_LIMIT) return false;
  entry.count += 1;
  return true;
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return null;
  }
}

function compactTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function validateOutput(raw: unknown, question: string): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.action !== 'string' || !VALID_ACTIONS.has(obj.action)) return null;
  const clean: Record<string, unknown> = { action: obj.action };
  if (typeof obj.period === 'string' && VALID_PERIODS.has(obj.period)) clean.period = obj.period;
  if (typeof obj.group === 'string' && obj.group.trim() && obj.group.trim().length <= 60) {
    const groupText = obj.group.trim();
    const compactGroup = compactTr(groupText);
    if (compactGroup && compactTr(question).includes(compactGroup)) {
      clean.group = groupText;
    }
  }
  if (typeof obj.weekday === 'number' && Number.isInteger(obj.weekday) && obj.weekday >= 0 && obj.weekday <= 6) {
    clean.weekday = obj.weekday;
  }
  if (typeof obj.clarify === 'string' && obj.clarify.trim()) {
    clean.clarify = obj.clarify.trim().slice(0, 500);
  }
  return clean;
}

async function classifyWithGemini(apiKey: string, userMessage: string, model: string): Promise<unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 160,
        responseMimeType: 'application/json'
      }
    }),
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return extractJsonObject(text);
}

async function classifyWithOpenAi(apiKey: string, userMessage: string, model: string): Promise<unknown> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 160,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage }
      ]
    }),
    signal: AbortSignal.timeout(9000)
  });
  if (!res.ok) throw new Error(`OpenAI error ${res.status}`);
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return extractJsonObject(data.choices?.[0]?.message?.content || '');
}

async function classifyWithWorkersAi(env: Env, userMessage: string): Promise<unknown> {
  const model = env.AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const result = (await env.AI.run(model, {
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.4,
    max_tokens: 320
  })) as { response?: unknown; choices?: { message?: { content?: string } }[] };

  if (typeof result?.response === 'object' && result.response !== null) {
    return result.response;
  }
  const text =
    typeof result?.response === 'string'
      ? result.response
      : result?.choices?.[0]?.message?.content || '';
  return extractJsonObject(text);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname === '/health') {
      const provider = env.GEMINI_API_KEY ? 'gemini' : env.OPENAI_API_KEY ? 'openai' : 'workers-ai';
      return new Response(JSON.stringify({ ok: true, provider }), { status: 200, headers });
    }
    if (request.method !== 'POST' || url.pathname !== '/ask') {
      return new Response(JSON.stringify({ error: 'not-found' }), { status: 404, headers });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!checkRateLimit(ip)) {
      return new Response(JSON.stringify({ error: 'rate-limit' }), { status: 429, headers });
    }

    let body: { question?: unknown; groups?: unknown };
    try {
      body = (await request.json()) as { question?: unknown; groups?: unknown };
    } catch {
      return new Response(JSON.stringify({ error: 'invalid-json' }), { status: 400, headers });
    }

    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 160) : '';
    if (!question) {
      return new Response(JSON.stringify({ error: 'empty-question' }), { status: 400, headers });
    }
    const groups = Array.isArray(body.groups)
      ? body.groups.filter((g): g is string => typeof g === 'string' && g.trim().length > 0).slice(0, 40)
      : [];

    const userMessage = groups.length
      ? `Mevcut sınıflar: ${groups.join(', ')}\nSoru: ${question}`
      : `Soru: ${question}`;

    try {
      let raw: unknown;
      if (env.GEMINI_API_KEY) {
        raw = await classifyWithGemini(env.GEMINI_API_KEY, userMessage, env.AI_MODEL || 'gemini-2.5-flash-lite');
      } else if (env.OPENAI_API_KEY) {
        raw = await classifyWithOpenAi(env.OPENAI_API_KEY, userMessage, env.AI_MODEL || 'gpt-4o-mini');
      } else {
        raw = await classifyWithWorkersAi(env, userMessage);
      }
      const valid = validateOutput(raw, question);
      if (!valid) {
        return new Response(JSON.stringify({ action: 'unsupported' }), { status: 200, headers });
      }
      return new Response(JSON.stringify(valid), { status: 200, headers });
    } catch (err) {
      console.error(JSON.stringify({ event: 'ai_classify_failed', message: String(err) }));
      return new Response(JSON.stringify({ error: 'assistant-unavailable' }), { status: 503, headers });
    }
  }
};
