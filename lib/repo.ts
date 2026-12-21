import { BRAND, siteUrl } from './config';
import { cache } from 'react';
import { getStore, Row } from './store';
import { TABLES } from './tables';
import { DEFAULT_PLANS, Plan } from './plans';
import type { ContactMessageRow, ReferralRow, SignupRow, UserRow, WaitlistRow } from './types';
import { sendEmail, track } from './atai';
import { isDeliverableEmail } from './validation';
import { verificationToken } from './verify';

export interface SiteSettings {
  siteName: string;
  tagline: string;
  supportEmail: string;
  plans: Plan[];
  notifyOnSignup: boolean;
  notifyOnLaunch: boolean;
  referralRewardText: string;
  referralMilestone: number;
  featureFlags: { aiCopy: boolean; referrals: boolean; publicDirectory: boolean };
  legal: { terms: string; privacy: string; updatedAt: string };
}

export const DEFAULT_TERMS = `These Terms of Service govern your use of ${BRAND}.

1. Accounts
You must provide accurate information when you create an account and keep your credentials secure. You are responsible for activity under your account.

2. Acceptable use
Do not use ${BRAND} to collect data you have no right to collect, to send unsolicited bulk email, or to break any applicable law. We may suspend accounts that abuse the service.

3. Your waitlist data
You own the email addresses you collect. You grant us the limited licence needed to store and process that data so we can run the service for you. You must give your signups a lawful basis for the emails you send them.

4. Plans and payment
Paid plans renew monthly until cancelled. Payments are processed through our payment runtime; we never see or store card details. Cancel at any time and your plan stays active until the end of the current period.

5. Refunds
Refund requests are reviewed case by case. Contact support within 14 days of a charge.

6. Availability
We work to keep the service online but do not promise uninterrupted availability. Planned maintenance is announced in advance where practical.

7. Ending your use
You can delete your waitlists and close your account at any time. We may suspend or close accounts that violate these terms.

8. Changes
We may update these terms. Material changes are announced to account holders by email before they take effect.`;

export const DEFAULT_PRIVACY = `${BRAND} collects the minimum data needed to run waitlists.

What we collect
- Account data: your name, email address, and a hashed password.
- Waitlist data: the waitlists you create and the email addresses people submit to them.
- Usage data: first-party product analytics events (page views, signups, referrals) stored inside our own runtime. We do not sell this data and we do not load third-party ad trackers.

Why we collect it
To operate your waitlists, send the notifications you ask us to send, measure how launches perform, and keep the service secure.

Who can see it
You see your own waitlists and signups. The site owner sees aggregate business data in the admin console. We do not share personal data with third parties except the infrastructure needed to run the service.

Cookies
We set one essential session cookie so you stay signed in. Analytics events use a first-party identifier stored in your browser; you can clear it at any time.

Your rights
You can request a copy of your data, correct it, or ask us to delete it by emailing support. Waitlist subscribers can unsubscribe from every email we send.

Retention
We keep waitlist signups while the waitlist exists and for 30 days after deletion, then remove them.

Contact
Questions about this policy go to the support address published on the site.`;

export const defaultSettings = (): SiteSettings => ({
  siteName: BRAND,
  tagline: 'Build your audience before you build the launch.',
  supportEmail: 'support@waitelisted.app',
  plans: DEFAULT_PLANS,
  notifyOnSignup: true,
  notifyOnLaunch: true,
  referralRewardText:
    'Move up the list by sharing your link — every friend who joins pushes you one place higher.',
  referralMilestone: 3,
  featureFlags: { aiCopy: true, referrals: true, publicDirectory: true },
  legal: { terms: DEFAULT_TERMS, privacy: DEFAULT_PRIVACY, updatedAt: new Date().toISOString() },
});

const SETTINGS_KEY = 'site';

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const defaults = defaultSettings();
  try {
    const rows = await getStore().list(TABLES.setting, { key: SETTINGS_KEY }, { limit: 1 });
    if (rows.length === 0) return defaults;
    const value = (rows[0].value ?? {}) as Partial<SiteSettings>;
    return {
      ...defaults,
      ...value,
      plans: Array.isArray(value.plans) && value.plans.length > 0 ? (value.plans as Plan[]) : defaults.plans,
      featureFlags: { ...defaults.featureFlags, ...(value.featureFlags ?? {}) },
      legal: { ...defaults.legal, ...(value.legal ?? {}) },
    };
  } catch (error) {
    console.error('[repo] settings read failed', error);
    return defaults;
  }
});

