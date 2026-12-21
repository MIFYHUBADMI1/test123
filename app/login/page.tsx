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
  searchParams: Promise<{ next?: string; email?: string; reset?: string }>;
}) {
  const params = await searchParams;
  const user = await currentUser();
  if (user) redirect(params.next ?? '/dashboard');
  const next = params.next && params.next.startsWith('/') ? params.next : '/dashboard';

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-aurora-warm opacity-50" aria-hidden />
      <div className="shell relative grid gap-10 py-16 lg:grid-cols-[1fr_420px] lg:items-center">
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
        <p className="mt-3 text-sm text-ink-mute">
          Forgot your password?{' '}
          <Link href="/forgot-password" className="font-semibold text-ink hover:underline">
            Reset it
          </Link>
          .
        </p>
      </div>
      <Card className="p-6">
        {params.reset === '1' ? (
          <div className="mb-4 animate-pop rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
            Password updated. Sign in with your new password.
          </div>
        ) : null}
        <AuthForm mode="login" next={next} />
      </Card>
      </div>
    </div>
  );
}
