import Link from 'next/link';
import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { ensureBootstrap } from '@/lib/bootstrap';
import { getSettings, listAllWaitlists, businessMetrics } from '@/lib/repo';
import { formatNumber } from '@/lib/format';
import { siteUrl } from '@/lib/config';
import { Badge, Card, SectionHeading } from '@/components/ui';
import HeroScene from '@/components/hero-scene';
import HeroAtmosphere from '@/components/hero-atmosphere';
import Reveal from '@/components/reveal';
import Tilt from '@/components/tilt';
import CountUp from '@/components/count-up';
import RotatingWord from '@/components/rotating-word';
import ScrollProgress from '@/components/scroll-progress';
import Spotlight from '@/components/spotlight';
import SectionShapes from '@/components/section-shapes';
import ReferralLoopCard from '@/components/referral-loop-card';
import {
  ArrowRight,
  Bolt,
  Chart,
  Check,
  Download,
  LinkIcon,
  Mail,
  Rocket,
  Shield,
  Sparkles,
  Users,
} from '@/components/icons';

export const metadata: Metadata = {
  title: 'Waitlists, referrals and early access for product launches',
  description:
    'waitelisted gives product creators a launch-ready waitlist page, referral tracking that grows itself, and one-click early access — without stitching tools together.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'waitelisted — launch to an audience, not to silence',
    description:
      'Launch-ready waitlists, referral growth loops and early access management in one place.',
    url: '/',
  },
};

const steps = [
  {
    title: 'Create your page',
    body: 'Name the product, write two lines, pick an accent colour. The public waitlist page is live the moment you save it.',
    icon: Rocket,
  },
  {
    title: 'Share one link',
    body: 'Every subscriber gets a personal invite link. Referrals are tracked automatically and credited to the person who shared.',
    icon: LinkIcon,
  },
  {
    title: 'Grant early access',
    body: 'On launch day, one click marks the list as invited, records who got in, and emails everyone still waiting.',
    icon: Bolt,
  },
];

const features = [
  {
    title: 'Referral loops built in',
    body: 'Unique invite links per subscriber, credited referrals, and a leaderboard of who is moving the list.',
    icon: Users,
    span: 'lg:col-span-2',
  },
  {
    title: 'Early-access control',
    body: 'Grant access in bulk, track who received it, and keep a record of the launch date.',
    icon: Shield,
    span: '',
  },
  {
    title: 'Audience insight',
    body: 'Signup velocity, referral share and status breakdown per waitlist — not vanity charts.',
    icon: Chart,
    span: '',
  },
  {
    title: 'Custom waitlist pages',
    body: 'Your title, your copy, your accent colour. No page builder to learn.',
    icon: Sparkles,
    span: 'lg:col-span-2',
  },
  {
    title: 'AI launch copy',
    body: 'Draft the description from the product name in one click, then edit it like any other text.',
    icon: Sparkles,
    span: '',
  },
  {
    title: 'Data you keep',
    body: 'Export the whole list to CSV whenever you want. The audience is yours, not locked in an email tool.',
    icon: Download,
    span: '',
  },
  {
    title: 'Email that lands',
    body: 'Confirmations, referral nudges and launch announcements sent through one runtime.',
    icon: Mail,
    span: '',
  },
];

const faqs = [
  {
    q: 'How long does it take to launch a waitlist?',
    a: 'About five minutes. Create an account, name the product, publish, and share the link.',
  },
  {
    q: 'How do referrals work?',
    a: 'Every subscriber receives a personal invite link. When someone joins through it, the referral is recorded against the sharer and the waitlist referral count goes up.',
  },
  {
    q: 'Can I export my signups?',
    a: 'Yes. Each waitlist has a CSV export with email, name, signup time, referral source and access status.',
  },
  {
    q: 'Do you send emails for me?',
    a: 'Yes. Confirmation emails, referral notifications and early-access announcements are sent through the Atai runtime.',
  },
  {
    q: 'What happens when I launch?',
    a: 'One click marks active signups as invited, records the launch date, and sends the early-access email. You can still export the list afterwards.',
  },
];

