import type { Metadata } from 'next';
import { loadAnalytics } from '@/lib/analytics';
import { businessMetrics, referralStats, listAllWaitlists } from '@/lib/repo';
import { formatNumber, percent } from '@/lib/format';
import { Alert, Card, EmptyState, SectionHeading, Stat } from '@/components/ui';

export const metadata: Metadata = { title: 'Analytics', robots: { index: false, follow: false } };

export default async function AdminAnalyticsPage() {
  const [analytics, metrics, waitlists] = await Promise.all([
    loadAnalytics(30),
    businessMetrics(),
    listAllWaitlists(50),
  ]);
  const perWaitlist = await Promise.all(
    waitlists.map(async (waitlist) => ({ waitlist, referrals: await referralStats(waitlist.id) })),
  );
  const summary = analytics.summary;
  const daily = summary?.daily ?? [];
  const peak = Math.max(1, ...daily.map((day) => day.visitors));
  const referralRate = percent(metrics.referrals, metrics.signups);

  return (
    <div>
      <SectionHeading
        eyebrow="Analytics"
        title="Usage, engagement and growth"
        description="First-party product analytics from the Atai runtime, joined with the app's own records."
      />

      {!analytics.ok ? (
        <div className="mt-5">
          <Alert tone="warning" title="Runtime analytics unavailable">
            {analytics.error} Internal product counts below still come from the app database.
          </Alert>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Unique visitors" value={formatNumber(summary?.uniqueVisitors ?? 0)} hint="Last 30 days" />
        <Stat label="Sessions" value={formatNumber(summary?.sessions ?? 0)} />
        <Stat label="Page views" value={formatNumber(summary?.pageViews ?? 0)} />
        <Stat
          label="Bounce rate"
          value={summary ? `${Math.round(summary.bounceRate * 100)}%` : '—'}
          hint={summary ? `${summary.pagesPerSession.toFixed(1)} pages per session` : undefined}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Signups" value={formatNumber(metrics.signups)} hint={`${metrics.newSignups7d} this week`} tone="accent" />
        <Stat label="Referral rate" value={referralRate} hint={`${metrics.referrals} referrals`} />
        <Stat label="Accounts" value={formatNumber(metrics.users)} hint={`${metrics.newUsers7d} this week`} />
        <Stat label="Waitlists" value={formatNumber(metrics.waitlists)} hint={`${metrics.activeWaitlists} open`} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionHeading eyebrow="Traffic" title="Visitors by day" />
          <Card className="mt-4 p-5">
            {daily.length === 0 ? (
              <p className="text-sm text-ink-mute">
                No analytics events yet. Page views are recorded once the runtime is connected.
              </p>
            ) : (
              <>
                <div className="flex h-40 items-end gap-1.5">
                  {daily.map((day) => (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex w-full flex-1 items-end">
                        <div
                          className="w-full rounded-t bg-moss/80"
                          style={{ height: `${Math.max(3, (day.visitors / peak) * 100)}%` }}
                          title={`${day.date}: ${day.visitors} visitors`}
                        />
                      </div>
                      <span className="text-[9px] text-ink-mute">{day.date.slice(5)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-paper-line pt-3 text-xs text-ink-mute">
                  Peak day: {peak} visitors · {summary?.totalEvents ?? 0} events in the window
                  {summary?.sampled ? ' (sampled)' : ''}.
                </p>
              </>
            )}
          </Card>

          <div className="mt-8">
            <SectionHeading eyebrow="Engagement" title="Top pages" />
            <Card className="mt-4 p-0">
              {summary && summary.topPages.length > 0 ? (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th scope="col">Page</th>
                        <th scope="col">Views</th>
                        <th scope="col">Visitors</th>
                        <th scope="col">Exits</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.topPages.slice(0, 10).map((page) => (
                        <tr key={page.path}>
                          <td className="font-mono text-[11px] text-ink">{page.path}</td>
                          <td className="text-xs">{formatNumber(page.views)}</td>
                          <td className="text-xs">{formatNumber(page.visitors)}</td>
                          <td className="text-xs">{formatNumber(page.exits)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-5 text-sm text-ink-mute">No page views recorded yet.</p>
              )}
            </Card>
          </div>
        </section>

        <aside className="space-y-6">
          <Card className="p-5">
            <p className="eyebrow">Top events</p>
            {summary && summary.topEvents.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm">
                {summary.topEvents.slice(0, 8).map((event) => (
                  <li key={event.name} className="flex justify-between gap-3">
                    <span className="truncate text-ink-soft">{event.name}</span>
                    <span className="font-semibold text-ink">{formatNumber(event.count)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-mute">No events yet.</p>
            )}
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Channels</p>
            {summary && summary.referrers.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm">
                {summary.referrers.slice(0, 6).map((referrer) => (
                  <li key={referrer.host} className="flex justify-between gap-3">
                    <span className="truncate text-ink-soft">{referrer.host}</span>
                    <span className="font-semibold text-ink">{formatNumber(referrer.sessions)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-mute">
                {summary ? `${summary.directSessions} direct sessions` : 'No referrer data yet.'}
              </p>
            )}
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Per waitlist</p>
            {perWaitlist.length === 0 ? (
              <p className="mt-2 text-sm text-ink-mute">No waitlists to report on.</p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {perWaitlist.slice(0, 6).map(({ waitlist, referrals }) => (
                  <li key={waitlist.id}>
                    <div className="flex justify-between gap-3">
                      <span className="truncate text-ink">{waitlist.title}</span>
                      <span className="shrink-0 text-xs text-ink-mute">
                        {formatNumber(waitlist.signupCount)} signups
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-sunk">
                      <div
                        className="h-full rounded-full bg-ember"
                        style={{
                          width: percent(waitlist.signupCount, Math.max(1, metrics.signups)),
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-ink-mute">
                      {referrals.total} referrals · {percent(referrals.total, waitlist.signupCount)} referral rate
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>

      {!summary && analytics.ok ? (
        <div className="mt-8">
          <EmptyState
            title="Analytics window is empty"
            description="Events are recorded as people browse the site. Check back after the first visits."
          />
        </div>
      ) : null}
    </div>
  );
}
