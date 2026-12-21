import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getSettings } from '@/lib/repo';
import { planById } from '@/lib/plans';
import { formatDate } from '@/lib/format';
import { Badge, Card } from '@/components/ui';
import AccountForm from '@/components/account-form';
import { SignOutButton } from '@/components/auth-form';

export const metadata: Metadata = {
  title: 'Account',
  description: 'Manage your profile, plan and notification preferences.',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await requireUser('/account');
  const settings = await getSettings();
  const plan = planById(settings.plans, user.plan);
  const prefs = (user.settings ?? {}) as { emailUpdates?: boolean; productNews?: boolean; avatar?: string | null };

  return (
    <div className="shell max-w-3xl py-12">
      <p className="eyebrow">Account</p>
      <h1 className="mt-1.5 font-display text-4xl text-ink">Your details</h1>
      <p className="mt-2 text-sm text-ink-mute">Signed in as {user.email}</p>

      <div className="mt-8 grid gap-6">
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Plan</p>
              <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-ink">
                {plan.name}
                {user.role === 'admin' ? <Badge tone="success">Owner</Badge> : null}
              </p>
              <p className="mt-1 text-sm text-ink-mute">
                {plan.maxWaitlists} waitlists · up to {plan.maxSignups.toLocaleString()} signups each
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/pricing" className="btn-ghost">
                Change plan
              </Link>
              {user.role === 'admin' ? (
                <Link href="/admin" className="btn-primary">
                  Owner console
                </Link>
              ) : null}
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-ink">Profile</h2>
          <div className="mt-4">
            <AccountForm
              name={user.name}
              emailUpdates={prefs.emailUpdates !== false}
              productNews={prefs.productNews === true}
              avatar={prefs.avatar ?? null}
            />
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-ink">Your referral code</h2>
          <p className="mt-2 text-sm text-ink-mute">
            Share any waitlist with your code and referrals are credited to you.
          </p>
          <p className="mt-3 inline-block rounded-lg border border-paper-line bg-paper-sunk px-3 py-2 font-mono text-sm text-ink">
            {user.referralCode || '—'}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-paper-line pt-4 text-sm">
            <div>
              <dt className="eyebrow">Referrals credited</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink">{user.referralCount}</dd>
            </div>
            <div>
              <dt className="eyebrow">Member since</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-ink">Session</h2>
          <p className="mt-2 text-sm text-ink-mute">
            Signing out ends this session everywhere it is used on this device.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <SignOutButton />
            <Link href="/terms" className="btn-quiet">
              Terms
            </Link>
            <Link href="/privacy" className="btn-quiet">
              Privacy
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
