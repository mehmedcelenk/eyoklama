const weeklyFormat = {
  type: 'json_schema',
  name: 'weekly_absence',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['action', 'period'],
    properties: {
      action: { type: 'string', enum: ['mostAbsent'] },
      period: { type: 'string', enum: ['thisWeek'] }
    }
  }
};

export function makeWeeklyClassifier(apiKey: string, model: string, request = fetch) {
  // This test uses a fixed, anonymous question. Never send the teacher's raw text.
  return async (): Promise<unknown> => {
    const response = await request('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, store: false, max_output_tokens: 160,
        input: 'Bu hafta en çok kim gelmedi?',
        text: { format: weeklyFormat }
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error('Model request failed');
    const payload = await response.json() as {
      status?: string;
      output?: { type: string; content?: { type: string; text?: string }[] }[];
    };
    if (payload.status !== 'completed') throw new Error('Incomplete model response');
    const content = payload.output?.filter(item => item.type === 'message').flatMap(item => item.content || []);
    const first = content?.[0];
    if (content?.length !== 1 || first?.type !== 'output_text' || typeof first.text !== 'string') {
      throw new Error('Unexpected model response');
    }
    return JSON.parse(first.text) as unknown;
  };
}

type MetaTestSetup = {
  token: string;
  version: string;
  phoneId: string;
  testRecipient: string;
  template: string;
  language: string;
};

export function makeMetaTestSender(setup: MetaTestSetup, request = fetch) {
  if (!/^v\d+\.\d+$/.test(setup.version) || !/^\d+$/.test(setup.phoneId)
    || !/^[1-9]\d{7,14}$/.test(setup.testRecipient) || !/^[a-z0-9_]+$/.test(setup.template)) {
    throw new Error('Invalid Meta test configuration');
  }
  const endpoint = `https://graph.facebook.com/${setup.version}/${setup.phoneId}/messages`;
  // The recipient is the configured test recipient. No book data or phone enters this request.
  return async (): Promise<string> => {
    const response = await request(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${setup.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', recipient_type: 'individual', type: 'template',
        to: setup.testRecipient, template: { name: setup.template, language: { code: setup.language } }
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error('Meta test message request failed');
    const payload = await response.json() as { messages?: { id?: string }[] };
    const id = payload.messages?.[0]?.id;
    if (typeof id !== 'string' || !id) throw new Error('Missing Meta message ID');
    return id;
  };
}
