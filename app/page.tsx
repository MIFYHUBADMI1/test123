import Link from 'next/link';
import type { Metadata } from 'next';
import { ensureBootstrap } from '@/lib/bootstrap';
import { getSettings, listAllWaitlists, businessMetrics } from '@/lib/repo';
import { formatNumber } from '@/lib/format';
import { siteUrl } from '@/lib/config';
import { Card, SectionHeading } from '@/components/ui';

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
  },
  {
    title: 'Share one link',
    body: 'Every subscriber gets a personal invite link. Referrals are tracked automatically and credited to the person who shared.',
  },
  {
    title: 'Grant early access',
    body: 'On launch day, one click marks the list as invited, records who got in, and emails everyone still waiting.',
  },
];

const features = [
  {
    title: 'Referral loops built in',
    body: 'Unique invite links per subscriber, credited referrals, and a leaderboard of who is moving the list.',
  },
  {
    title: 'Early-access control',
    body: 'Grant access in bulk, track who received it, and keep a record of the launch date.',
  },
  {
    title: 'Audience insight',
    body: 'Signup velocity, referral share and status breakdown per waitlist — not vanity charts.',
  },
  {
    title: 'Custom waitlist pages',
    body: 'Your title, your copy, your accent colour. No page builder to learn.',
  },
  {
    title: 'AI launch copy',
    body: 'Draft the description from the product name in one click, then edit it like any other text.',
  },
  {
    title: 'Data you keep',
    body: 'Export the whole list to CSV whenever you want. The audience is yours, not locked in an email tool.',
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="border-b border-paper-line bg-paper">
        <div className="shell grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="chip">Pre-launch runway</p>
            <h1 className="mt-5 text-balance font-display text-4xl leading-[1.05] text-ink sm:text-6xl">
              Launch to an audience,
              <br />
              not to silence.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft sm:text-lg">
              {settings.tagline} Create a waitlist page, let referrals grow it, and hand out early
              access when you ship — all from one place.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-accent px-6 py-3">
                Start a waitlist — free
              </Link>
              <Link href="/explore" className="btn-ghost px-6 py-3">
                Browse live waitlists
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-paper-line pt-6">
              <div>
                <dt className="eyebrow">Waitlists</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">
                  {formatNumber(metrics?.waitlists ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Signups</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">
                  {formatNumber(metrics?.signups ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Referrals</dt>
                <dd className="mt-1 font-display text-2xl font-semibold">
                  {formatNumber(metrics?.referrals ?? 0)}
                </dd>
              </div>
            </dl>
          </div>

          <Card className="relative overflow-hidden p-6">
            <div className="grain absolute inset-0 opacity-60" aria-hidden />
            <div className="relative">
              <p className="eyebrow">Preview</p>
              <div className="mt-4 rounded-xl border border-paper-line bg-white p-5 shadow-card">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute">
                  Launching soon
                </p>
                <h2 className="mt-2 font-display text-2xl text-ink">Atlas</h2>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Notes that link themselves. Join the list to get in on the first build.
                </p>
                <div className="mt-4 space-y-2">
                  <div className="h-9 rounded-lg border border-paper-line bg-paper-sunk" />
                  <div className="h-9 rounded-lg bg-ember/90" />
                </div>
                <p className="mt-3 text-[11px] text-ink-mute">
                  1,284 people waiting · 312 referrals · 4 days left
                </p>
              </div>
              <p className="mt-4 text-xs leading-5 text-ink-mute">
                Every public waitlist page looks like this — your copy, your colour, your product.
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section className="shell py-16">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps between idea and a waiting audience"
          description="No integrations to wire up, no spreadsheets to reconcile."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={step.title} className="p-6">
              <span className="font-mono text-xs text-ember">0{index + 1}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-mute">{step.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-paper-line bg-white">
        <div className="shell py-16">
          <SectionHeading
            eyebrow="What you get"
            title="Everything a launch needs, nothing it does not"
            description="Built for indie hackers and small teams shipping something new."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-paper-line p-5">
                <h3 className="text-base font-semibold text-ink">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-mute">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {waitlists.length > 0 ? (
        <section className="shell py-16">
          <SectionHeading
            eyebrow="Live now"
            title="Waitlists building momentum today"
            action={
              <Link href="/explore" className="btn-ghost">
                Explore all
              </Link>
            }
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {waitlists.slice(0, 3).map((waitlist) => (
              <Card key={waitlist.id} className="flex flex-col p-5">
                <p className="eyebrow">{waitlist.isActive ? 'Open' : 'Closed'}</p>
                <h3 className="mt-2 font-display text-xl text-ink">{waitlist.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-ink-mute">
                  {waitlist.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-ink-mute">
                    {formatNumber(waitlist.signupCount)} waiting
                  </span>
                  <Link href={`/w/${waitlist.slug}`} className="text-sm font-semibold text-ember hover:underline">
                    Join →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section className="shell py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 className="mt-2 font-display text-3xl text-ink">Start free, upgrade when the list grows</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink-mute">
              The free plan covers one launch. Paid plans add more waitlists, higher subscriber limits
              and early-access tooling.
            </p>
            <Link href="/pricing" className="btn-primary mt-6">
              Compare plans
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {settings.plans.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-xl border p-5 ${
                  plan.highlighted ? 'border-ember/40 bg-ember-soft/50' : 'border-paper-line bg-white'
                }`}
              >
                <p className="eyebrow">{plan.name}</p>
                <p className="mt-2 font-display text-3xl font-semibold text-ink">
                  ${plan.priceMonthly}
                  <span className="text-sm font-normal text-ink-mute">/mo</span>
                </p>
                <p className="mt-2 text-xs leading-5 text-ink-mute">{plan.blurb}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-ink-soft">
                  {plan.features.slice(0, 3).map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-paper-line bg-white">
        <div className="shell py-16">
          <SectionHeading eyebrow="Questions" title="Before you ask" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-xl border border-paper-line p-5">
                <h3 className="text-sm font-semibold text-ink">{faq.q}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-mute">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-16">
        <div className="rounded-2xl bg-ink px-6 py-12 text-center text-paper sm:px-12">
          <h2 className="font-display text-3xl sm:text-4xl">Your launch deserves a queue.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-paper/70">
            Publish a waitlist in minutes and start collecting the audience you will launch to.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn-accent px-6 py-3">
              Create your waitlist
            </Link>
            <Link
              href="/contact"
              className="btn border border-paper/25 px-6 py-3 text-paper hover:bg-paper/10"
            >
              Talk to us
            </Link>
          </div>
          <p className="mt-6 text-[11px] text-paper/50">{siteUrl()}</p>
        </div>
      </section>
    </div>
  );
}
