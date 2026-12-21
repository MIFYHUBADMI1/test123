import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getSettings,
  getWaitlistBySlug,
  countSignups,
  referralStats,
  listSignups,
} from '@/lib/repo';
import { currentUser } from '@/lib/auth';
import { formatNumber } from '@/lib/format';
import { siteUrl } from '@/lib/config';
import { shareTargets } from '@/lib/links';
import JoinForm from '@/components/join-form';
import Countdown from '@/components/countdown';
import ListenButton from '@/components/listen-button';
import ShareBox from '@/components/share-box';
import Reveal from '@/components/reveal';
import Tilt from '@/components/tilt';
import CountUp from '@/components/count-up';
import { Badge, Card } from '@/components/ui';
import { ArrowRight, Bolt, Check, LinkIcon, Users } from '@/components/icons';
import { track } from '@/lib/atai';
import { readVisitorId } from '@/lib/visitor';

async function load(slug: string) {
  const waitlist = await getWaitlistBySlug(slug);
  if (!waitlist) return null;
  const [signups, referrals, recent] = await Promise.all([
    countSignups(waitlist.id),
    referralStats(waitlist.id),
    listSignups(waitlist.id, { status: 'all', limit: 6 }),
  ]);
  return { waitlist, signups, referrals, recent };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const waitlist = await getWaitlistBySlug(slug);
  if (!waitlist) return { title: 'Waitlist not found', robots: { index: false, follow: false } };
  const description = waitlist.description.slice(0, 155);
  return {
    title: `${waitlist.title} — join the waitlist`,
    description,
    alternates: { canonical: `/w/${waitlist.slug}` },
    openGraph: {
      type: 'website',
      title: waitlist.title,
      description,
      url: `/w/${waitlist.slug}`,
      siteName: 'waitelisted',
    },
    twitter: { card: 'summary', title: waitlist.title, description },
  };
}

const steps = [
  { title: 'Join with your email', body: 'One field, no account required.', icon: Users },
  { title: 'Share your invite link', body: 'Every friend who joins counts as your referral.', icon: LinkIcon },
  { title: 'Get early access', body: 'When the product opens, the list is invited first.', icon: Bolt },
];

const initialsFor = (email: string): string => {
  const local = email.split('@')[0] ?? '';
  return local.replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || 'WL';
};

const maskEmail = (email: string): string => {
  const [local, domain] = email.split('@');
  if (!domain) return 'a new member';
  return `${local.slice(0, 1)}${'•'.repeat(Math.min(4, Math.max(2, local.length - 1)))}@${domain}`;
};

