import Link from 'next/link';
import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h2 className="mt-1.5 text-2xl font-semibold text-ink sm:text-[28px]">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-6 text-ink-mute">{description}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = 'default',
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'default' | 'accent';
  icon?: ReactNode;
}) {
  return (
    <div className="group card relative overflow-hidden p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <span
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br from-ember/10 to-gold/10 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden
      />
      <div className="relative flex items-start justify-between gap-2">
        <p className="eyebrow">{label}</p>
        {icon ? (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-paper-sunk text-ink-mute transition group-hover:text-ember">
            {icon}
          </span>
        ) : null}
      </div>
      <p
        className={`relative mt-2 font-display text-3xl font-semibold ${
          tone === 'accent' ? 'text-ember' : 'text-ink'
        }`}
      >
        {value}
      </p>
      {hint ? <p className="relative mt-1 text-xs text-ink-mute">{hint}</p> : null}
    </div>
  );
}

const badgeTones: Record<string, string> = {
  neutral: 'border-paper-line bg-paper-sunk text-ink-soft',
  success: 'border-moss/30 bg-moss-soft text-moss',
  danger: 'border-ember/30 bg-ember-soft text-ember-dark',
  info: 'border-ink/15 bg-white text-ink-soft',
};

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-paper-line bg-paper-sunk/60 px-6 py-12 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-paper-line bg-white text-ink-mute">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 7h16M4 12h10M4 17h7" strokeLinecap="round" />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-ink-mute">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Alert({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'success' | 'danger' | 'warning';
  title?: string;
  children: ReactNode;
}) {
  const tones = {
    info: 'border-ink/15 bg-white text-ink-soft',
    success: 'border-moss/30 bg-moss-soft text-moss',
    danger: 'border-ember/30 bg-ember-soft text-ember-dark',
    warning: 'border-amber-300/60 bg-amber-50 text-amber-900',
  } as const;
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm leading-6 ${tones[tone]}`} role="status">
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? 'mt-1' : ''}>{children}</div>
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-10 animate-pulse rounded-lg bg-paper-sunk" />
      ))}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-ink-mute">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
          {index > 0 ? <span aria-hidden>/</span> : null}
          {item.href ? (
            <Link href={item.href} className="hover:text-ink hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-ink">
        <span className="absolute h-2.5 w-2.5 rounded-full bg-ember" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-ink">waitelisted</span>
    </span>
  );
}
