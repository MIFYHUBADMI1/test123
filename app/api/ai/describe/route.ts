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

    const result = await getAtai().ai.chat({
      messages: [
        {
          role: 'system',
          content:
            'You write concise waitlist page copy for indie product launches. Reply with two sentences, no headings, no emoji, no quotation marks.',
        },
        {
          role: 'user',
          content: `Product: ${productName}. Waitlist title: ${title}. Write the description for the public waitlist page.`,
        },
      ],
    });

    const description = (result.content ?? '').trim().slice(0, 600);
    if (!description) return json({ error: 'The AI returned an empty draft. Try again.' }, 502);
    return json({ ok: true, description });
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      return json({ error: describeAtaiError(error) }, 503);
    }
    return apiError(error);
  }
}