const proof = [
  { name: 'Maya R.', role: 'Indie hacker', quote: 'The referral link did more for my launch than three weeks of posting.' },
  { name: 'Devon K.', role: 'Founder, Fieldnote', quote: 'I had a page and a queue before my landing page was even designed.' },
  { name: 'Priya S.', role: 'Product lead', quote: 'Early access went out in one click. No spreadsheet, no manual email.' },
];

const marquee = [
  'Referral links',
  'Early access',
  'CSV export',
  'Custom pages',
  'Signup analytics',
  'Email confirmations',
  'Launch day',
  'Owner console',
];

export default async function HomePage() {
  await ensureBootstrap();
  const [settings, waitlists] = await Promise.all([
    getSettings(),
    listAllWaitlists(6).catch(() => []),
  ]);
  const metrics = await businessMetrics().catch(() => null);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  return (
    <div>
      <ScrollProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="relative overflow-hidden border-b border-paper-line">
        <div className="absolute inset-0 bg-aurora-warm opacity-80" aria-hidden />
        <HeroAtmosphere className="hidden opacity-70 sm:block" />
        <div
          className="absolute inset-0 bg-grid-lines bg-grid opacity-30 [mask-image:radial-gradient(80%_60%_at_50%_20%,black,transparent)]"
          aria-hidden
        />
        <div className="ambient-orb -left-24 top-8 h-64 w-64 bg-ember/20" aria-hidden />
        <div className="ambient-orb -right-16 bottom-0 h-72 w-72 bg-gold/20 [animation-delay:2.4s]" aria-hidden />
        <div className="shell relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft backdrop-blur">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ember" />
                </span>
                Pre-launch runway
              </span>
            </Reveal>
            <Reveal delay={70}>
              <h1 className="text-3d mt-5 font-display text-[2.4rem] leading-[1.02] text-ink sm:text-6xl lg:text-[4.2rem]">
                Launch to a
                <span className="block">
                  <RotatingWord />,
                </span>
                not to silence.
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft sm:text-lg">
                {settings.tagline} Create a waitlist page, let referrals grow it, and hand out early
                access when you ship — all from one place.
              </p>
            </Reveal>
            <Reveal delay={200}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/signup" className="btn-accent shine px-6 py-3 text-[15px]">
                  Start a waitlist — free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/explore" className="btn-ghost px-6 py-3 text-[15px]">
                  Browse live waitlists
                </Link>
              </div>
            </Reveal>
            <Reveal delay={260}>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2">
                  {['AK', 'MJ', 'RS', 'LP'].map((initials, index) => (
                    <span
                      key={initials}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-paper text-[10px] font-bold text-white ${
                        ['bg-ember', 'bg-plum', 'bg-moss', 'bg-gold'][index]
                      }`}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-ink-mute">
                  <span className="font-semibold text-ink">
                    <CountUp value={metrics?.signups ?? 0} />
                  </span>{' '}
                  signups collected across{' '}
                  <span className="font-semibold text-ink">
                    <CountUp value={metrics?.waitlists ?? 0} />
                  </span>{' '}
                  waitlists
                </p>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-ink/10 pt-6">
                <div>
                  <dt className="eyebrow">Waitlists</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">
                    <CountUp value={metrics?.waitlists ?? 0} />
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Signups</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">
                    <CountUp value={metrics?.signups ?? 0} />
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Referrals</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold">
                    <CountUp value={metrics?.referrals ?? 0} />
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal variant="scale" delay={160} className="relative">
            <HeroScene />
          </Reveal>
        </div>
      </section>

      <div className="marquee-mask border-b border-paper-line bg-white/70 py-3.5">
        <div className="marquee-track flex w-max items-center gap-8 pr-8">
          {[...marquee, ...marquee].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute"
            >
              {item}
              <span className="h-1 w-1 rounded-full bg-ember/50" aria-hidden />
            </span>
          ))}
        </div>
      </div>
      <div className="marquee-mask border-b border-paper-line bg-paper-sunk/50 py-2.5" aria-hidden>
        <div className="marquee-track marquee-reverse flex w-max items-center gap-7 pr-7">
          {[...marquee].reverse().concat([...marquee].reverse()).map((item, index) => (
            <span
              key={`reverse-${item}-${index}`}
              className="flex items-center gap-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-mute/70"
            >
              {item}
              <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden />
            </span>
          ))}
        </div>
      </div>

      <Spotlight className="shell conserve relative overflow-hidden py-16 sm:py-20">
        <SectionShapes />
        <Reveal>
          <SectionHeading
            eyebrow="What you get"
            title="Everything a launch needs. Nothing it doesn’t."
            description="Built for indie hackers and small teams shipping something new."
          />
        </Reveal>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 60} className={feature.span}>
              <Tilt className="h-full" max={5}>
                <article className="card-3d group relative h-full overflow-hidden rounded-2xl border border-paper-line bg-gradient-to-br from-white via-white to-paper/60 p-6 transition-shadow duration-300 hover:shadow-lift">
                  <span className="card-sheen" aria-hidden />
                  <span
                    className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-ember/15 via-gold/15 to-transparent opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden
                  />
                  {feature.span ? (
                    <span
                      className="pointer-events-none absolute -right-4 top-1/2 hidden h-44 w-44 -translate-y-1/2 items-center justify-center lg:flex"
                      aria-hidden
                    >
                      <span className="absolute inset-0 rounded-full border border-ember/15" />
                      <span className="absolute inset-6 animate-spin-slower rounded-full border border-dashed border-gold/30" />
                      <span className="absolute inset-12 rounded-full border border-ember/15" />
                      <feature.icon className="relative h-14 w-14 text-ember/25 [transform:perspective(400px)_rotateY(-18deg)_rotateX(8deg)]" />
                      <span className="absolute right-2 top-4 h-2 w-2 animate-float rounded-full bg-gold/70 shadow-glow" />
                      <span
                        className="cube-stage absolute -bottom-2 -right-2 h-10 w-10 opacity-60"
                        style={{ '--cube-size': '18px' } as CSSProperties}
                      >
                        <div className="cube cube-slow">
                          {[0, 1, 2, 3, 4, 5].map((face) => (
                            <span key={face} className="cube-face" />
                          ))}
                        </div>
                      </span>
                    </span>
                  ) : null}
                  <span className="step-ghost pointer-events-none absolute -bottom-2 right-3 font-display text-6xl leading-none opacity-20" aria-hidden>
                    0{index + 1}
                  </span>
                  <div className={feature.span ? 'relative z-10 lg:max-w-[62%]' : 'relative z-10'}>
                    <span className="icon-3d relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-ember via-ember-dark to-plum text-white ring-1 ring-ember/30">
                      <span className="absolute inset-1 rounded-xl border border-white/35" aria-hidden />
                      <feature.icon className="relative h-6 w-6" />
                      <span className="absolute -right-1.5 -top-1.5 h-2 w-2 animate-pulse rounded-full bg-gold shadow-glow" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-ink">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-mute">{feature.body}</p>
                  </div>
                </article>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </Spotlight>

      <section className="relative overflow-hidden border-y border-paper-line bg-white">
        <SectionShapes flip />
        <div className="shell conserve relative py-16 sm:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="Three steps between idea and a waiting audience"
              description="No integrations to wire up, no spreadsheets to reconcile."
            />
          </Reveal>
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div
              className="pointer-events-none absolute left-[12%] right-[12%] top-10 hidden h-px bg-gradient-to-r from-ember/0 via-ember/40 to-ember/0 md:block"
              aria-hidden
            >
              <span className="animate-travel absolute -top-[3px] h-1.5 w-1.5 rounded-full bg-ember shadow-glow" />
            </div>
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 90}>
                <Tilt max={5} className="h-full">
                  <div className="card-3d group relative h-full overflow-hidden rounded-2xl border border-paper-line bg-gradient-to-br from-paper/80 via-white to-paper/60 p-6 transition-shadow hover:shadow-lift">
                    <span className="card-sheen" aria-hidden />
                    <span className="step-ghost pointer-events-none absolute -bottom-3 right-3 font-display text-7xl leading-none" aria-hidden>
                      0{index + 1}
                    </span>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="icon-3d relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-ember via-ember-dark to-plum text-white ring-1 ring-ember/30">
                          <span className="absolute inset-1 rounded-xl border border-white/35" aria-hidden />
                          <step.icon className="relative h-6 w-6" />
                          <span className="absolute -right-1.5 -top-1.5 h-2 w-2 animate-pulse rounded-full bg-gold shadow-glow" aria-hidden />
                        </span>
                        <span className="font-mono text-xs text-ember">0{index + 1}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-ink">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-ink-mute">{step.body}</p>
                    </div>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="shell conserve relative overflow-hidden py-16 sm:py-20">
        <SectionShapes />
        <div className="relative grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal variant="left">
            <p className="eyebrow">The loop</p>
            <h2 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
              One link becomes a growth loop
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink-mute">
              Every subscriber gets a personal invite link. When a friend joins through it, the
              referral is credited, the leaderboard moves, and the list compounds without you
              chasing it.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink-soft">
              {['Unique link per subscriber', 'Attribution stored on every signup', 'Leaderboard and referral counts', 'Reward text you control'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-moss-soft text-moss">
                      <Check className="h-3 w-3" />
                    </span>
                    {item}
                  </li>
                ),
              )}
            </ul>
          </Reveal>
          <Reveal variant="scale" delay={100}>
            <Tilt max={5} className="h-full">
              <ReferralLoopCard />
            </Tilt>
          </Reveal>
        </div>
      </section>

      {waitlists.length > 0 ? (
        <section className="relative overflow-hidden border-y border-paper-line bg-white">
          <SectionShapes />
          <div className="shell conserve relative py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                eyebrow="Live now"
                title="Waitlists building momentum today"
                action={
                  <Link href="/explore" className="btn-ghost">
                    Explore all
                  </Link>
                }
              />
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {waitlists.slice(0, 3).map((waitlist, index) => (
                <Reveal key={waitlist.id} delay={index * 70}>
                  <Tilt max={5}>
                    <Card className="card-3d group relative flex h-full flex-col overflow-hidden p-5 transition-shadow hover:shadow-lift">
                      <span className="card-sheen" aria-hidden />
                      <span className="step-ghost pointer-events-none absolute -bottom-1 right-3 font-display text-5xl leading-none opacity-15" aria-hidden>
                        0{index + 1}
                      </span>
                      <div className="relative z-10 flex items-center justify-between">
                        <p className="eyebrow">{waitlist.isActive ? 'Open' : 'Closed'}</p>
                        <Badge tone={waitlist.isActive ? 'success' : 'neutral'}>
                          {waitlist.isActive ? 'Joining' : 'Paused'}
                        </Badge>
                      </div>
                      <h3 className="relative z-10 mt-2 font-display text-xl text-ink">{waitlist.title}</h3>
                      <p className="relative z-10 mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink-mute">
                        {waitlist.description}
                      </p>
                      <div className="relative z-10 mt-3 h-1 overflow-hidden rounded-full bg-ink/10">
                        <div className="hero-progress h-full rounded-full bg-gradient-to-r from-ember via-gold to-plum" />
                      </div>
                      <div className="relative z-10 mt-4 flex items-center justify-between border-t border-paper-line pt-3">
                        <span className="text-xs text-ink-mute">
                          {formatNumber(waitlist.signupCount)} waiting
                        </span>
                        <Link
                          href={`/w/${waitlist.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-ember transition group-hover:gap-2"
                        >
                          Join <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </Card>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="shell conserve relative overflow-hidden py-16 sm:py-20">
        <SectionShapes flip />
        <Reveal>
          <SectionHeading
            eyebrow="Proof"
            title="Small launches, real queues"
            description="The kind of feedback a waitlist should earn."
          />
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {proof.map((item, index) => (
            <Reveal key={item.name} delay={index * 80}>
              <Tilt max={4} className="h-full">
                <figure className="card-3d group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-paper-line bg-white p-6 shadow-card">
                <span className="card-sheen" aria-hidden />
                <span className="quote-3d pointer-events-none absolute right-1 top-0 font-display text-8xl leading-none" aria-hidden>“</span>
                <blockquote className="relative z-10 text-sm leading-6 text-ink-soft">“{item.quote}”</blockquote>
                <figcaption className="relative z-10 mt-5 flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold text-white ${
                      ['bg-ember', 'bg-plum', 'bg-moss'][index % 3]
                    }`}
                  >
                    {item.name.slice(0, 1)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{item.name}</span>
                    <span className="block text-xs text-ink-mute">{item.role}</span>
                  </span>
                  </figcaption>
                </figure>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-paper-line bg-white">
        <div className="absolute inset-0 bg-aurora-warm opacity-40" aria-hidden />
        <SectionShapes flip className="opacity-60" />
        <div className="shell conserve relative py-16 sm:py-20">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <p className="eyebrow">Pricing</p>
                <h2 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
                  Start free, upgrade when the list grows
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-ink-mute">
                  The free plan covers one launch. Paid plans add more waitlists, higher subscriber
                  limits and early-access tooling.
                </p>
                <Link href="/pricing" className="btn-primary mt-6">
                  Compare plans
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {settings.plans.map((plan, index) => (
                  <Reveal key={plan.id} delay={index * 70}>
                    <Tilt max={6} className="h-full">
                      <div
                        className={`card-3d group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 transition-shadow hover:shadow-lift ${
                          plan.highlighted
                            ? 'border-ember/40 bg-white shadow-glow'
                            : 'border-paper-line bg-white'
                        }`}
                      >
                        <span className="card-sheen" aria-hidden />
                        <div className="relative z-10 flex items-center justify-between">
                          <p className="eyebrow">{plan.name}</p>
                          {plan.highlighted ? <Badge tone="danger">Popular</Badge> : null}
                        </div>
                        <p className="relative z-10 mt-2 font-display text-3xl font-semibold text-ink">
                          ${plan.priceMonthly}
                          <span className="text-sm font-normal text-ink-mute">/mo</span>
                        </p>
                        <p className="relative z-10 mt-2 text-xs leading-5 text-ink-mute">{plan.blurb}</p>
                        <ul className="relative z-10 mt-3 flex-1 space-y-1.5 text-xs text-ink-soft">
                          {plan.features.slice(0, 3).map((item) => (
                            <li key={item} className="flex items-center gap-1.5">
                              <Check className="h-3 w-3 text-moss" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Tilt>
                  </Reveal>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="shell conserve relative overflow-hidden py-16 sm:py-20">
        <SectionShapes />
        <Reveal>
          <SectionHeading eyebrow="Questions" title="Before you ask" />
        </Reveal>
        <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
          {faqs.map((faq, index) => (
            <Reveal key={faq.q} delay={index * 50}>
              <details className="card-3d group relative overflow-hidden rounded-2xl border border-paper-line bg-white p-5 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink">
                  {faq.q}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-paper-line text-ink-mute transition group-open:rotate-45 group-open:border-ember/30 group-open:text-ember">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-6 text-ink-mute">{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="shell pb-20">
        <Reveal variant="scale">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center text-paper sm:px-12">
            <div className="absolute inset-0 bg-ember-glow opacity-70" aria-hidden />
            <div className="noise absolute inset-0" aria-hidden />
            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-gold/25 [transform:rotateX(64deg)] animate-spin-slower" aria-hidden />
            <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full border border-ember/20 [transform:rotateX(64deg)] animate-spin-slower [animation-direction:reverse]" aria-hidden />
            <div
              className="cube-stage absolute bottom-12 right-10 hidden h-14 w-14 opacity-50 sm:block"
              style={{ '--cube-size': '26px' } as CSSProperties}
              aria-hidden
            >
              <div className="cube cube-slow">
                {[0, 1, 2, 3, 4, 5].map((face) => (
                  <span key={face} className="cube-face" />
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute right-8 top-10 hidden animate-float sm:block" aria-hidden>
              <div className="rounded-full border border-paper/15 bg-paper/10 px-3 py-1.5 text-[10px] font-semibold text-paper/70 backdrop-blur">
                <span className="text-moss">+128</span> signups today
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-10 left-8 hidden animate-float [animation-delay:1.2s] sm:block" aria-hidden>
              <div className="rounded-full border border-paper/15 bg-paper/10 px-3 py-1.5 text-[10px] font-semibold text-paper/70 backdrop-blur">
                <span className="text-gold">3</span> referrals to reward
              </div>
            </div>
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-paper/50">
                Launch day starts here
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl sm:text-4xl">
                Your launch deserves a queue.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-paper/70">
                Publish a waitlist in minutes and start collecting the audience you will launch to.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/signup" className="btn-accent shine px-6 py-3">
                  Create your waitlist
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="btn border border-paper/25 px-6 py-3 text-paper hover:-translate-y-0.5 hover:bg-paper/10"
                >
                  Talk to us
                </Link>
              </div>
              <p className="mt-6 text-[11px] text-paper/50">{siteUrl()}</p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
