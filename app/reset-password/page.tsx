import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import ResetForm from '@/components/reset-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Choose a new password',
  description: 'Set a new password for your waitelisted account.',
  alternates: { canonical: '/reset-password' },
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const user = await currentUser();
  if (user) redirect('/dashboard');
  const token = typeof params.token === 'string' ? params.token : '';

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-aurora-warm opacity-50" aria-hidden />
      <div className="shell relative grid gap-10 py-16 lg:grid-cols-[1fr_420px] lg:items-center">
        <div className="max-w-lg">
          <p className="eyebrow">Account recovery</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Choose a new password.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-mute">
            Pick something at least eight characters long. All other sessions are signed out once
            the password changes.
          </p>
          <p className="mt-6 text-sm text-ink-mute">
            Need a new link?{' '}
            <Link href="/forgot-password" className="font-semibold text-ink hover:underline">
              Request one
            </Link>
            .
          </p>
        </div>
        <Card className="p-6">
          {token ? (
            <ResetForm token={token} />
          ) : (
            <div>
              <h2 className="text-lg font-semibold text-ink">This link is incomplete</h2>
              <p className="mt-2 text-sm leading-6 text-ink-mute">
                Open the link from your reset email, or request a fresh one.
              </p>
              <Link href="/forgot-password" className="btn-accent mt-5 w-full">
                Request a reset link
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
