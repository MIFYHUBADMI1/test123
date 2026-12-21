import type { Metadata } from 'next';
import { getSettings } from '@/lib/repo';
import { currentUser } from '@/lib/auth';
import { siteUrl } from '@/lib/config';
import PlanButtons from '@/components/plan-buttons';
import { SectionHeading } from '@/components/ui';
import Reveal from '@/components/reveal';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Free, Pro and Business plans for waitelisted. Start free with one waitlist, upgrade for more launches, higher subscriber limits and early-access tooling.',
  alternates: { canonical: '/pricing' },
  openGraph: { title: 'Pricing · waitelisted', url: '/pricing' },
};

export default async function PricingPage() {
  const [settings, user] = await Promise.all([getSettings(), currentUser()]);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'waitelisted',
    description: 'Waitlist, referral and early-access platform for product launches.',
    brand: { '@type': 'Brand', name: 'waitelisted' },
    offers: settings.plans.map((plan) => ({
      '@type': 'Offer',
      name: plan.name,
      price: plan.priceMonthly.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: `${siteUrl()}/pricing`,
    })),
  };

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-80 bg-aurora-warm opacity-60" aria-hidden />
      <div className="shell relative py-14 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Reveal>
        <SectionHeading
          eyebrow="Pricing"
          title="Priced for your first launch"
          description="Every plan includes referral tracking, CSV export and the public waitlist page. Upgrade only when your list outgrows the limits."
        />
      </Reveal>
      <div className="mt-10">
        <PlanButtons plans={settings.plans} signedIn={Boolean(user)} currentPlan={user?.plan} />
      </div>
      <p className="mt-4 text-center text-xs text-ink-mute">
        Secure checkout runs on the Atai runtime. Prices in USD, billed monthly, cancel any time.
      </p>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        <div className="lift rounded-xl border border-paper-line bg-white p-5">
          <h2 className="text-sm font-semibold text-ink">Monthly billing</h2>
          <p className="mt-2 text-sm leading-6 text-ink-mute">
            Plans renew monthly. Cancel any time and keep access until the period ends.
          </p>
        </div>
        <div className="lift rounded-xl border border-paper-line bg-white p-5">
          <h2 className="text-sm font-semibold text-ink">No card for free</h2>
          <p className="mt-2 text-sm leading-6 text-ink-mute">
            The free plan never asks for payment details. Upgrade from the dashboard when you are ready.
          </p>
        </div>
        <div className="lift rounded-xl border border-paper-line bg-white p-5">
          <h2 className="text-sm font-semibold text-ink">Refunds by request</h2>
          <p className="mt-2 text-sm leading-6 text-ink-mute">
            Payments are handled by our payment runtime. Refund requests are reviewed in the owner
            console within 14 days.
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
