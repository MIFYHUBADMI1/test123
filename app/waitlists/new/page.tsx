import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getSettings, listUserWaitlists } from '@/lib/repo';
import { planById } from '@/lib/plans';
import { Alert, Card } from '@/components/ui';
import WaitlistForm from '@/components/waitlist-form';

export const metadata: Metadata = {
  title: 'New waitlist',
  description: 'Create a public waitlist page.',
  robots: { index: false, follow: false },
};

export default async function NewWaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const user = await requireUser('/waitlists/new');
  const [settings, waitlists] = await Promise.all([getSettings(), listUserWaitlists(user.id)]);
  const plan = planById(settings.plans, user.plan);
  const atLimit = waitlists.length >= plan.maxWaitlists;

  return (
    <div className="shell max-w-3xl py-12">
      <Link href="/dashboard" className="text-sm text-ink-mute hover:text-ink">
        ← Dashboard
      </Link>
      <h1 className="mt-3 font-display text-4xl text-ink">New waitlist</h1>
      <p className="mt-2 text-sm text-ink-mute">
        The public page is live as soon as you save. You can change any of this later.
      </p>

      {welcome === '1' ? (
        <div className="mt-6 rounded-2xl border border-ember/20 bg-ember-soft/50 p-5">
          <p className="eyebrow">Welcome aboard</p>
          <h2 className="mt-1 font-display text-2xl text-ink">Your first launch in three steps</h2>
          <ol className="mt-3 grid gap-3 text-sm text-ink-soft sm:grid-cols-3">
            <li className="rounded-xl border border-paper-line bg-white p-3">
              <span className="font-semibold text-ink">1. Name it</span>
              <p className="mt-1 text-xs leading-5 text-ink-mute">Add the product, a short pitch and your accent colour.</p>
            </li>
            <li className="rounded-xl border border-paper-line bg-white p-3">
              <span className="font-semibold text-ink">2. Share the link</span>
              <p className="mt-1 text-xs leading-5 text-ink-mute">Every subscriber gets an invite link that tracks referrals.</p>
            </li>
            <li className="rounded-xl border border-paper-line bg-white p-3">
              <span className="font-semibold text-ink">3. Grant access</span>
              <p className="mt-1 text-xs leading-5 text-ink-mute">On launch day, invite the list in one click and export the CSV.</p>
            </li>
          </ol>
        </div>
      ) : null}

      {atLimit ? (
        <div className="mt-6">
          <Alert tone="warning" title={`${plan.name} plan limit reached`}>
            You have {waitlists.length} of {plan.maxWaitlists} waitlists. Upgrade on the{' '}
            <Link href="/pricing" className="font-semibold underline">
              pricing page
            </Link>{' '}
            to add another.
          </Alert>
        </div>
      ) : null}

      <Card className="mt-6 p-6">
        <WaitlistForm mode="create" aiEnabled={settings.featureFlags.aiCopy} />
      </Card>
    </div>
  );
}