export async function saveSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSettings();
  const next: SiteSettings = { ...current, ...patch };
  const store = getStore();
  const rows = await store.list(TABLES.setting, { key: SETTINGS_KEY }, { limit: 1 });
  if (rows.length === 0) {
    await store.create(TABLES.setting, { key: SETTINGS_KEY, value: next });
  } else {
    await store.update(TABLES.setting, String(rows[0].id), { value: next });
  }
  return next;
}

export const toWaitlist = (row: Row | null): WaitlistRow | null => {
  if (!row) return null;
  return {
    id: String(row.id),
    ownerId: String(row.ownerId ?? ''),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    productName: String(row.productName ?? ''),
    productUrl: row.productUrl ? String(row.productUrl) : null,
    widgetColor: String(row.widgetColor ?? '#D4502E'),
    widgetText: row.widgetText ? String(row.widgetText) : null,
    isActive: row.isActive !== false,
    launchAt: row.launchAt ? String(row.launchAt) : null,
    launchedAt: row.launchedAt ? String(row.launchedAt) : null,
    createdAt: String(row.createdAt ?? new Date().toISOString()),
    signupCount: Number(row.signupCount ?? 0),
    referralCount: Number(row.referralCount ?? 0),
  };
};

export const toSignup = (row: Row | null): SignupRow | null => {
  if (!row) return null;
  return {
    id: String(row.id),
    waitlistId: String(row.waitlistId ?? ''),
    userId: row.userId ? String(row.userId) : null,
    email: String(row.email ?? ''),
    name: row.name ? String(row.name) : null,
    referredBy: row.referredBy ? String(row.referredBy) : null,
    signedUpAt: String(row.signedUpAt ?? row.createdAt ?? new Date().toISOString()),
    isVerified: row.isVerified === true,
    status: row.status === 'bounced' || row.status === 'unsubscribed' ? row.status : 'active',
    accessGranted: row.accessGranted === true,
  };
};

export async function listUserWaitlists(userId: string): Promise<WaitlistRow[]> {
  const rows = await getStore().list(TABLES.waitlist, { ownerId: userId }, {
    sortBy: 'createdAt',
    sortDirection: 'desc',
  });
  return rows.map((row) => toWaitlist(row)!).filter(Boolean);
}

export async function listAllWaitlists(limit = 200): Promise<WaitlistRow[]> {
  const rows = await getStore().list(TABLES.waitlist, undefined, {
    sortBy: 'createdAt',
    sortDirection: 'desc',
    limit,
  });
  return rows.map((row) => toWaitlist(row)!).filter(Boolean);
}

export async function getWaitlistById(id: string): Promise<WaitlistRow | null> {
  return toWaitlist(await getStore().get(TABLES.waitlist, id));
}

export const getWaitlistBySlug = cache(async (slug: string): Promise<WaitlistRow | null> => {
  const rows = await getStore().list(TABLES.waitlist, { slug }, { limit: 1 });
  return toWaitlist(rows[0] ?? null);
});

