import { apiError, json, readJson, requestIp } from '@/lib/api';
import { createMessage } from '@/lib/repo';
import { rateLimit } from '@/lib/rate-limit';
import { cleanEmail, cleanMultiline, cleanName, cleanText } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`contact:${requestIp(request)}`, 5, 10 * 60_000);
    if (!limit.ok) return json({ error: 'Too many messages. Try again later.' }, 429);

    const body = await readJson(request);
    await createMessage({
      name: cleanName(body.name),
      email: cleanEmail(body.email),
      subject: cleanText(body.subject, 120, 'Subject'),
      message: cleanMultiline(body.message, 4000, 'Message'),
    });
    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
