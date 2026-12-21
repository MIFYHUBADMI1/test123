import { json, readJson, requestIp } from '@/lib/api';
import { resetPassword } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { cleanPassword } from '@/lib/validation';

export async function POST(request: Request) {
  const limit = rateLimit(`reset:${requestIp(request)}`, 10, 10 * 60_000);
  if (!limit.ok) {
    return json({ error: 'Too many attempts. Try again shortly.' }, 429);
  }
  try {
    const body = await readJson(request);
    const result = await resetPassword(String(body.token ?? ''), cleanPassword(body.password));
    if (!result.ok) return json({ error: result.error }, 400);
    return json({ ok: true, redirect: '/login?reset=1' });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : 'Could not reset the password.' },
      400,
    );
  }
}
