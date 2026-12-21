import { json, readJson, requestIp } from '@/lib/api';
import { requestPasswordReset } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { cleanEmail } from '@/lib/validation';

export async function POST(request: Request) {
  const limit = rateLimit(`forgot:${requestIp(request)}`, 5, 10 * 60_000);
  if (!limit.ok) {
    return json({ error: 'Too many reset requests. Try again shortly.' }, 429);
  }
  try {
    const body = await readJson(request);
    await requestPasswordReset(cleanEmail(body.email));
  } catch {
    // Identical response for invalid or unknown addresses: no account enumeration.
  }
  return json({
    ok: true,
    message: 'If that email has an account, a reset link is on its way.',
  });
}
