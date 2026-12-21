import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSettings, getWaitlistBySlug, countSignups, referralStats } from '@/lib/repo';
import { currentUser } from '@/lib/auth';
import { formatNumber } from '@/lib/format';
import { siteUrl } from '@/lib/config';
import { shareTargets } from '@/lib/links';
import JoinForm from '@/components/join-form';
import ShareBox from '@/components/share-box';
import { Badge, Card } from '@/components/ui';
import { track } from '@/lib/atai';
import { readVisitorId } from '@/lib/visitor';

async function load(slug: string) {
  const waitlist = await getWaitlistBySlug(slug);
  if (!waitlist) return null;
  const [signups, referrals] = await Promise.all([countSignups(waitlist.id), referralStats(waitlist.id)]);
  return { waitlist, signups, referrals };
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

export default async function PublicWaitlistPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string; joined?: string }>;
}) {
  const { slug } = await params;
  const { ref } = await searchParams;
  const data = await load(slug);
  if (!data) notFound();
  const { waitlist, signups, referrals } = data;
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
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]) }}
      />
      <section
        className="border-b border-paper-line"
        style={{ background: `linear-gradient(180deg, ${waitlist.widgetColor}12, transparent 70%)` }}
      >
        <div className="shell grid gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:py-20">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip">{waitlist.productName || 'Launching soon'}</span>
              {waitlist.launchedAt ? <Badge tone="success">Now open</Badge> : null}
              {!waitlist.isActive ? <Badge>Closed to new signups</Badge> : null}
            </div>
            <h1 className="mt-5 text-balance font-display text-4xl leading-[1.08] text-ink sm:text-5xl">
              {waitlist.title}
            </h1>
            <p className="mt-4 max-w-xl whitespace-pre-line text-base leading-7 text-ink-soft">
              {waitlist.description}
            </p>

            <dl className="mt-8 flex flex-wrap gap-8 border-t border-paper-line pt-6 text-sm">
              <div>
                <dt className="eyebrow">Waiting</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink">{formatNumber(signups)}</dd>
              </div>
              <div>
                <dt className="eyebrow">Referrals</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                  {formatNumber(referrals.total)}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Status</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink">
                  {waitlist.launchedAt ? 'Open' : waitlist.isActive ? 'Building' : 'Paused'}
                </dd>
              </div>
            </dl>

            {referralCode ? (
              <p className="mt-6 rounded-lg border border-paper-line bg-white px-3 py-2 text-sm text-ink-soft">
                You were invited by a friend. Joining with their link moves them up the list.
              </p>
            ) : null}

            {waitlist.productUrl && waitlist.launchedAt ? (
              <a href={waitlist.productUrl} className="btn-primary mt-6" rel="noreferrer" target="_blank">
                Visit the product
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

          <Card className="p-6">
            {waitlist.isActive ? (
              <>
                <h2 className="text-lg font-semibold text-ink">Join the list</h2>
                <p className="mt-1 text-sm text-ink-mute">
                  {settings.referralRewardText}
                </p>
                <div className="mt-5">
                  <JoinForm
                    slug={waitlist.slug}
                    referralCode={referralCode}
                    accent={waitlist.widgetColor}
                    buttonLabel={waitlist.widgetText || 'Join the waitlist'}
                  />
                </div>
              </>
            ) : (
              <div>
                <h2 className="text-lg font-semibold text-ink">Signups are closed</h2>
                <p className="mt-2 text-sm leading-6 text-ink-mute">
                  This waitlist is not accepting new entries right now. Check back when the launch
                  reopens.
                </p>
                {waitlist.productUrl ? (
                  <a href={waitlist.productUrl} className="btn-primary mt-4" rel="noreferrer" target="_blank">
                    Visit the product
                  </a>
                ) : null}
              </div>
            )}
            <div className="mt-6 border-t border-paper-line pt-4">
              <p className="eyebrow">Share this waitlist</p>
              <div className="mt-3">
                <ShareBox url={pageUrl} share={shareTargets(waitlist.title, pageUrl)} />
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="shell grid gap-6 py-12 sm:grid-cols-3">
        <div className="rounded-xl border border-paper-line bg-white p-5">
          <p className="eyebrow">Step 1</p>
          <h2 className="mt-2 text-base font-semibold text-ink">Join with your email</h2>
          <p className="mt-1 text-sm leading-6 text-ink-mute">One field, no account required.</p>
        </div>
        <div className="rounded-xl border border-paper-line bg-white p-5">
          <p className="eyebrow">Step 2</p>
          <h2 className="mt-2 text-base font-semibold text-ink">Share your invite link</h2>
          <p className="mt-1 text-sm leading-6 text-ink-mute">
            Every friend who joins with your link counts as your referral.
          </p>
        </div>
        <div className="rounded-xl border border-paper-line bg-white p-5">
          <p className="eyebrow">Step 3</p>
          <h2 className="mt-2 text-base font-semibold text-ink">Get early access</h2>
          <p className="mt-1 text-sm leading-6 text-ink-mute">
            When {waitlist.productName || 'the product'} opens, the list is invited first.
          </p>
        </div>
      </section>
    </div>
  );
}
