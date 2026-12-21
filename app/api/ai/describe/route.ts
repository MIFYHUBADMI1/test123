import { apiError, json, readJson } from '@/lib/api';
import { currentUser } from '@/lib/auth';
import { getSettings } from '@/lib/repo';
import { ataiConfigured, describeAtaiError, getAtai, runtimeHealth } from '@/lib/atai';
import { cleanText } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);

    const settings = await getSettings();
    if (!settings.featureFlags.aiCopy) {
      return json({ error: 'AI copy is switched off by the site owner.' }, 403);
    }
    if (!ataiConfigured()) {
      return json(
        { error: 'The AI runtime is not connected. Set ATAI_API_KEY on the server to enable copy drafting.' }, 503);
    }
    const health = await runtimeHealth();
    if (!health.ok) return json({ error: health.message ?? 'The AI runtime is unreachable.' }, 503);

    const body = await readJson(request);
    const title = cleanText(body.title, 120, 'Title');
    const productName = cleanText(body.productName, 120, 'Product name');

    const messages = [
      {
        role: 'system' as const,
        content:
          'You write concise waitlist page copy for indie product launches. Reply with two sentences, no headings, no emoji, no quotation marks.',
      },
      {
        role: 'user' as const,
        content: `Product: ${productName}. Waitlist title: ${title}. Write the description for the public waitlist page.`,
      },
    ];

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const result = await getAtai().ai.chat({ messages });
        const description = (result.content ?? '').trim().slice(0, 600);
        if (description) return json({ ok: true, description });
        lastError = new Error('empty draft');
      } catch (error) {
        lastError = error;
        const code = (error as { code?: string }).code;
        if (code !== 'runtime_provider_error' && code !== 'atai_timeout' && code !== 'atai_network_error') break;
        if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 700));
      }
    }

    const code = (lastError as { code?: string } | null)?.code;
    return json(
      {
        error:
          code === 'runtime_provider_error'
            ? 'The AI provider behind the runtime is not answering right now. Your text is safe — retry in a moment or write the description yourself.'
            : describeAtaiError(lastError),
        retryable: true,
      },
      503,
    );
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      return json({ error: describeAtaiError(error) }, 503);
    }
    return apiError(error);
  }
}
