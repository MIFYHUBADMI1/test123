import { apiError, json, readJson, requestAgent, requestIp } from '@/lib/api';
import { countAdmins, createUser, signIn } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { rateLimit } from '@/lib/rate-limit';
import { cleanEmail, cleanName, cleanPassword, ValidationError } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    await ensureBootstrap();
    const limit = rateLimit(`setup:${requestIp(request)}`, 6, 10 * 60_000);
    if (!limit.ok) return json({ error: 'Too many attempts. Try again later.' }, 429);

    if ((await countAdmins()) > 0) {
      throw new ValidationError('An administrator already exists. Sign in instead.');
    }

    const body = await readJson(request);
    const user = await createUser({
      email: cleanEmail(body.email),
      name: cleanName(body.name),
      password: cleanPassword(body.password),
      role: 'admin',
      plan: 'business',
    });
    const result = await signIn(user.email, String(body.password ?? ''), requestAgent(request));
    if (!result.ok) return json({ error: result.error }, 400);
    return json({ ok: true, redirect: '/admin' });
  } catch (error) {
    return apiError(error);
  }
}
