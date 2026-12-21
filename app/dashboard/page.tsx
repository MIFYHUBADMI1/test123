import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getSettings, listUserWaitlists, listSignupsForWaitlists, referralStats } from '@/lib/repo';
import { planById } from '@/lib/plans';
import { formatNumber, timeAgo } from '@/lib/format';
import { waitlistUrl } from '@/lib/links';
import { Alert, Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import CountUp from '@/components/count-up';
import MiniChart from '@/components/mini-chart';
import Reveal from '@/components/reveal';
import { Chart, LinkIcon, Users, Bolt } from '@/components/icons';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Manage your waitlists, signups and referrals.',
  robots: { index: false, follow: false },
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; plan?: string }>;
}) {
  const params = await searchParams;
  const user = await requireUser('/dashboard');
  const [settings, waitlists] = await Promise.all([getSettings(), listUserWaitlists(user.id)]);
  const allSignups = await listSignupsForWaitlists(waitlists.map((item) => item.id)).catch(() => []);
  const signups = allSignups
    .slice()
    .sort((a, b) => new Date(b.signedUpAt).getTime() - new Date(a.signedUpAt).getTime())
    .slice(0, 6);
  const plan = planById(settings.plans, user.plan);
  const stats = await Promise.all(
    waitlists.map(async (waitlist) => ({ waitlist, referrals: await referralStats(waitlist.id) })),
  );
  const totalSignups = waitlists.reduce((sum, item) => sum + item.signupCount, 0);
  const totalReferrals = waitlists.reduce((sum, item) => sum + item.referralCount, 0);
  const owned = new Set(waitlists.map((item) => item.id));
  const days = Array.from({ length: 7 }).map((_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const count = allSignups.filter((row) => {
      if (!owned.has(String(row.waitlistId ?? ''))) return false;
      const at = new Date(String(row.signedUpAt ?? 0)).getTime();
      return at >= day.getTime() && at < next.getTime();
    }).length;
    return { label: day.toLocaleDateString('en-US', { weekday: 'narrow' }), count };
  });

  return (
    <div className="shell py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-1.5 font-display text-4xl text-ink">Hello, {user.name.split(' ')[0]}.</h1>
          <p className="mt-2 text-sm text-ink-mute">
            {waitlists.length === 0
              ? 'Your first waitlist takes about five minutes.'
              : `${waitlists.length} waitlist${waitlists.length === 1 ? '' : 's'} · ${formatNumber(
                  totalSignups,
                )} signups · ${formatNumber(totalReferrals)} referrals`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/account" className="btn-ghost">
            Account
          </Link>
          <Link href="/waitlists/new" className="btn-accent">
            New waitlist
          </Link>
        </div>
      </div>

      {params.checkout === 'success' ? (
        <div className="mt-6">
          <Alert tone="success" title="Checkout complete">
            Payment was received. Your plan will update as soon as the payment feed confirms it —
            the owner can verify it in the admin console.
          </Alert>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal>
          <Stat label="Plan" value={plan.name} hint={`${plan.maxWaitlists} waitlists included`} icon={<Bolt className="h-4 w-4" />} />
        </Reveal>
        <Reveal delay={60}>
          <Stat label="Waitlists" value={`${waitlists.length}/${plan.maxWaitlists}`} icon={<Chart className="h-4 w-4" />} />
        </Reveal>
        <Reveal delay={120}>
          <Stat
            label="Total signups"
            value={<CountUp value={totalSignups} />}
            tone="accent"
            icon={<Users className="h-4 w-4" />}
          />
        </Reveal>
        <Reveal delay={180}>
          <Stat
            label="Referrals"
            value={<CountUp value={totalReferrals} />}
            icon={<LinkIcon className="h-4 w-4" />}
          />
        </Reveal>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <SectionHeading eyebrow="Your launches" title="Waitlists" />
          <div className="mt-4 space-y-3">
            {waitlists.length === 0 ? (
              <EmptyState
                title="No waitlists yet"
                description="Create a page, share the link, and watch the queue build before launch day."
                action={
                  <Link href="/waitlists/new" className="btn-accent">
                    Create your first waitlist
                  </Link>
                }
              />
            ) : (
              stats.map(({ waitlist, referrals }) => (
                <Card key={waitlist.id} className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl text-ink">{waitlist.title}</h3>
                        <Badge tone={waitlist.launchedAt ? 'success' : waitlist.isActive ? 'info' : 'neutral'}>
                          {waitlist.launchedAt ? 'Launched' : waitlist.isActive ? 'Open' : 'Paused'}
                        </Badge>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-mute">{waitlist.description}</p>
                      <p className="mt-2 font-mono text-[11px] text-ink-mute">{waitlistUrl(waitlist.slug)}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link href={`/w/${waitlist.slug}`} className="btn-ghost px-3 py-1.5 text-xs">
                        View page
                      </Link>
                      <Link href={`/waitlists/${waitlist.id}`} className="btn-primary px-3 py-1.5 text-xs">
                        Manage
                      </Link>
                    </div>
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-paper-line pt-3 text-xs text-ink-mute">
                    <div>
                      <dt>Signups</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(waitlist.signupCount)}</dd>
                    </div>
                    <div>
                      <dt>Referrals</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(referrals.total)}</dd>
                    </div>
                    <div>
                      <dt>Created</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink">{timeAgo(waitlist.createdAt)}</dd>
                    </div>
                  </dl>
                </Card>
              ))
            )}
          </div>
        </section>

        <aside className="space-y-6">
          <Card className="p-5">
            <MiniChart days={days} />
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Plan usage</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">{plan.name}</h2>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-sunk">
              <div
                className="h-full rounded-full bg-ember"
                style={{ width: `${Math.min(100, (waitlists.length / plan.maxWaitlists) * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-mute">
              {waitlists.length} of {plan.maxWaitlists} waitlists used
            </p>
            <Link href="/pricing" className="btn-ghost mt-4 w-full text-xs">
              Compare plans
            </Link>
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Recent signups</p>
            {signups.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">No signups yet. Share your first link.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {signups.map((signup) => (
                  <li key={signup.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-ink-soft">{signup.email}</span>
                    <span className="shrink-0 text-[11px] text-ink-mute">{timeAgo(signup.signedUpAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
