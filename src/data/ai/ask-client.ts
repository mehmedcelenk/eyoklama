const DEFAULT_AI_ENDPOINT = 'https://eyoklama-ai.mehmedemincelenk.workers.dev/ask';

export function getAiEndpoint(): string {
  const configured = (import.meta.env.VITE_AI_WORKER_URL as string | undefined)?.trim();
  return configured || DEFAULT_AI_ENDPOINT;
}

export async function requestAiCommand(
  question: string,
  groupNames: string[]
): Promise<{ command?: unknown; error?: 'rate_limit' | 'unavailable' }> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { error: 'unavailable' };
  }
  try {
    const response = await fetch(getAiEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question.slice(0, 160),
        groups: groupNames.slice(0, 40)
      }),
      signal: AbortSignal.timeout(10_000)
    });
    if (response.status === 429) return { error: 'rate_limit' };
    if (!response.ok) return { error: 'unavailable' };
    const payload: unknown = await response.json();
    return { command: payload };
  } catch {
    return { error: 'unavailable' };
  }
}
