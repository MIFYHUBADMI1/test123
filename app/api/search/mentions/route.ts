import { apiError, json, readJson } from '@/lib/api';
import { ataiConfigured, describeAtaiError, getAtai } from '@/lib/atai';
import { currentUser } from '@/lib/auth';
import { getWaitlistById } from '@/lib/repo';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return json({ error: 'Sign in required.' }, 401);

    const limit = rateLimit(`mentions:${user.id}`, 10, 60_000);
    if (!limit.ok) return json({ error: 'Too many scans. Try again in a minute.' }, 429);

    const body = await readJson(request);
    const waitlistId = String(body.waitlistId ?? '').trim();
    const waitlist = waitlistId ? await getWaitlistById(waitlistId) : null;
    if (!waitlist) return json({ error: 'That waitlist does not exist.' }, 404);
    if (waitlist.ownerId !== user.id && user.role !== 'admin') {
      return json({ error: 'You do not have access to that waitlist.' }, 403);
    }
    if (!ataiConfigured()) {
      return json({ error: 'Search is not connected: ATAI_API_KEY is missing on the server.' }, 503);
    }

    const product = waitlist.productName.trim();
    const inTitle = product && waitlist.title.toLowerCase().includes(product.toLowerCase());
    const query = `${waitlist.title}${product && !inTitle ? ` ${product}` : ''} launch`;
    const result = await getAtai().search.web({ query, limit: 5 });

    return json({
      ok: true,
      query,
      results: result.results.slice(0, 5).map((item) => ({
        title: item.title,
        url: item.url,
        description: item.description ?? '',
      })),
    });
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      const message = describeAtaiError(error);
      return json(
        { error: /not available/i.test(message) ? 'Web search is not enabled on this runtime yet.' : message },
        503,
      );
    }
    return apiError(error);
  }
}
