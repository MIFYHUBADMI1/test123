import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findUserById } from '@/lib/auth';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { listUserWaitlists, listReferrals } from '@/lib/repo';
import { formatDate, formatDateTime, formatNumber } from '@/lib/format';
import { Badge, Breadcrumbs, Card, Stat } from '@/components/ui';
import AdminUserActions from '@/components/admin-user-actions';

export const metadata: Metadata = { title: 'User detail', robots: { index: false, follow: false } };

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await findUserById(id);
  if (!user) notFound();

  const store = getStore();
  const [waitlists, signups, referrals, sessions, logs] = await Promise.all([
    listUserWaitlists(id),
    store.list(TABLES.signup, { userId: id }),
    listReferrals(undefined, 500),
    store.list(TABLES.session, { userId: id }),
    store.list(TABLES.adminLog, undefined, { sortBy: 'createdAt', sortDirection: 'desc', limit: 50 }),
  ]);
  const userLogs = logs.filter((row) => String(row.targetId) === id);

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Users', href: '/admin/users' }, { label: user.email }]} />

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">{user.name || user.email}</h1>
          <p className="mt-1 text-sm text-ink-mute">{user.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone={user.role === 'admin' ? 'success' : 'neutral'}>{user.role}</Badge>
            <Badge tone={user.status === 'active' ? 'info' : 'danger'}>{user.status}</Badge>
            <Badge>{user.plan}</Badge>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/admin/users/${user.id}/export`} className="btn-ghost text-xs">
            Export data
          </a>
          <AdminUserActions userId={user.id} role={user.role} status={user.status} />
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Waitlists" value={formatNumber(waitlists.length)} />
        <Stat label="Signups as member" value={formatNumber(signups.length)} />
        <Stat label="Referrals credited" value={formatNumber(user.referralCount)} />
        <Stat label="Active sessions" value={formatNumber(sessions.length)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-ink">Waitlists owned</h2>
          {waitlists.length === 0 ? (
            <p className="mt-2 text-sm text-ink-mute">This account owns no waitlists.</p>
          ) : (
            <ul className="mt-3 divide-y divide-paper-line">
              {waitlists.map((waitlist) => (
                <li key={waitlist.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/admin/waitlists`} className="truncate text-sm font-medium text-ink hover:underline">
                      {waitlist.title}
                    </Link>
                    <p className="font-mono text-[11px] text-ink-mute">/w/{waitlist.slug}</p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-mute">
                    {formatNumber(waitlist.signupCount)} signups
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold text-ink">Account facts</h2>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-mute">User id</dt>
              <dd className="truncate font-mono text-[11px] text-ink">{user.id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-mute">Referral code</dt>
              <dd className="font-mono text-[11px] text-ink">{user.referralCode || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-mute">Joined</dt>
              <dd className="text-ink">{formatDate(user.createdAt)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-mute">Last login</dt>
              <dd className="text-ink">{user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-mute">Referral records</dt>
              <dd className="text-ink">{formatNumber(referrals.filter((row) => row.referrerId === user.id).length)}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-sm font-semibold text-ink">Console actions against this account</h2>
        {userLogs.length === 0 ? (
          <p className="mt-2 text-sm text-ink-mute">No admin actions recorded.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-xs">
            {userLogs.map((row) => (
              <li key={String(row.id)} className="flex justify-between gap-3 border-b border-paper-line pb-2 last:border-0">
                <span className="text-ink">{String(row.action).replace(/_/g, ' ')}</span>
                <span className="text-ink-mute">
                  {String(row.adminEmail ?? '')} · {formatDateTime(String(row.createdAt ?? ''))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
