import { apiError, json, readJson, requestAgent, requestIp } from '@/lib/api';
import { signIn } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { rateLimit } from '@/lib/rate-limit';
import { track } from '@/lib/atai';

export async function POST(request: Request) {
  try {
    await ensureBootstrap();
    const body = await readJson(request);
    const email = String(body.email ?? '').trim().toLowerCase();
    const limit = rateLimit(`login:${requestIp(request)}:${email}`, 8, 5 * 60_000);
    if (!limit.ok) {
      return json({ error: `Too many sign-in attempts. Try again in ${limit.retryAfter}s.` }, 429);
    }

    const result = await signIn(email, String(body.password ?? ''), requestAgent(request));
    if (!result.ok) return json({ error: result.error }, 401);

    await track('signed_in', { userId: result.user.id });
    return json({
      ok: true,
      redirect: result.user.role === 'admin' ? '/admin' : '/dashboard',
    });
  } catch (error) {
    return apiError(error);
  }
}
