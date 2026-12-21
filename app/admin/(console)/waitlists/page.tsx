import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { listAllWaitlists } from '@/lib/repo';
import { formatDate, formatNumber } from '@/lib/format';
import { Badge, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';
import AdminWaitlistActions from '@/components/admin-waitlist-actions';

export const metadata: Metadata = { title: 'Waitlists', robots: { index: false, follow: false } };

export default async function AdminWaitlistsPage() {
  const [waitlists, users] = await Promise.all([
    listAllWaitlists(500),
    getStore().list(TABLES.user),
  ]);
  const emailById = new Map(users.map((user) => [String(user.id), String(user.email ?? '')]));
  const totalSignups = waitlists.reduce((sum, waitlist) => sum + waitlist.signupCount, 0);
  const launched = waitlists.filter((waitlist) => waitlist.launchedAt).length;

  return (
    <div>
      <SectionHeading
        eyebrow="Business records"
        title="Waitlists"
        description="Every waitlist across the business, with its owner and signup volume."
        action={
          <Link href="/admin/signups" className="btn-ghost text-xs">
            All signups
          </Link>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Waitlists" value={formatNumber(waitlists.length)} />
        <Stat label="Open" value={formatNumber(waitlists.filter((item) => item.isActive).length)} />
        <Stat label="Launched" value={formatNumber(launched)} />
        <Stat label="Signups" value={formatNumber(totalSignups)} tone="accent" />
      </div>

      <div className="mt-6">
        {waitlists.length === 0 ? (
          <EmptyState title="No waitlists yet" description="Waitlists created by any account appear here." />
        ) : (
          <Card className="p-0">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Waitlist</th>
                    <th scope="col">Owner</th>
                    <th scope="col">Status</th>
                    <th scope="col">Signups</th>
                    <th scope="col">Referrals</th>
                    <th scope="col">Created</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {waitlists.map((waitlist) => (
                    <tr key={waitlist.id}>
                      <td>
                        <Link href={`/w/${waitlist.slug}`} className="font-medium text-ink hover:underline">
                          {waitlist.title}
                        </Link>
                        <span className="block font-mono text-[11px] text-ink-mute">/w/{waitlist.slug}</span>
                      </td>
                      <td className="text-xs">{emailById.get(waitlist.ownerId) ?? waitlist.ownerId}</td>
                      <td>
                        <Badge tone={waitlist.launchedAt ? 'success' : waitlist.isActive ? 'info' : 'neutral'}>
                          {waitlist.launchedAt ? 'Launched' : waitlist.isActive ? 'Open' : 'Paused'}
                        </Badge>
                      </td>
                      <td className="text-xs">{formatNumber(waitlist.signupCount)}</td>
                      <td className="text-xs">{formatNumber(waitlist.referralCount)}</td>
                      <td className="whitespace-nowrap text-xs">{formatDate(waitlist.createdAt)}</td>
                      <td>
                        <AdminWaitlistActions
                          waitlistId={waitlist.id}
                          isActive={waitlist.isActive}
                          title={waitlist.title}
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
