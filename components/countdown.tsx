'use client';

import { useEffect, useState } from 'react';

interface Props {
  target: string;
  initialNow: number;
  accent?: string;
}

const units = [
  { key: 'days', label: 'Days' },
  { key: 'hours', label: 'Hours' },
  { key: 'minutes', label: 'Min' },
  { key: 'seconds', label: 'Sec' },
] as const;

function remaining(target: string, now: number) {
  const distance = new Date(target).getTime() - now;
  if (!Number.isFinite(distance) || distance <= 0) return null;
  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1_000) % 60),
  };
}

export default function Countdown({ target, initialNow, accent = '#D4502E' }: Props) {
  const [now, setNow] = useState(initialNow);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = remaining(target, now);
  if (!left) {
    return (
      <p className="inline-flex items-center gap-2 rounded-full border border-moss/30 bg-moss-soft px-3 py-1.5 text-xs font-semibold text-moss">
        <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden />
        Launch day is here
      </p>
    );
  }

  const formatted = `${left.days} days, ${left.hours} hours, ${left.minutes} minutes`;
  return (
    <div>
      <p className="eyebrow">Launching in</p>
      <div className="mt-2 flex gap-2" aria-hidden>
        {units.map((unit) => (
          <div
            key={unit.key}
            className="min-w-[58px] rounded-xl border bg-white/85 px-3 py-2 text-center shadow-card backdrop-blur"
            style={{ borderColor: `${accent}38` }}
          >
            <p className="font-display text-xl font-semibold leading-none text-ink">
              {String(left[unit.key]).padStart(2, '0')}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.12em] text-ink-mute">{unit.label}</p>
          </div>
        ))}
      </div>
      <p className="sr-only">Launching in {formatted}.</p>
    </div>
  );
}
