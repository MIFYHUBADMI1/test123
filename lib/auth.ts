import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { adminSeed, isProduction, siteUrl } from './config';
import { sendEmail } from './atai';
import { getStore, Row } from './store';
import { TABLES } from './tables';
import type { SessionRow, UserRow } from './types';
import { cleanEmail, cleanName, cleanPassword, ValidationError } from './validation';

const scrypt = promisify(scryptCallback) as (password: string, salt: string, length: number) => Promise<Buffer>;

export const SESSION_COOKIE = 'wl_session';
const SESSION_DAYS = 7;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  const [scheme, salt, hash] = String(stored ?? '').split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const key = await scrypt(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return expected.length === key.length && timingSafeEqual(expected, key);
}

const REFERRAL_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateReferralCode(): string {
  const bytes = randomBytes(8);
  return Array.from(bytes, (byte) => REFERRAL_ALPHABET[byte % REFERRAL_ALPHABET.length]).join('');
}

export const toUser = (row: Row | null): UserRow | null => {
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email ?? ''),
    name: String(row.name ?? ''),
    role: row.role === 'admin' ? 'admin' : 'user',
    status: row.status === 'suspended' ? 'suspended' : row.status === 'pending' ? 'pending' : 'active',
    passwordHash: String(row.passwordHash ?? ''),
    referralCode: String(row.referralCode ?? ''),
    referralCount: Number(row.referralCount ?? 0),
    plan: String(row.plan ?? 'free'),
    createdAt: String(row.createdAt ?? new Date().toISOString()),
    lastLogin: row.lastLogin ? String(row.lastLogin) : null,
    settings: (row.settings as Record<string, unknown>) ?? null,
  };
};

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await getStore().list(TABLES.user, { email: email.trim().toLowerCase() }, { limit: 1 });
  return toUser(rows[0] ?? null);
}

export async function findUserById(id: string): Promise<UserRow | null> {
  return toUser(await getStore().get(TABLES.user, id));
}

