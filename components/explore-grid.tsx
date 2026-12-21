'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';
import { formatNumber, timeAgo } from '@/lib/format';
import { Badge, Card, EmptyState } from '@/components/ui';
import Tilt from '@/components/tilt';

export interface ExploreItem {
  id: string;
  slug: string;
  title: string;
  productName: string;
  description: string;
  signupCount: number;
  referralCount: number;
  isActive: boolean;
  launchLabel: string | null;
  createdAt: string;
}

type Sort = 'momentum' | 'newest' | 'referrals';

export default function ExploreGrid({ items, initialQuery = '' }: { items: ExploreItem[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>('momentum');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const deferred = useDeferredValue(query);

  const filtered = useMemo(() => {
    const needle = deferred.trim().toLowerCase();
    const list = items.filter((item) => {
      if (onlyOpen && !item.isActive) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.productName.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle)
      );
    });
    return [...list].sort((a, b) => {
      if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sort === 'referrals') return b.referralCount - a.referralCount;
      return b.signupCount - a.signupCount;
    });
  }, [deferred, items, onlyOpen, sort]);

  return (
    <div>
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-paper-line bg-white/80 p-3 backdrop-blur sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <circle cx="11" cy="11" r="6" />
            <path d="m16 16 4 4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="field pl-9"
            placeholder="Search by product, title or description"
            aria-label="Search waitlists"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['momentum', 'Momentum'],
              ['newest', 'Newest'],
              ['referrals', 'Referrals'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSort(value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                sort === value
                  ? 'border-ink bg-ink text-paper'
                  : 'border-paper-line bg-white text-ink-soft hover:border-ink/30'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyOpen((current) => !current)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              onlyOpen
                ? 'border-moss/40 bg-moss-soft text-moss'
                : 'border-paper-line bg-white text-ink-soft hover:border-ink/30'
            }`}
          >
            Open only
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-mute" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'waitlist' : 'waitlists'}
        {deferred ? ` matching “${deferred}”` : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No waitlists match that search"
            description="Try a shorter term, clear the filters, or create the first one."
            action={
              <Link href="/signup" className="btn-accent">
                Create a waitlist
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((waitlist, index) => (
            <div key={waitlist.id} className="animate-rise" style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}>
              <Tilt max={5}>
                <Card className="group flex h-full flex-col p-5 transition-shadow hover:shadow-lift">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">{waitlist.productName || 'Product'}</p>
                    <Badge tone={waitlist.isActive ? 'success' : 'neutral'}>
                      {waitlist.isActive ? 'Open' : 'Closed'}
                    </Badge>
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
                    <span className="text-[11px] text-ink-mute">
                      {waitlist.launchLabel ?? `Started ${timeAgo(waitlist.createdAt)}`}
                    </span>
                    <Link
                      href={`/w/${waitlist.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-ember transition group-hover:gap-2"
                    >
                      Join →
                    </Link>
                  </div>
                </Card>
              </Tilt>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