export async function uniqueSlug(base: string): Promise<string> {
  const store = getStore();
  let candidate = base;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const existing = await store.list(TABLES.waitlist, { slug: candidate }, { limit: 1 });
    if (existing.length === 0) return candidate;
    candidate = `${base}-${attempt + 2}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function listSignups(
  waitlistId: string,
  options: { status?: string; limit?: number } = {},
): Promise<SignupRow[]> {
  const filter: Row = { waitlistId };
  if (options.status && options.status !== 'all') filter.status = options.status;
  const rows = await getStore().list(TABLES.signup, filter, {
    sortBy: 'signedUpAt',
    sortDirection: 'desc',
    limit: options.limit ?? 500,
  });
  return rows.map((row) => toSignup(row)!).filter(Boolean);
}

/** High enough to count every signup a plan allows in one query. */
export const FULL_SCAN = 100_000;

export async function countSignups(waitlistId: string): Promise<number> {
  const rows = await getStore().list(TABLES.signup, { waitlistId }, { limit: FULL_SCAN });
  return rows.length;
}

export async function referralStats(waitlistId: string): Promise<{ total: number; completed: number }> {
  const rows = await getStore().list(TABLES.referral, { waitlistId }, { limit: FULL_SCAN });
  return { total: rows.length, completed: rows.filter((row) => row.status === 'completed').length };
}

/** Stable per-signup invite code derived from the row id, so no extra column is needed. */
export function signupCode(signupId: string): string {
  return signupId.replace(/-/g, '').slice(0, 8).toUpperCase();
}

export interface JoinResult {
  signup: SignupRow;
  alreadySignedUp: boolean;
  position: number;
  referralCode: string | null;
  referralCount: number;
  milestone: number;
  accessGranted: boolean;
  emailSent: boolean;
  emailError?: string;
  emailSkipped?: boolean;
  emailNote?: string;
}

export async function joinWaitlist(input: {
  waitlist: WaitlistRow;
  email: string;
  name: string | null;
  referredByCode: string | null;
  userId: string | null;
  visitorId?: string;
}): Promise<JoinResult> {
  const store = getStore();
  const settings = await getSettings();
  const existingRows = await store.list(
    TABLES.signup,
    { waitlistId: input.waitlist.id, email: input.email },
    { limit: 1 },
  );
  const existing = toSignup(existingRows[0] ?? null);
  if (existing) {
    const existingReferrals = await store.list(
      TABLES.referral,
      { waitlistId: input.waitlist.id, referrerId: existing.id },
      { limit: FULL_SCAN },
    );
    return {
      signup: existing,
      alreadySignedUp: true,
      position: await countSignups(input.waitlist.id),
      referralCode: signupCode(existing.id),
      referralCount: existingReferrals.length,
      milestone: settings.referralMilestone,
      accessGranted: existing.accessGranted,
      emailSent: false,
    };
  }

  const now = new Date().toISOString();
  const signup = toSignup(
    await store.create(TABLES.signup, {
      waitlistId: input.waitlist.id,
      userId: input.userId,
      email: input.email,
      name: input.name,
      referredBy: null,
      signedUpAt: now,
      isVerified: false,
      status: 'active',
      accessGranted: false,
    }),
  )!;

  let referred = false;
  if (settings.featureFlags.referrals && input.referredByCode) {
    const code = input.referredByCode.toUpperCase();
    const subscriberRows = await store.list(
      TABLES.signup,
      { waitlistId: input.waitlist.id },
      { limit: FULL_SCAN },
    );
    const referrerSignup = subscriberRows
      .map(toSignup)
      .find((candidate) => candidate && candidate.id !== signup.id && signupCode(candidate.id) === code);

    if (referrerSignup) {
      referred = true;
      await store.create(TABLES.referral, {
        waitlistId: input.waitlist.id,
        referrerId: referrerSignup.id,
        referredSignupId: signup.id,
        createdAt: now,
        status: 'completed',
      });
      await track('referral_completed', {
        properties: {
          waitlistId: input.waitlist.id,
          referrerId: referrerSignup.id,
          signupId: signup.id,
        },
      });
      await store.update(TABLES.signup, signup.id, { referredBy: referrerSignup.id });

      const referrerReferrals = await store.list(
        TABLES.referral,
        { waitlistId: input.waitlist.id, referrerId: referrerSignup.id },
        { limit: FULL_SCAN },
      );
      if (
        settings.referralMilestone > 0 &&
        referrerReferrals.length >= settings.referralMilestone &&
        !referrerSignup.accessGranted
      ) {
        await store.update(TABLES.signup, referrerSignup.id, {
          accessGranted: true,
          isVerified: true,
        });
        if (referrerSignup.status === 'active' && isDeliverableEmail(referrerSignup.email)) {
          await sendEmail({
            to: [referrerSignup.email],
            subject: `You unlocked early access to ${input.waitlist.title}`,
            text: [
              `You referred ${referrerReferrals.length} friends to ${input.waitlist.title} and unlocked early access.`,
              input.waitlist.productUrl ? `Start here: ${input.waitlist.productUrl}` : '',
              '',
              `Unsubscribe: ${siteUrl()}/w/${input.waitlist.slug}/unsubscribe`,
            ]
              .filter(Boolean)
              .join('\n'),
          });
        }
        await track('referral_milestone', {
          properties: {
            waitlistId: input.waitlist.id,
            signupId: referrerSignup.id,
            referrals: referrerReferrals.length,
          },
        });
      }
    } else {
      const referrerRows = await store.list(TABLES.user, { referralCode: code }, { limit: 1 });
      const referrer = referrerRows[0];
      if (referrer && String(referrer.id) !== input.userId) {
        referred = true;
        await store.create(TABLES.referral, {
          waitlistId: input.waitlist.id,
          referrerId: String(referrer.id),
          referredSignupId: signup.id,
          createdAt: now,
          status: 'completed',
        });
        await store.update(TABLES.user, String(referrer.id), {
          referralCount: Number(referrer.referralCount ?? 0) + 1,
        });
        await store.update(TABLES.signup, signup.id, { referredBy: String(referrer.id) });
      }
    }
  }

  const position = await countSignups(input.waitlist.id);
  const totals = await referralStats(input.waitlist.id);
  await store.update(TABLES.waitlist, input.waitlist.id, {
    signupCount: position,
    referralCount: totals.total,
  });
  const deliverable = isDeliverableEmail(input.email);
  const email = deliverable
    ? await sendEmail({
        to: [input.email],
        subject: `You're on the ${input.waitlist.title} list`,
        text: [
          `Thanks for joining ${input.waitlist.title}.`,
          `You are number ${position} in line.`,
          `Confirm your email: ${siteUrl()}/api/verify?token=${verificationToken(input.waitlist.id, signup.id)}`,
          `Share your invite link to move up: ${siteUrl()}/w/${input.waitlist.slug}?ref=${signupCode(signup.id)}`,
          '',
          `Unsubscribe: ${siteUrl()}/w/${input.waitlist.slug}/unsubscribe?email=${encodeURIComponent(input.email)}`,
        ].join('\n'),
      })
    : { ok: false, skipped: true };

  if (settings.notifyOnSignup) {
    const owner = await store.get(TABLES.user, input.waitlist.ownerId);
    const ownerEmail = owner ? String(owner.email ?? '') : '';
    if (ownerEmail) {
      await sendEmail({
        to: [ownerEmail],
        subject: `New signup on ${input.waitlist.title}`,
        text: `${input.email} joined ${input.waitlist.title} as number ${position}.`,
      });
    }
  }

  await track('waitlist_signup', {
    userId: input.userId ?? undefined,
    visitorId: input.visitorId,
    path: `/w/${input.waitlist.slug}`,
    properties: { waitlistId: input.waitlist.id, referred, slug: input.waitlist.slug },
  });

  return {
    signup,
    alreadySignedUp: false,
    position,
    referralCode: signupCode(signup.id),
    referralCount: 0,
    milestone: settings.referralMilestone,
    accessGranted: false,
    emailSent: email.ok,
    emailError: 'error' in email ? email.error : undefined,
    emailSkipped: 'skipped' in email ? true : undefined,
    emailNote:
      'skipped' in email
        ? 'That address uses a reserved test domain, so the signup was saved without a confirmation email.'
        : undefined,
  };
}

