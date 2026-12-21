import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { AuthForm } from '@/components/auth-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage your waitlists, referrals and early access.',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string }>;
}) {
  const params = await searchParams;
  const user = await currentUser();
  if (user) redirect(params.next ?? '/dashboard');
  const next = params.next && params.next.startsWith('/') ? params.next : '/dashboard';

  return (
    <div className="shell grid gap-10 py-16 lg:grid-cols-[1fr_420px] lg:items-center">
      <div className="max-w-lg">
        <p className="eyebrow">Welcome back</p>
        <h1 className="mt-2 font-display text-4xl text-ink">Pick up where your list left off.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-mute">
          Sign in to see signups, referral activity and launch status for every waitlist you own.
        </p>
        <p className="mt-6 text-sm text-ink-mute">
          No account yet?{' '}
          <Link href="/signup" className="font-semibold text-ink hover:underline">
            Create one free
          </Link>
          .
        </p>
      </div>
      <Card className="p-6">
        <AuthForm mode="login" next={next} />
      </Card>
    </div>
  );
}
