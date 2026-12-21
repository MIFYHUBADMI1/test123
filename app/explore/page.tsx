import type { Metadata } from 'next';
import { listAllWaitlists } from '@/lib/repo';
import { formatDate } from '@/lib/format';
import ExploreGrid from '@/components/explore-grid';
import Reveal from '@/components/reveal';
import { SectionHeading } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Explore live waitlists',
  description: 'Browse public waitlists building momentum before launch.',
  alternates: { canonical: '/explore' },
};

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const waitlists = await listAllWaitlists(120).catch(() => []);
  const items = waitlists.map((waitlist) => ({
    id: waitlist.id,
    slug: waitlist.slug,
    title: waitlist.title,
    productName: waitlist.productName,
    description: waitlist.description,
    signupCount: waitlist.signupCount,
    referralCount: waitlist.referralCount,
    isActive: waitlist.isActive,
    launchLabel:
      waitlist.launchAt && new Date(waitlist.launchAt).getTime() > Date.now()
        ? `Launches ${formatDate(waitlist.launchAt)}`
        : null,
    createdAt: waitlist.createdAt,
  }));

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-72 bg-aurora-warm opacity-60" aria-hidden />
      <div className="shell relative py-14 sm:py-16">
        <Reveal>
          <SectionHeading
            eyebrow="Explore"
            title="Waitlists building momentum right now"
            description="Public pages from creators and teams launching something new. Search, sort and join in a click."
          />
        </Reveal>
        <ExploreGrid items={items} initialQuery={params.q ?? ''} />
      </div>
    </div>
  );
}
