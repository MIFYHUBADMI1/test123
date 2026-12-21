import type { Metadata } from 'next';
import Link from 'next/link';
import {
  businessMetrics,
  listMessages,
  recentAdminLog,
  recentSignups,
  getSettings,
} from '@/lib/repo';
import { loadPayments } from '@/lib/payments';
import { getStore } from '@/lib/store';
import { TABLES } from '@/lib/tables';
import { runtimeHealth } from '@/lib/atai';
import { formatMoney, formatNumber, timeAgo } from '@/lib/format';
import { Alert, Badge, Card, SectionHeading, Stat } from '@/components/ui';
import CountUp from '@/components/count-up';
import MiniChart from '@/components/mini-chart';
import { Chart, LinkIcon, Rocket, Users } from '@/components/icons';

export const metadata: Metadata = { title: 'Overview', robots: { index: false, follow: false } };

export default async function AdminOverviewPage() {
  const [metrics, payments, health, recent, log, messages, settings, allSignups] = await Promise.all([
    businessMetrics(),
    loadPayments(),
    runtimeHealth(),
    recentSignups(6),
    recentAdminLog(6),
    listMessages(),
    getSettings(),
    getStore().list(TABLES.signup).catch(() => []),
  ]);

  const days = Array.from({ length: 7 }).map((_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const count = allSignups.filter((row) => {
      const at = new Date(String(row.signedUpAt ?? 0)).getTime();
      return at >= day.getTime() && at < next.getTime();
    }).length;
    return { label: day.toLocaleDateString('en-US', { weekday: 'narrow' }), count };
  });
  const newMessages = messages.filter((message) => message.status === 'new').length;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="mt-1.5 font-display text-3xl text-ink sm:text-4xl">The state of the business</h1>
          <p className="mt-2 text-sm text-ink-mute">
            Live counts across accounts, waitlists and the payment feed.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/waitlists" className="btn-ghost text-xs">
            Manage waitlists
          </Link>
          <Link href="/admin/settings" className="btn-primary text-xs">
            Site settings
          </Link>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Accounts"
          value={<CountUp value={metrics.users} />}
          hint={`${metrics.newUsers7d} new this week`}
          icon={<Users className="h-4 w-4" />}
        />
        <Stat
          label="Waitlists"
          value={<CountUp value={metrics.waitlists} />}
          hint={`${metrics.activeWaitlists} open`}
          icon={<Rocket className="h-4 w-4" />}
        />
        <Stat
          label="Signups"
          value={<CountUp value={metrics.signups} />}
          hint={`${metrics.newSignups7d} in the last 7 days`}
          tone="accent"
          icon={<Chart className="h-4 w-4" />}
        />
        <Stat
          label="Referrals"
          value={<CountUp value={metrics.referrals} />}
          icon={<LinkIcon className="h-4 w-4" />}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Collected"
          value={payments.ok ? formatMoney(payments.totalMinor, payments.currency) : '—'}
          hint={payments.ok ? `${payments.payments.length} payments read` : 'Runtime not connected'}
        />
        <Stat label="Plans on sale" value={formatNumber(settings.plans.length)} hint="Editable in settings" />
        <Stat label="New messages" value={formatNumber(newMessages)} hint={`${metrics.messages} total`} />
        <Stat
          label="Runtime"
          value={health.ok ? 'Connected' : 'Offline'}
          hint={health.environment ?? health.status}
        />
      </div>

      {!payments.ok ? (
        <div className="mt-6">
          <Alert tone="warning" title="Payment feed unavailable">
            {payments.error} The console never falls back to a gateway — money reads come only from{' '}
            <code className="font-mono text-[11px]">atai.payments</code>.
          </Alert>
        </div>
      ) : null}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section>
          <SectionHeading eyebrow="Growth" title="Signups in the last 7 days" />
          <Card className="mt-4 p-5">
            <MiniChart days={days} />
            <p className="mt-3 border-t border-paper-line pt-3 text-xs text-ink-mute">
              Total tracked: {formatNumber(metrics.signups)} signups across every waitlist.
            </p>
          </Card>

          <div className="mt-8">
            <SectionHeading
              eyebrow="Activity"
              title="Recent signups"
              action={
                <Link href="/admin/signups" className="btn-quiet text-xs">
                  All signups
                </Link>
              }
            />
            <Card className="mt-4 p-0">
              {recent.length === 0 ? (
                <p className="p-5 text-sm text-ink-mute">No signups recorded yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Email</th>
                        <th scope="col">Status</th>
                        <th scope="col">Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map((signup) => (
                        <tr key={signup.id}>
                          <td className="font-medium text-ink">{signup.email}</td>
                          <td>
                            <Badge tone={signup.status === 'active' ? 'success' : 'danger'}>{signup.status}</Badge>
                          </td>
                          <td className="whitespace-nowrap text-xs">{timeAgo(signup.signedUpAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        </section>

        <aside className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Money</p>
              <Link href="/admin/payments" className="text-xs font-semibold text-ember hover:underline">
                Open
              </Link>
            </div>
            {payments.ok ? (
              <>
                <p className="mt-2 font-display text-3xl font-semibold text-ink">
                  {formatMoney(payments.totalMinor, payments.currency)}
                </p>
                <p className="mt-1 text-xs text-ink-mute">Collected across the latest {payments.payments.length} payments.</p>
                <ul className="mt-3 space-y-2 border-t border-paper-line pt-3 text-xs">
                  {payments.payments.slice(0, 4).map((payment) => (
                    <li key={payment.paymentId} className="flex items-center justify-between gap-2">
                      <span className="truncate text-ink-soft">{payment.customerEmail ?? payment.paymentId}</span>
                      <span className="shrink-0 font-semibold text-ink">
                        {formatMoney(payment.amount, payment.currency ?? 'USD')}
                      </span>
                    </li>
                  ))}
                  {payments.payments.length === 0 ? (
                    <li className="text-ink-mute">No payments yet.</li>
                  ) : null}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-ink-mute">{payments.error}</p>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Admin activity</p>
              <Link href="/admin/activity" className="text-xs font-semibold text-ember hover:underline">
                Log
              </Link>
            </div>
            {log.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">No console actions recorded yet.</p>
            ) : (
              <ul className="mt-3 space-y-3 text-xs">
                {log.map((row) => (
                  <li key={String(row.id)} className="border-b border-paper-line pb-2 last:border-0 last:pb-0">
                    <p className="font-semibold text-ink">{String(row.action).replace(/_/g, ' ')}</p>
                    <p className="text-ink-mute">
                      {String(row.adminEmail ?? '')} · {timeAgo(String(row.createdAt ?? ''))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Runtime capabilities</p>
            <div className="mt-2 divide-y divide-paper-line">
              {[
                { label: 'Runtime', ok: health.ok, detail: health.environment ?? health.status },
                { label: 'Email', ok: Boolean(process.env.ATAI_API_KEY), detail: 'Transactional sends' },
                { label: 'AI copy', ok: Boolean(process.env.ATAI_API_KEY), detail: 'Draft descriptions' },
                { label: 'Payments', ok: payments.ok, detail: payments.ok ? 'Feed live' : 'Unavailable' },
                {
                  label: 'Checkout',
                  ok: settings.plans.some((plan) => plan.priceMonthly > 0 && (plan.productId || (plan.productEnv && process.env[plan.productEnv]))),
                  detail: 'Catalog product ids',
                },
                { label: 'Analytics', ok: Boolean(process.env.ATAI_API_KEY), detail: 'Events + summary' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 py-2 text-xs">
                  <div>
                    <p className="font-medium text-ink">{row.label}</p>
                    <p className="text-ink-mute">{row.detail}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                      row.ok
                        ? 'border-moss/30 bg-moss-soft text-moss'
                        : 'border-ember/30 bg-ember-soft text-ember-dark'
                    }`}
                  >
                    {row.ok ? 'Ready' : 'Off'}
                  </span>
                </div>
              ))}
            </div>
            <Link href="/admin/settings" className="btn-ghost mt-3 w-full text-xs">
              Open settings
            </Link>
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Quick actions</p>
            <div className="mt-3 grid gap-2">
              <Link href="/admin/users" className="btn-ghost w-full justify-start text-xs">
                Manage accounts
              </Link>
              <Link href="/admin/legal" className="btn-ghost w-full justify-start text-xs">
                Edit legal pages
              </Link>
              <Link href="/admin/messages" className="btn-ghost w-full justify-start text-xs">
                Read messages ({newMessages})
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
