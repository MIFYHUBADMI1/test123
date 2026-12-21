import { apiError, json, readJson, requestIp } from '@/lib/api';
import { ataiConfigured, describeAtaiError, getAtai } from '@/lib/atai';
import { getWaitlistBySlug } from '@/lib/repo';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`voice:${requestIp(request)}`, 5, 60_000);
    if (!limit.ok) return json({ error: 'Too many audio requests. Try again in a minute.' }, 429);

    const body = await readJson(request);
    const slug = String(body.slug ?? '').trim();
    const waitlist = slug ? await getWaitlistBySlug(slug) : null;
    if (!waitlist) return json({ error: 'That waitlist does not exist.' }, 404);
    if (!ataiConfigured()) {
      return json({ error: 'Voice is not connected: ATAI_API_KEY is missing on the server.' }, 503);
    }

    const text = `${waitlist.title}. ${waitlist.description}`.trim().slice(0, 900);
    if (!text) return json({ error: 'This waitlist has nothing to read yet.' }, 400);

    const atai = getAtai();
    const speech = await atai.voice.synthesize({ text });

    return json({
      ok: true,
      audio: atai.voice.toDataUrl(speech),
      mimeType: speech.mimeType,
      characters: speech.characters,
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      const message = describeAtaiError(error);
      return json(
        { error: /not available/i.test(message) ? 'Audio previews are not enabled on this runtime yet.' : message },
        503,
      );
    }
    return apiError(error);
  }
}
