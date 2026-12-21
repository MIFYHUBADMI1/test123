import type { Metadata } from 'next';
import Link from 'next/link';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { toUser } from '@/lib/auth';
import { formatDate, formatNumber, timeAgo } from '@/lib/format';
import { Badge, Card, EmptyState, SectionHeading } from '@/components/ui';
import AdminUserActions from '@/components/admin-user-actions';
import AdminCreateUser from '@/components/admin-create-user';

export const metadata: Metadata = { title: 'Users', robots: { index: false, follow: false } };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; status?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? '').trim().toLowerCase();
  const roleFilter = params.role ?? 'all';
  const statusFilter = params.status ?? 'all';

  const rows = await getStore().list(TABLES.user, undefined, { sortBy: 'createdAt', sortDirection: 'desc' });
  const users = rows.map(toUser).filter((user): user is NonNullable<ReturnType<typeof toUser>> => Boolean(user));
  const filtered = users.filter((user) => {
    if (query && !`${user.email} ${user.name}`.toLowerCase().includes(query)) return false;
    if (roleFilter !== 'all' && user.role !== roleFilter) return false;
    if (statusFilter !== 'all' && user.status !== statusFilter) return false;
    return true;
  });

  return (
    <div>
      <SectionHeading
        eyebrow="Accounts"
        title="Users and access"
        description={`${formatNumber(users.length)} accounts · ${formatNumber(users.filter((user) => user.role === 'admin').length)} administrators`}
      />

      <AdminCreateUser />

      <form action="/admin/users" className="mt-5 flex flex-wrap items-end gap-2">
        <div>
          <label className="label" htmlFor="user-search">
            Search
          </label>
          <input
            id="user-search"
            name="q"
            defaultValue={params.q ?? ''}
            className="field w-56"
            placeholder="Email or name"
          />
        </div>
        <div>
          <label className="label" htmlFor="user-role">
            Role
          </label>
          <select id="user-role" name="role" defaultValue={roleFilter} className="field w-32">
            <option value="all">All</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="user-status">
            Status
          </label>
          <select id="user-status" name="status" defaultValue={statusFilter} className="field w-36">
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <button type="submit" className="btn-primary">
          Filter
        </button>
      </form>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState title="No accounts match" description="Adjust the filters or clear the search." />
        ) : (
          <Card className="p-0">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Account</th>
                    <th scope="col">Role</th>
                    <th scope="col">Status</th>
                    <th scope="col">Plan</th>
                    <th scope="col">Referrals</th>
                    <th scope="col">Joined</th>
                    <th scope="col">Last login</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <Link href={`/admin/users/${user.id}`} className="font-medium text-ink hover:underline">
                          {user.name || user.email}
                        </Link>
                        <span className="block text-xs text-ink-mute">{user.email}</span>
                      </td>
                      <td>
                        <Badge tone={user.role === 'admin' ? 'success' : 'neutral'}>{user.role}</Badge>
                      </td>
                      <td>
                        <Badge tone={user.status === 'active' ? 'info' : 'danger'}>{user.status}</Badge>
                      </td>
                      <td className="text-xs capitalize">{user.plan}</td>
                      <td className="text-xs">{formatNumber(user.referralCount)}</td>
                      <td className="whitespace-nowrap text-xs">{formatDate(user.createdAt)}</td>
                      <td className="whitespace-nowrap text-xs">{user.lastLogin ? timeAgo(user.lastLogin) : '—'}</td>
                      <td>
                        <AdminUserActions userId={user.id} role={user.role} status={user.status} />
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
