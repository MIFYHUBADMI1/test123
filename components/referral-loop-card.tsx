'use client';

import { useEffect, useRef, useState } from 'react';

type FeedItem = {
  id: number;
  initials: string;
  label: string;
  delta: string;
  tone: string;
};

const events = [
  { initials: 'MJ', label: 'Maya joined through your link', delta: '+1', tone: 'bg-ember' },
  { initials: 'RS', label: 'Ravi moved up 2 spots', delta: '+2', tone: 'bg-plum' },
  { initials: 'AK', label: 'A new signup landed from X', delta: '+1', tone: 'bg-moss' },
  { initials: 'LP', label: 'Leo unlocked early access', delta: '✓', tone: 'bg-gold' },
];

const seedFeed: FeedItem[] = [
  { id: 1, initials: 'MJ', label: 'Maya joined through your link', delta: '+1', tone: 'bg-ember' },
  { id: 2, initials: 'RS', label: 'Ravi moved up 2 spots', delta: '+2', tone: 'bg-plum' },
];

export default function ReferralLoopCard() {
  const [feed, setFeed] = useState<FeedItem[]>(seedFeed);
  const [stats, setStats] = useState({ clicks: 412, signups: 96, referrals: 31 });
  const cursor = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const next = events[cursor.current % events.length];
      cursor.current += 1;
      setFeed((current) => [{ ...next, id: Date.now() }, ...current].slice(0, 3));
      setStats((current) => ({
        clicks: current.clicks + 3,
        signups: current.signups + 1,
        referrals: current.referrals + 1,
      }));
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-paper shadow-[0_40px_120px_-50px_rgba(17,17,16,0.8)] sm:p-8" aria-hidden>
      <div className="absolute inset-0 bg-ember-glow opacity-70" aria-hidden />
      <div className="noise absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-gold/20 [transform:rotateX(64deg)] animate-spin-slower" aria-hidden />
      <div className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border border-paper/10 [transform:rotateX(64deg)]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-plum/30 blur-3xl" aria-hidden />

      <div className="relative">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-paper/50">
          <span>Referral link</span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-moss" />
            </span>
            tracking live
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-paper/15 bg-paper/5 p-2 pl-4">
          <code className="flex-1 truncate font-mono text-xs text-paper/80">
            waitelisted.app/w/atlas?ref=K7QX2M
          </code>
          <span className="rounded-lg bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink">Copy</span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { label: 'Clicks', value: stats.clicks },
            { label: 'Signups', value: stats.signups },
            { label: 'Referrals', value: stats.referrals },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-paper/10 bg-paper/5 p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-paper/50">{stat.label}</p>
              <p className="mt-1 font-display text-2xl tabular-nums">{stat.value.toLocaleString('en-US')}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2">
          {feed.map((row) => (
            <div
              key={row.id}
              className="animate-rise flex items-center justify-between rounded-xl border border-paper/10 bg-paper/5 px-3 py-2 text-xs text-paper/70"
            >
              <span className="flex items-center gap-2">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ${row.tone}`}>
                  {row.initials}
                </span>
                {row.label}
              </span>
              <span className="font-semibold text-moss">{row.delta}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-paper/10 pt-4 text-[10px] uppercase tracking-[0.14em] text-paper/40">
          <span>Reward at 3 referrals</span>
          <span className="text-paper/70">2 of 3</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper/10">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-ember via-gold to-moss" />
        </div>
      </div>
    </div>
  );
}
