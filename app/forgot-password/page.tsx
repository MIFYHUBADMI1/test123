import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import ForgotForm from '@/components/forgot-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Reset your password',
  description: 'Request a password reset link for your waitelisted account.',
  alternates: { canonical: '/forgot-password' },
  robots: { index: false, follow: true },
};

export default async function ForgotPasswordPage() {
  const user = await currentUser();
  if (user) redirect('/dashboard');

  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-aurora-warm opacity-50" aria-hidden />
      <div className="shell relative grid gap-10 py-16 lg:grid-cols-[1fr_420px] lg:items-center">
        <div className="max-w-lg">
          <p className="eyebrow">Account recovery</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Get back to your list.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-mute">
            Enter the email you signed up with. If an account exists, we will send a single-use link
            that expires in 30 minutes.
          </p>
          <p className="mt-6 text-sm text-ink-mute">
            No account yet?{' '}
            <Link href="/signup" className="font-semibold text-ink hover:underline">
              Create one free
            </Link>
            .
          </p>
        </div>
        <Card className="animate-pop p-6">
          <ForgotForm />
        </Card>
      </div>
    </div>
  );
}