async function uniqueReferralCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateReferralCode();
    const existing = await getStore().list(TABLES.user, { referralCode: code }, { limit: 1 });
    if (existing.length === 0) return code;
  }
  return `${generateReferralCode()}${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

export async function createUser(input: {
  email: string;
  name: string;
  password: string;
  role?: 'user' | 'admin';
  status?: UserRow['status'];
  plan?: string;
}): Promise<UserRow> {
  const email = cleanEmail(input.email);
  const name = cleanName(input.name);
  const password = cleanPassword(input.password);
  const existing = await findUserByEmail(email);
  if (existing) throw new ValidationError('An account with that email already exists.');
  const row = await getStore().create(TABLES.user, {
    email,
    name,
    role: input.role ?? 'user',
    status: input.status ?? 'active',
    passwordHash: await hashPassword(password),
    referralCode: await uniqueReferralCode(),
    referralCount: 0,
    plan: input.plan ?? 'free',
    createdAt: new Date().toISOString(),
    lastLogin: null,
    settings: { emailUpdates: true, productNews: false },
  });
  return toUser(row)!;
}

export async function ensureReferralCode(user: UserRow): Promise<string> {
  if (user.referralCode) return user.referralCode;
  const code = await uniqueReferralCode();
  await getStore().update(TABLES.user, user.id, { referralCode: code });
  return code;
}

export async function countAdmins(): Promise<number> {
  const admins = await getStore().list(TABLES.user, { role: 'admin' });
  return admins.length;
}

/**
 * Idempotently seeds the first administrator from ADMIN_EMAIL / ADMIN_PASSWORD.
 * When the variables are absent the owner creates the first admin through
 * /admin/setup instead, and that path closes once an admin exists.
 */
export async function ensureAdminSeed(): Promise<{ seeded: boolean; error?: string }> {
  const { email, password } = adminSeed();
  if (!email || !password) return { seeded: false };
  if (password.length < 8) return { seeded: false, error: 'ADMIN_PASSWORD must be at least 8 characters.' };
  const store = getStore();
  const existing = await findUserByEmail(email);
  if (!existing) {
    await store.create(TABLES.user, {
      email,
      name: 'Owner',
      role: 'admin',
      status: 'active',
      passwordHash: await hashPassword(password),
      referralCode: await uniqueReferralCode(),
      referralCount: 0,
      plan: 'business',
      createdAt: new Date().toISOString(),
      lastLogin: null,
      settings: { emailUpdates: true, productNews: false },
    });
    return { seeded: true };
  }
  const updates: Record<string, unknown> = {};
  if (existing.role !== 'admin') updates.role = 'admin';
  if (existing.status !== 'active') updates.status = 'active';
  if (!(await verifyPassword(password, existing.passwordHash))) {
    updates.passwordHash = await hashPassword(password);
  }
  if (!existing.referralCode) updates.referralCode = await uniqueReferralCode();
  if (Object.keys(updates).length > 0) await store.update(TABLES.user, existing.id, updates);
  return { seeded: true };
}

export async function createSession(userId: string, userAgent: string | null): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await getStore().create(TABLES.session, {
    userId,
    tokenHash: sha256(token),
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    userAgent,
  });
  return token;
}

export async function setSessionCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction(),
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: isProduction(), path: '/', maxAge: 0 });
}

export interface SessionContext {
  user: UserRow;
  session: SessionRow;
}

export async function readSession(): Promise<SessionContext | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const store = getStore();
  const rows = await store.list(TABLES.session, { tokenHash: sha256(token) }, { limit: 1 });
  const row = rows[0];
  if (!row) return null;
  const expiresAt = new Date(String(row.expiresAt ?? 0)).getTime();
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    await store.remove(TABLES.session, String(row.id));
    return null;
  }
  const user = await findUserById(String(row.userId));
  if (!user || user.status !== 'active') return null;
  return {
    user,
    session: {
      id: String(row.id),
      userId: String(row.userId),
      tokenHash: String(row.tokenHash),
      createdAt: String(row.createdAt ?? ''),
      expiresAt: String(row.expiresAt ?? ''),
      userAgent: row.userAgent ? String(row.userAgent) : null,
    },
  };
}

export const currentUser = cache(async (): Promise<UserRow | null> => {
  try {
    const context = await readSession();
    return context?.user ?? null;
  } catch (error) {
    console.error('[auth] session read failed', error);
    return null;
  }
});

export async function signIn(
  email: string,
  password: string,
  userAgent: string | null,
): Promise<{ ok: true; user: UserRow } | { ok: false; error: string }> {
  const user = await findUserByEmail(email);
  if (!user) return { ok: false, error: 'Email or password is incorrect.' };
  if (user.status === 'suspended') return { ok: false, error: 'This account is suspended. Contact support.' };
  if (!(await verifyPassword(password, user.passwordHash))) {
    return { ok: false, error: 'Email or password is incorrect.' };
  }
  const token = await createSession(user.id, userAgent);
  await setSessionCookie(token);
  await getStore().update(TABLES.user, user.id, { lastLogin: new Date().toISOString() });
  return { ok: true, user };
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const store = getStore();
    const rows = await store.list(TABLES.session, { tokenHash: sha256(token) });
    await Promise.all(rows.map((row) => store.remove(TABLES.session, String(row.id))));
  }
  await clearSessionCookie();
}

const RESET_TTL_MS = 30 * 60 * 1000;

/**
 * Issues a single-use reset link. Always reports success so the endpoint
 * cannot be used to enumerate accounts.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await findUserByEmail(email);
  if (!user) return;
  const token = `${user.id}.${randomBytes(24).toString('hex')}`;
  const settings = {
    ...(user.settings ?? {}),
    resetTokenHash: sha256(token),
    resetExpiresAt: Date.now() + RESET_TTL_MS,
  };
  await getStore().update(TABLES.user, user.id, { settings });
  await sendEmail({
    to: [user.email],
    subject: 'Reset your waitelisted password',
    text: [
      `Hi ${user.name.split(' ')[0] || 'there'},`,
      '',
      'Use the link below to choose a new password. It expires in 30 minutes and works once.',
      `${siteUrl()}/reset-password?token=${encodeURIComponent(token)}`,
      '',
      'If you did not ask for this, you can ignore the email.',
    ].join('\n'),
  });
}

export async function resetPassword(
  token: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const separator = token.indexOf('.');
  const userId = separator > 0 ? token.slice(0, separator) : '';
  if (!userId) return { ok: false, error: 'This reset link is invalid or has expired.' };
  const user = await findUserById(userId);
  if (!user) return { ok: false, error: 'This reset link is invalid or has expired.' };
  const settings = user.settings ?? {};
  const expected = String(settings.resetTokenHash ?? '');
  const actual = sha256(token);
  if (!expected || expected.length !== actual.length) {
    return { ok: false, error: 'This reset link is invalid or has expired.' };
  }
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(actual))) {
    return { ok: false, error: 'This reset link is invalid or has expired.' };
  }
  if (Number(settings.resetExpiresAt ?? 0) < Date.now()) {
    return { ok: false, error: 'This reset link has expired. Request a new one.' };
  }

  const nextSettings = { ...settings };
  delete nextSettings.resetTokenHash;
  delete nextSettings.resetExpiresAt;
  await getStore().update(TABLES.user, user.id, {
    passwordHash: await hashPassword(cleanPassword(password)),
    settings: nextSettings,
  });

  const sessions = await getStore().list(TABLES.session, { userId: user.id });
  await Promise.all(sessions.map((row) => getStore().remove(TABLES.session, String(row.id))));
  return { ok: true };
}

export async function requireUser(nextPath = '/dashboard'): Promise<UserRow> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function requireAdmin(): Promise<UserRow> {
  const user = await currentUser();
  if (!user) redirect('/admin/signin');
  if (user.role !== 'admin') redirect('/?denied=admin');
  return user;
}
