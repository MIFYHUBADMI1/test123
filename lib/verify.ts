import { createHmac, timingSafeEqual } from 'node:crypto';

const secret = () =>
  process.env.VERIFY_SECRET?.trim() ||
  [process.env.ADMIN_PASSWORD, process.env.ATAI_API_KEY].filter(Boolean).join(':') ||
  'waitelisted-local-verification';

function signature(waitlistId: string, signupId: string): string {
  return createHmac('sha256', secret())
    .update(`${waitlistId}:${signupId}`)
    .digest('base64url')
    .slice(0, 32);
}

export function verificationToken(waitlistId: string, signupId: string): string {
  return `${signupId}.${signature(waitlistId, signupId)}`;
}

export function parseVerificationToken(token: string): { signupId: string; signature: string } | null {
  const separator = token.indexOf('.');
  if (separator < 1) return null;
  const signupId = token.slice(0, separator);
  const provided = token.slice(separator + 1);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(signupId) || !/^[A-Za-z0-9_-]{16,64}$/.test(provided)) return null;
  return { signupId, signature: provided };
}

export function verificationMatches(
  waitlistId: string,
  signupId: string,
  provided: string,
): boolean {
  const expected = signature(waitlistId, signupId);
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
