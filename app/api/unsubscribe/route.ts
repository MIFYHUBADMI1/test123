import { apiError, json, readJson } from '@/lib/api';
import { unsubscribe } from '@/lib/repo';
import { cleanEmail, ValidationError } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const slug = String(body.slug ?? '').trim();
    if (!slug) throw new ValidationError('Missing waitlist.');
    const ok = await unsubscribe(slug, cleanEmail(body.email));
    if (!ok) return json({ error: 'That email is not on this waitlist.' }, 404);
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