export default async function PublicWaitlistPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string; joined?: string; verified?: string }>;
}) {
  const { slug } = await params;
  const { ref, verified } = await searchParams;
  const data = await load(slug);
  if (!data) notFound();
  const { waitlist, signups, referrals, recent } = data;
  const [settings, viewer] = await Promise.all([getSettings(), currentUser()]);
  const referralCode = typeof ref === 'string' && /^[A-Za-z0-9]{6,12}$/.test(ref) ? ref.toUpperCase() : undefined;
  const isOwner = viewer?.id === waitlist.ownerId;
  const pageUrl = `${siteUrl()}/w/${waitlist.slug}`;

  const visitorId = await readVisitorId();
  await track('waitlist_view', {
    path: `/w/${waitlist.slug}`,
    visitorId,
    userId: viewer?.id,
    properties: { slug: waitlist.slug, waitlistId: waitlist.id },
  });

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: waitlist.productName || waitlist.title,
    description: waitlist.description,
    url: pageUrl,
    brand: { '@type': 'Brand', name: waitlist.productName || waitlist.title },
    ...(waitlist.launchAt ? { releaseDate: waitlist.launchAt } : {}),
    offers: {
      '@type': 'Offer',
      availability: waitlist.isActive ? 'https://schema.org/PreOrder' : 'https://schema.org/SoldOut',
      url: pageUrl,
      price: '0',
      priceCurrency: 'USD',
    },
  };
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl() },
      { '@type': 'ListItem', position: 2, name: 'Explore', item: `${siteUrl()}/explore` },
      { '@type': 'ListItem', position: 3, name: waitlist.title, item: pageUrl },
    ],
  };

  return (
    <div style={{ ['--wl-accent' as string]: waitlist.widgetColor }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]) }}
      />

      <section className="relative overflow-hidden border-b border-paper-line">
        <div
          className="absolute inset-0 opacity-70"
          aria-hidden
          style={{
            background: `radial-gradient(55% 55% at 18% 12%, ${waitlist.widgetColor}30, transparent 62%), radial-gradient(45% 45% at 85% 25%, ${waitlist.widgetColor}22, transparent 60%)`,
          }}
        />
        <div
          className="absolute inset-0 bg-grid-lines bg-grid opacity-25 [mask-image:radial-gradient(70%_60%_at_40%_20%,black,transparent)]"
          aria-hidden
        />
        <div className="shell relative grid gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:py-20">
          <div>
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">{waitlist.productName || 'Launching soon'}</span>
                {waitlist.launchedAt ? <Badge tone="success">Now open</Badge> : null}
                {!waitlist.isActive ? <Badge>Closed to new signups</Badge> : null}
              </div>
            </Reveal>
            <Reveal delay={60}>
              <h1 className="mt-5 text-balance font-display text-4xl leading-[1.06] text-ink sm:text-5xl">
                {waitlist.title}
              </h1>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-4 max-w-xl whitespace-pre-line text-base leading-7 text-ink-soft">
                {waitlist.description}
              </p>
            </Reveal>

            {verified === '1' ? (
              <Reveal delay={150}>
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" />
                  Email confirmed. Your spot on the list is locked in.
                </p>
              </Reveal>
            ) : null}
            {verified === 'invalid' ? (
              <Reveal delay={150}>
                <p className="mt-4 rounded-xl border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
                  That confirmation link is invalid or has expired. Join the list again to get a new
                  one.
                </p>
              </Reveal>
            ) : null}

            <Reveal delay={160}>
              <div className="mt-4 flex flex-wrap items-start gap-4">
                <ListenButton slug={waitlist.slug} />
                {waitlist.launchAt && !waitlist.launchedAt ? (
                  <Countdown
                    target={waitlist.launchAt}
                    initialNow={Date.now()}
                    accent={waitlist.widgetColor}
                  />
                ) : null}
              </div>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2">
                  {recent.slice(0, 5).map((signup, index) => (
                    <span
                      key={signup.id}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-paper text-[10px] font-bold text-white"
                      style={{
                        background: [waitlist.widgetColor, '#4B2E4F', '#4A5D43', '#E7A93C', '#111110'][index % 5],
                      }}
                      title={maskEmail(signup.email)}
                    >
                      {initialsFor(signup.email)}
                    </span>
                  ))}
                </div>
                <p className="text-xs leading-5 text-ink-mute">
                  <span className="font-semibold text-ink">
                    <CountUp value={signups} />
                  </span>{' '}
                  people waiting
                  {referrals.total > 0 ? (
                    <>
                      {' '}·{' '}
                      <span className="font-semibold text-ink">{formatNumber(referrals.total)}</span> referrals
                    </>
                  ) : null}
                </p>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <dl className="mt-8 flex flex-wrap gap-8 border-t border-paper-line pt-6 text-sm">
                <div>
                  <dt className="eyebrow">Waiting</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                    <CountUp value={signups} />
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Referrals</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                    <CountUp value={referrals.total} />
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Status</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                    {waitlist.launchedAt ? 'Open' : waitlist.isActive ? 'Building' : 'Paused'}
                  </dd>
                </div>
              </dl>
            </Reveal>

            {referralCode ? (
              <Reveal delay={280}>
                <p className="mt-6 flex items-start gap-2 rounded-xl border border-ink/10 bg-white/80 px-3 py-2 text-sm text-ink-soft backdrop-blur">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
                  You were invited by a friend. Joining with their link moves them up the list.
                </p>
              </Reveal>
            ) : null}

            {waitlist.productUrl && waitlist.launchedAt ? (
              <a
                href={waitlist.productUrl}
                className="btn-primary mt-6"
                rel="noreferrer"
                target="_blank"
              >
                Visit the product
                <ArrowRight className="h-4 w-4" />
              </a>
            ) : null}

            {isOwner ? (
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href={`/waitlists/${waitlist.id}`} className="btn-ghost text-xs">
                  Manage this waitlist
                </Link>
                <Link href="/dashboard" className="btn-quiet text-xs">
                  Dashboard
                </Link>
              </div>
            ) : null}
          </div>

          <Reveal variant="scale" delay={120}>
            <Tilt max={5}>
              <Card className="relative overflow-hidden p-6 shadow-lift">
                <span
                  className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-30 blur-2xl"
                  style={{ background: waitlist.widgetColor }}
                  aria-hidden
                />
                <div className="relative">
                  {waitlist.isActive ? (
                    <>
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-ink">Join the list</h2>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss opacity-60" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-moss" />
                          </span>
                          Live
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-ink-mute">
                        {settings.featureFlags.referrals
                          ? settings.referralRewardText
                          : 'Be first to know when this launches. One field, no account required.'}
                      </p>
                      <div className="mt-5">
                        <JoinForm
                          slug={waitlist.slug}
                          referralCode={settings.featureFlags.referrals ? referralCode : undefined}
                          accent={waitlist.widgetColor}
                          buttonLabel={waitlist.widgetText || 'Join the waitlist'}
                          milestone={settings.featureFlags.referrals ? settings.referralMilestone : 0}
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Signups are closed</h2>
                      <p className="mt-2 text-sm leading-6 text-ink-mute">
                        This waitlist is not accepting new entries right now. Check back when the
                        launch reopens.
                      </p>
                      {waitlist.productUrl ? (
                        <a
                          href={waitlist.productUrl}
                          className="btn-primary mt-4"
                          rel="noreferrer"
                          target="_blank"
                        >
                          Visit the product
                        </a>
                      ) : null}
                    </div>
                  )}
                  {settings.featureFlags.referrals && settings.referralMilestone > 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-ink/15 bg-paper/60 p-3">
                      <p className="eyebrow">Referral reward</p>
                      <p className="mt-1 text-xs leading-5 text-ink-soft">
                        Invite {settings.referralMilestone}{' '}
                        {settings.referralMilestone === 1 ? 'friend' : 'friends'} and early access unlocks
                        automatically.
                      </p>
                    </div>
                  ) : null}
                  <div className="mt-6 border-t border-paper-line pt-4">
                    <p className="eyebrow">Share this waitlist</p>
                    <div className="mt-3">
                      <ShareBox url={pageUrl} share={shareTargets(waitlist.title, pageUrl)} />
                    </div>
                  </div>
                </div>
              </Card>
            </Tilt>
          </Reveal>
        </div>
      </section>

      <section className="shell grid gap-4 py-12 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal key={step.title} delay={index * 80}>
            <div className="lift h-full rounded-2xl border border-paper-line bg-white p-5">
              <div className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ background: `${waitlist.widgetColor}18`, color: waitlist.widgetColor }}
                >
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-[11px] text-ink-mute">0{index + 1}</span>
              </div>
              <h2 className="mt-3 text-base font-semibold text-ink">{step.title}</h2>
              <p className="mt-1 text-sm leading-6 text-ink-mute">{step.body}</p>
            </div>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