export async function unsubscribe(slug: string, email: string): Promise<boolean> {
  const waitlist = await getWaitlistBySlug(slug);
  if (!waitlist) return false;
  const store = getStore();
  const rows = await store.list(TABLES.signup, { waitlistId: waitlist.id, email }, { limit: 1 });
  if (rows.length === 0) return false;
  await store.update(TABLES.signup, String(rows[0].id), { status: 'unsubscribed' });
  return true;
}

export async function grantEarlyAccess(
  waitlist: WaitlistRow,
): Promise<{ granted: number; emailError?: string }> {
  const store = getStore();
  const rows = await store.list(TABLES.signup, { waitlistId: waitlist.id, status: 'active' });
  const pending = rows.filter((row) => row.accessGranted !== true);
  await Promise.all(
    pending.map((row) =>
      store.update(TABLES.signup, String(row.id), { accessGranted: true, isVerified: true }),
    ),
  );
  await store.update(TABLES.waitlist, waitlist.id, { launchedAt: new Date().toISOString() });
  let emailError: string | undefined;
  const recipients = pending
    .map((row) => String(row.email))
    .filter((email) => isDeliverableEmail(email))
    .slice(0, 50);
  if (recipients.length > 0) {
    const result = await sendEmail({
      to: recipients,
      subject: `${waitlist.title} is open`,
      text: `Early access to ${waitlist.title} is live.${
        waitlist.productUrl ? `\n\nStart here: ${waitlist.productUrl}` : ''
      }\n\nUnsubscribe: ${siteUrl()}/w/${waitlist.slug}/unsubscribe`,
    });
    if (!result.ok) emailError = result.error;
  }
  await track('early_access_granted', { properties: { waitlistId: waitlist.id, granted: pending.length } });
  return { granted: pending.length, emailError };
}

