import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { listAllWaitlists, listReferrals, toSignup } from '@/lib/repo';
import { formatDateTime, formatNumber } from '@/lib/format';
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';

export const metadata: Metadata = { title: 'Referrals', robots: { index: false, follow: false } };

export default async function AdminReferralsPage() {
  const [referrals, waitlists, rows] = await Promise.all([
    listReferrals(undefined, 1000),
    listAllWaitlists(500),
    getStore().list(TABLES.signup, undefined, { limit: 5000 }),
  ]);
  const signups = rows.map(toSignup).filter((signup): signup is NonNullable<typeof signup> => Boolean(signup));
  const signupById = new Map(signups.map((signup) => [signup.id, signup]));
  const titleById = new Map(waitlists.map((waitlist) => [waitlist.id, waitlist.title]));

  const counts = new Map<string, number>();
  for (const referral of referrals) {
    counts.set(referral.referrerId, (counts.get(referral.referrerId) ?? 0) + 1);
  }
  const topReferrers = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const referralRate = signups.length === 0 ? 0 : Math.round((referrals.length / signups.length) * 100);
  const waitlistsWithReferrals = new Set(referrals.map((referral) => referral.waitlistId)).size;
  const topEmail = topReferrers.length > 0
    ? signupById.get(topReferrers[0][0])?.email ?? 'Account'
    : 'No referrals yet';

  return (
    <div>
      <SectionHeading
        eyebrow="Business records"
        title="Referrals"
        description="Every credited referral across the business, with the sharers driving growth."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Referrals" value={formatNumber(referrals.length)} tone="accent" />
        <Stat label="Referral rate" value={`${referralRate}%`} hint="Of all signups" />
        <Stat label="Waitlists" value={formatNumber(waitlistsWithReferrals)} hint="With at least one" />
        <Stat
          label="Top sharer"
          value={topReferrers.length > 0 ? formatNumber(topReferrers[0][1]) : '0'}
          hint={topEmail}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="text-lg font-semibold text-ink">Referral feed</h2>
          <div className="mt-3">
            {referrals.length === 0 ? (
              <EmptyState
                title="No referrals yet"
                description="Referrals appear here as soon as a subscriber shares their invite link and a friend joins."
              />
            ) : (
              <div className="card table-wrap p-0">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Referrer</th>
                      <th scope="col">New signup</th>
                      <th scope="col">Waitlist</th>
                      <th scope="col">Status</th>
                      <th scope="col">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrals.slice(0, 200).map((referral) => (
                      <tr key={referral.id}>
                        <td className="text-xs">
                          {signupById.get(referral.referrerId)?.email ?? `Account ${referral.referrerId.slice(0, 8)}`}
                        </td>
                        <td className="text-xs">
                          {signupById.get(referral.referredSignupId)?.email ??
                            `Signup ${referral.referredSignupId.slice(0, 8)}`}
                        </td>
                        <td className="text-xs">
                          <Link
                            href={`/waitlists/${referral.waitlistId}`}
                            className="text-ink-soft underline-offset-2 hover:underline"
                          >
                            {titleById.get(referral.waitlistId) ?? 'Waitlist'}
                          </Link>
                        </td>
                        <td>
                          <Badge tone={referral.status === 'completed' ? 'success' : 'info'}>
                            {referral.status}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap text-xs">{formatDateTime(referral.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <aside>
          <Card className="p-5">
            <p className="eyebrow">Top referrers</p>
            {topReferrers.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">No referrals recorded yet.</p>
            ) : (
              <ol className="mt-3 space-y-2.5 text-sm">
                {topReferrers.map(([referrerId, count], index) => (
                  <li key={referrerId} className="flex items-center justify-between gap-2">
                    <span className="truncate text-ink-soft">
                      {index + 1}. {signupById.get(referrerId)?.email ?? `Account ${referrerId.slice(0, 8)}`}
                    </span>
                    <span className="font-semibold text-ink">{count}</span>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 border-t border-paper-line pt-3 text-[11px] leading-5 text-ink-mute">
              Referrals are credited when a friend joins through a subscriber&apos;s invite link.
              Milestone rewards are configured in Settings.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
