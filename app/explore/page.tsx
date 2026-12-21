import type { Metadata } from 'next';
import Link from 'next/link';
import { listAllWaitlists } from '@/lib/repo';
import { formatNumber, timeAgo } from '@/lib/format';
import { Card, EmptyState, SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Explore live waitlists',
  description: 'Browse public waitlists building momentum before launch.',
  alternates: { canonical: '/explore' },
};

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const query = (params.q ?? '').trim().toLowerCase();
  const waitlists = await listAllWaitlists(120).catch(() => []);
  const filtered = query
    ? waitlists.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.productName.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query),
      )
    : waitlists;

  return (
    <div className="shell py-16">
      <SectionHeading
        eyebrow="Explore"
        title="Waitlists building momentum right now"
        description="Public pages from creators and teams launching something new."
        action={
          <form action="/explore" className="flex gap-2">
            <input
              name="q"
              defaultValue={params.q ?? ''}
              className="field w-44 sm:w-60"
              placeholder="Search waitlists"
              aria-label="Search waitlists"
            />
            <button type="submit" className="btn-ghost">
              Search
            </button>
          </form>
        }
      />

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title={query ? 'No waitlists match that search' : 'No public waitlists yet'}
            description={
              query
                ? 'Try a shorter search term, or browse everything.'
                : 'Be the first: publish a waitlist and it will appear here.'
            }
            action={
              <Link href="/signup" className="btn-accent">
                Create a waitlist
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((waitlist) => (
            <Card key={waitlist.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">{waitlist.productName || 'Product'}</p>
                <span className="chip">{waitlist.isActive ? 'Open' : 'Closed'}</span>
              </div>
              <h2 className="mt-2 font-display text-xl text-ink">{waitlist.title}</h2>
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink-mute">
                {waitlist.description}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-paper-line pt-3 text-xs text-ink-mute">
                <div>
                  <dt>Waiting</dt>
                  <dd className="font-semibold text-ink">{formatNumber(waitlist.signupCount)}</dd>
                </div>
                <div>
                  <dt>Referrals</dt>
                  <dd className="font-semibold text-ink">{formatNumber(waitlist.referralCount)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] text-ink-mute">Started {timeAgo(waitlist.createdAt)}</span>
                <Link href={`/w/${waitlist.slug}`} className="text-sm font-semibold text-ember hover:underline">
                  Join →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