export async function logAdmin(
  admin: UserRow,
  action: string,
  targetId: string,
  details: Record<string, unknown> | null = null,
): Promise<void> {
  try {
    await getStore().create(TABLES.adminLog, {
      adminId: admin.id,
      adminEmail: admin.email,
      action,
      targetId,
      details,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[repo] admin log failed', error);
  }
}

export interface Metrics {
  users: number;
  waitlists: number;
  signups: number;
  referrals: number;
  messages: number;
  activeWaitlists: number;
  newUsers7d: number;
  newSignups7d: number;
}

export async function businessMetrics(): Promise<Metrics> {
  const store = getStore();
  const [users, waitlists, signups, referrals, messages] = await Promise.all([
    store.list(TABLES.user),
    store.list(TABLES.waitlist),
    store.list(TABLES.signup),
    store.list(TABLES.referral),
    store.list(TABLES.message),
  ]);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = (row: Row, key: string) => new Date(String(row[key] ?? 0)).getTime() >= weekAgo;
  return {
    users: users.length,
    waitlists: waitlists.length,
    signups: signups.length,
    referrals: referrals.length,
    messages: messages.length,
    activeWaitlists: waitlists.filter((row) => row.isActive !== false).length,
    newUsers7d: users.filter((row) => recent(row, 'createdAt')).length,
    newSignups7d: signups.filter((row) => recent(row, 'signedUpAt')).length,
  };
}

export async function listSignupsForWaitlists(
  waitlistIds: string[],
  perWaitlist = 2000,
): Promise<SignupRow[]> {
  if (waitlistIds.length === 0) return [];
  const lists = await Promise.all(
    waitlistIds.map((waitlistId) =>
      getStore().list(
        TABLES.signup,
        { waitlistId },
        { limit: perWaitlist, sortBy: 'signedUpAt', sortDirection: 'desc' },
      ),
    ),
  );
  return lists.flat().map((row) => toSignup(row)!).filter(Boolean);
}

export async function recentSignups(limit = 8): Promise<SignupRow[]> {
  const rows = await getStore().list(TABLES.signup, undefined, {
    sortBy: 'signedUpAt',
    sortDirection: 'desc',
    limit,
  });
  return rows.map((row) => toSignup(row)!).filter(Boolean);
}

export async function recentAdminLog(limit = 10): Promise<Row[]> {
  return getStore().list(TABLES.adminLog, undefined, { sortBy: 'createdAt', sortDirection: 'desc', limit });
}

export async function listReferrals(waitlistId?: string, limit = 200): Promise<ReferralRow[]> {
  const rows = await getStore().list(TABLES.referral, waitlistId ? { waitlistId } : undefined, {
    sortBy: 'createdAt',
    sortDirection: 'desc',
    limit,
  });
  return rows.map((row) => ({
    id: String(row.id),
    waitlistId: String(row.waitlistId ?? ''),
    referrerId: String(row.referrerId ?? ''),
    referredSignupId: String(row.referredSignupId ?? ''),
    createdAt: String(row.createdAt ?? ''),
    status: row.status === 'completed' ? 'completed' : 'active',
  }));
}

export async function listMessages(): Promise<ContactMessageRow[]> {
  const rows = await getStore().list(TABLES.message, undefined, {
    sortBy: 'createdAt',
    sortDirection: 'desc',
    limit: 200,
  });
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ''),
    email: String(row.email ?? ''),
    subject: String(row.subject ?? ''),
    message: String(row.message ?? ''),
    status: row.status === 'read' || row.status === 'closed' ? row.status : 'new',
    createdAt: String(row.createdAt ?? ''),
  }));
}

export async function createMessage(
  input: Omit<ContactMessageRow, 'id' | 'status' | 'createdAt'>,
): Promise<void> {
  await getStore().create(TABLES.message, {
    ...input,
    status: 'new',
    createdAt: new Date().toISOString(),
  });
  await track('contact_message', { properties: { subject: input.subject } });
}
