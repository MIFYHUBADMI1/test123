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

export default async function NewWaitlistPage() {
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
