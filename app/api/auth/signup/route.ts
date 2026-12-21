import { apiError, json, readJson, requestAgent, requestIp } from '@/lib/api';
import { createUser, signIn } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { rateLimit } from '@/lib/rate-limit';
import { track } from '@/lib/atai';

export async function POST(request: Request) {
  try {
    await ensureBootstrap();
    const limit = rateLimit(`signup:${requestIp(request)}`, 10, 60_000);
    if (!limit.ok) return json({ error: 'Too many attempts. Try again shortly.' }, 429);

    const body = await readJson(request);
    const user = await createUser({
      email: String(body.email ?? ''),
      name: String(body.name ?? ''),
      password: String(body.password ?? ''),
    });
    const result = await signIn(user.email, String(body.password ?? ''), requestAgent(request));
    if (!result.ok) return json({ error: result.error }, 400);

    await track('account_created', { userId: user.id, properties: { plan: user.plan } });
    return json({ ok: true, redirect: '/waitlists/new?welcome=1' });
  } catch (error) {
    return apiError(error);
  }
}
