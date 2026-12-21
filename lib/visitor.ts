import { cookies } from 'next/headers';

const COOKIE = 'wl_vid';

export async function readVisitorId(): Promise<string | undefined> {
  try {
    const jar = await cookies();
    const value = jar.get(COOKIE)?.value;
    return value && /^[a-zA-Z0-9-]{8,64}$/.test(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Reads the anonymous visitor id, creating and persisting one when allowed (route handlers only). */
export async function ensureVisitorId(): Promise<string> {
  const existing = await readVisitorId();
  if (existing) return existing;
  const value = crypto.randomUUID();
  try {
    const jar = await cookies();
    jar.set(COOKIE, value, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  } catch {
    // Server components cannot set cookies; the id still scopes this request's event.
  }
  return value;
}
