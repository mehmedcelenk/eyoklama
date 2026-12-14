/**
 * eYoklama — Official Meta WhatsApp Cloud API Notification Worker
 * Secrets required (via `wrangler secret put`):
 * - WHATSAPP_TOKEN (Permanent Meta System User token)
 * - WHATSAPP_PHONE_NUMBER_ID (Meta WhatsApp Phone Number ID)
 */

export interface Env {
  WHATSAPP_TOKEN: string;
  WHATSAPP_PHONE_NUMBER_ID: string;
  WHATSAPP_TEMPLATE_NAME?: string;
  WHATSAPP_TEMPLATE_LANG?: string;
  ALLOWED_ORIGIN?: string;
}

interface NotifyRecipient {
  phone: string;
  studentName: string;
}

interface NotifyPayload {
  institution: string;
  sessionDate: string;
  recipients: NotifyRecipient[];
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };
}

function normalizeTrPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('0090') && digits.length === 14) return digits.slice(2);
  if (digits.startsWith('90') && digits.length === 12) return digits;
  if (digits.startsWith('0') && digits.length === 11) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits.length >= 11 ? digits : '';
}

async function verifyGoogleBearer(authHeader: string | null): Promise<boolean> {
  if (!authHeader?.startsWith('Bearer ')) return false;
  const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: authHeader }
  });
  return resp.ok;
}

async function sendTemplateMessage(
  env: Env,
  toPhone: string,
  institution: string,
  studentName: string,
  sessionDate: string
): Promise<{ ok: boolean; error?: string }> {
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(env.WHATSAPP_PHONE_NUMBER_ID)}/messages`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toPhone,
      type: 'template',
      template: {
        name: env.WHATSAPP_TEMPLATE_NAME || 'eyoklama_devamsizlik',
        language: { code: env.WHATSAPP_TEMPLATE_LANG || 'tr' },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: institution.slice(0, 60) },
              { type: 'text', text: studentName.slice(0, 80) },
              { type: 'text', text: sessionDate.slice(0, 40) }
            ]
          }
        ]
      }
    })
  });
  if (resp.ok) return { ok: true };
  const errText = await resp.text().catch(() => 'Meta API error');
  return { ok: false, error: `${resp.status}: ${errText.slice(0, 140)}` };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = { ...corsHeaders(env.ALLOWED_ORIGIN || '*'), 'Content-Type': 'application/json' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });

    if (!env.WHATSAPP_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
      return new Response(JSON.stringify({ error: 'WhatsApp secrets are not configured.' }), { status: 500, headers });
    }
    const authed = await verifyGoogleBearer(request.headers.get('Authorization'));
    if (!authed) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });

    const body = (await request.json().catch(() => null)) as NotifyPayload | null;
    if (!body?.institution || !body?.sessionDate || !Array.isArray(body.recipients)) {
      return new Response(JSON.stringify({ error: 'Invalid payload' }), { status: 400, headers });
    }

    let sent = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const item of body.recipients.slice(0, 100)) {
      const phone = normalizeTrPhone(item.phone);
      if (!phone) { failed++; continue; }
      const res = await sendTemplateMessage(env, phone, body.institution, item.studentName, body.sessionDate);
      if (res.ok) sent++;
      else { failed++; if (res.error) errors.push(res.error); }
    }

    return new Response(JSON.stringify({ sent, failed, errors }), { status: 200, headers });
  }
};
