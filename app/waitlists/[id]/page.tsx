import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import {
  getSettings,
  getWaitlistById,
  listSignups,
  referralStats,
  listReferrals,
} from '@/lib/repo';
import { formatDateTime, formatNumber, timeAgo } from '@/lib/format';
import { referralUrl, shareTargets, waitlistUrl } from '@/lib/links';
import { Badge, Breadcrumbs, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import ShareBox from '@/components/share-box';
import WaitlistForm from '@/components/waitlist-form';
import { DeleteWaitlistButton, LaunchButton, SignupRowActions } from '@/components/manage-actions';

export const metadata: Metadata = {
  title: 'Manage waitlist',
  robots: { index: false, follow: false },
};

const statuses = ['all', 'active', 'unsubscribed', 'bounced'] as const;

export default async function ManageWaitlistPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { id } = await params;
  const { status: statusParam } = await searchParams;
  const user = await requireUser(`/waitlists/${id}`);
  const waitlist = await getWaitlistById(id);
  if (!waitlist) notFound();
  if (waitlist.ownerId !== user.id && user.role !== 'admin') notFound();

  const status = statuses.includes((statusParam ?? 'all') as (typeof statuses)[number])
    ? (statusParam ?? 'all')
    : 'all';
  const [settings, signups, referrals, allSignups] = await Promise.all([
    getSettings(),
    listSignups(id, { status, limit: 300 }),
    referralStats(id),
    listSignups(id, { status: 'all', limit: 5000 }),
  ]);
  const leaders = new Map<string, number>();
  for (const signup of allSignups) {
    if (signup.referredBy) leaders.set(signup.referredBy, (leaders.get(signup.referredBy) ?? 0) + 1);
  }
  const topReferrers = [...leaders.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const emailBySignupId = new Map(allSignups.map((signup) => [signup.id, signup.email]));
  const referrerLabel = (referrerId: string) =>
    referrerId === user.id
      ? 'You'
      : emailBySignupId.get(referrerId) ?? `Account ${referrerId.slice(0, 8)}`;
  const referralRows = await listReferrals(id, 20);
  const pendingAccess = allSignups.filter((signup) => !signup.accessGranted && signup.status === 'active').length;
  const url = waitlistUrl(waitlist.slug);

  return (
    <div className="shell py-10">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: waitlist.title },
        ]}
      />

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-4xl text-ink">{waitlist.title}</h1>
            <Badge tone={waitlist.launchedAt ? 'success' : waitlist.isActive ? 'info' : 'neutral'}>
              {waitlist.launchedAt ? 'Launched' : waitlist.isActive ? 'Open' : 'Paused'}
            </Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-mute">{waitlist.description}</p>
          <p className="mt-2 font-mono text-[11px] text-ink-mute">
            /w/{waitlist.slug} · created {formatDateTime(waitlist.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link href={`/w/${waitlist.slug}`} className="btn-ghost">
            View public page
          </Link>
          <a href={`/api/waitlists/${waitlist.id}/export`} className="btn-primary">
            Export CSV
          </a>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Signups" value={formatNumber(allSignups.length)} tone="accent" />
        <Stat label="Referrals" value={formatNumber(referrals.total)} hint="Credited to a sharer" />
        <Stat
          label="Early access"
          value={formatNumber(allSignups.filter((signup) => signup.accessGranted).length)}
          hint={`${pendingAccess} waiting`}
        />
        <Stat
          label="Unsubscribed"
          value={formatNumber(allSignups.filter((signup) => signup.status === 'unsubscribed').length)}
        />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-10">
          <section>
            <SectionHeading
              eyebrow="Signups"
              title="Everyone on the list"
              action={
                <div className="flex flex-wrap gap-1.5">
                  {statuses.map((item) => (
                    <Link
                      key={item}
                      href={`/waitlists/${waitlist.id}?status=${item}`}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                        status === item
                          ? 'border-ink bg-ink text-paper'
                          : 'border-paper-line bg-white text-ink-soft hover:border-ink/30'
                      }`}
                    >
                      {item}
                    </Link>
                  ))}
                </div>
              }
            />
            <div className="mt-4">
              {signups.length === 0 ? (
                <EmptyState
                  title="No signups in this view"
                  description="Share the public link and signups will appear here in real time."
                  action={
                    <Link href={`/w/${waitlist.slug}`} className="btn-accent">
                      Open public page
                    </Link>
                  }
                />
              ) : (
                <div className="card table-wrap p-0">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Email</th>
                        <th scope="col">Joined</th>
                        <th scope="col">Source</th>
                        <th scope="col">Access</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {signups.map((signup) => (
                        <tr key={signup.id}>
                          <td>
                            <span className="font-medium text-ink">{signup.email}</span>
                            {signup.name ? (
                              <span className="block text-xs text-ink-mute">{signup.name}</span>
                            ) : null}
                            {signup.status !== 'active' ? (
                              <span className="mt-1 block">
                                <Badge tone="danger">{signup.status}</Badge>
                              </span>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap text-xs">{timeAgo(signup.signedUpAt)}</td>
                          <td className="text-xs">{signup.referredBy ? 'Referral' : 'Direct'}</td>
                          <td>
                            {signup.accessGranted ? (
                              <Badge tone="success">Granted</Badge>
                            ) : (
                              <Badge>Waiting</Badge>
                            )}
                          </td>
                          <td>
                            <SignupRowActions
                              signupId={signup.id}
                              status={signup.status}
                              accessGranted={signup.accessGranted}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <section>
            <SectionHeading
              eyebrow="Edit"
              title="Waitlist details"
              description="Changes go live on the public page immediately."
            />
            <Card className="mt-4 p-6">
              <WaitlistForm mode="edit" waitlist={waitlist} aiEnabled={settings.featureFlags.aiCopy} />
            </Card>
          </section>
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            <p className="eyebrow">Launch day</p>
            <p className="mt-2 text-sm leading-6 text-ink-mute">
              Granting access marks every active signup as invited, records the launch time and emails
              the list through the Atai runtime.
            </p>
            <div className="mt-4">
              <LaunchButton waitlistId={waitlist.id} pending={pendingAccess} />
            </div>
            {waitlist.launchedAt ? (
              <p className="mt-3 text-xs text-ink-mute">Launched {formatDateTime(waitlist.launchedAt)}</p>
            ) : null}
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Public link</p>
            <div className="mt-3">
              <ShareBox url={url} share={shareTargets(waitlist.title, url)} />
            </div>
            <div className="mt-4 border-t border-paper-line pt-3">
              <p className="eyebrow">Your referral link</p>
              <p className="mt-1 break-all font-mono text-[11px] text-ink-soft">
                {referralUrl(waitlist.slug, user.referralCode || 'YOURCODE')}
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Top referrers</p>
            {topReferrers.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">No referrals yet.</p>
            ) : (
              <ol className="mt-3 space-y-2 text-sm">
                {topReferrers.map(([referrerId, count], index) => (
                  <li key={referrerId} className="flex items-center justify-between gap-2">
                    <span className="truncate text-ink-soft">
                      {index + 1}. {referrerLabel(referrerId)}
                    </span>
                    <span className="font-semibold text-ink">{count}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-[11px] leading-5 text-ink-mute">
              {referralRows.length} referral {referralRows.length === 1 ? 'record' : 'records'} recorded.
            </p>
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Danger zone</p>
            <p className="mt-2 text-xs leading-5 text-ink-mute">
              Deleting removes the waitlist, its signups and its referral records.
            </p>
            <div className="mt-3">
              <DeleteWaitlistButton waitlistId={waitlist.id} title={waitlist.title} />
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
