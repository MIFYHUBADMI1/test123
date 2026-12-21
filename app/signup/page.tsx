import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { AuthForm } from '@/components/auth-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Create your account',
  description: 'Create a free waitelisted account and publish your first waitlist in minutes.',
  alternates: { canonical: '/signup' },
  robots: { index: true, follow: true },
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const user = await currentUser();
  if (user) redirect('/dashboard');
  const next = params.next && params.next.startsWith('/') ? params.next : '/dashboard';

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-aurora-warm opacity-50" aria-hidden />
      <div className="shell relative grid gap-10 py-16 lg:grid-cols-[1fr_420px] lg:items-center">
      <div className="max-w-lg">
        <p className="eyebrow">Free plan</p>
        <h1 className="mt-2 font-display text-4xl text-ink">Start your first waitlist.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-mute">
          One account, one free waitlist, up to 100 signups. Upgrade later when the queue outgrows the
          plan.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-ink-soft">
          <li>· Publish a public waitlist page with your own copy and colour</li>
          <li>· Give every subscriber a referral link that tracks itself</li>
          <li>· Export the list whenever you want</li>
        </ul>
        <p className="mt-6 text-sm text-ink-mute">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-ink hover:underline">
            Sign in
          </Link>
          .
        </p>
      </div>
      <Card className="animate-pop p-6">
        <AuthForm mode="signup" next={next} />
      </Card>
      </div>
    </div>
  );
}
