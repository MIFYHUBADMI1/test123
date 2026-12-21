import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { listAllWaitlists, toSignup } from '@/lib/repo';
import { formatDateTime, formatNumber } from '@/lib/format';
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import { SignupRowActions } from '@/components/manage-actions';

export const metadata: Metadata = { title: 'Signups', robots: { index: false, follow: false } };

const statuses = ['all', 'active', 'unsubscribed', 'bounced'] as const;

export default async function AdminSignupsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; waitlist?: string }>;
}) {
  const params = await searchParams;
  const status = statuses.includes((params.status ?? 'all') as (typeof statuses)[number])
    ? (params.status ?? 'all')
    : 'all';
  const waitlistFilter = params.waitlist ?? 'all';

  const [rows, waitlists] = await Promise.all([
    getStore().list(TABLES.signup, undefined, { sortBy: 'signedUpAt', sortDirection: 'desc', limit: 2000 }),
    listAllWaitlists(500),
  ]);
  const titleById = new Map(waitlists.map((waitlist) => [waitlist.id, waitlist.title]));
  const signups = rows.map(toSignup).filter((signup): signup is NonNullable<ReturnType<typeof toSignup>> => Boolean(signup));
  const filtered = signups.filter((signup) => {
    if (status !== 'all' && signup.status !== status) return false;
    if (waitlistFilter !== 'all' && signup.waitlistId !== waitlistFilter) return false;
    return true;
  });
  const referred = signups.filter((signup) => signup.referredBy).length;
  const granted = signups.filter((signup) => signup.accessGranted).length;

  return (
    <div>
      <SectionHeading
        eyebrow="Business records"
        title="Signups"
        description="Every waitlist signup the business holds, across all waitlists."
        action={
          <a href="/api/admin/signups/export" className="btn-primary text-xs">
            Export CSV
          </a>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Signups" value={formatNumber(signups.length)} tone="accent" />
        <Stat label="Referred" value={formatNumber(referred)} />
        <Stat label="Access granted" value={formatNumber(granted)} />
        <Stat
          label="Unsubscribed"
          value={formatNumber(signups.filter((signup) => signup.status === 'unsubscribed').length)}
        />
      </div>

      <form action="/admin/signups" className="mt-5 flex flex-wrap items-end gap-2">
        <div>
          <label className="label" htmlFor="signup-status">
            Status
          </label>
          <select id="signup-status" name="status" defaultValue={status} className="field w-40">
            {statuses.map((item) => (
              <option key={item} value={item} className="capitalize">
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="signup-waitlist">
            Waitlist
          </label>
          <select id="signup-waitlist" name="waitlist" defaultValue={waitlistFilter} className="field w-56">
            <option value="all">All waitlists</option>
            {waitlists.map((waitlist) => (
              <option key={waitlist.id} value={waitlist.id}>
                {waitlist.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-primary">
          Filter
        </button>
      </form>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState title="No signups match" description="Clear the filters to see every signup." />
        ) : (
          <Card className="p-0">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Email</th>
                    <th scope="col">Waitlist</th>
                    <th scope="col">Status</th>
                    <th scope="col">Source</th>
                    <th scope="col">Access</th>
                    <th scope="col">Signed up</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((signup) => (
                    <tr key={signup.id}>
                      <td className="font-medium text-ink">{signup.email}</td>
                      <td className="text-xs">
                        <Link href={`/admin/signups?waitlist=${signup.waitlistId}`} className="hover:underline">
                          {titleById.get(signup.waitlistId) ?? signup.waitlistId}
                        </Link>
                      </td>
                      <td>
                        <Badge tone={signup.status === 'active' ? 'success' : 'danger'}>{signup.status}</Badge>
                      </td>
                      <td className="text-xs">{signup.referredBy ? 'Referral' : 'Direct'}</td>
                      <td>
                        <Badge tone={signup.accessGranted ? 'success' : 'neutral'}>
                          {signup.accessGranted ? 'Granted' : 'Waiting'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap text-xs">{formatDateTime(signup.signedUpAt)}</td>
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
          </Card>
        )}
      </div>
    </div>
  );
}
