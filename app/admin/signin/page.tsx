import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { countAdmins, currentUser } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { AuthForm } from '@/components/auth-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Owner sign in',
  robots: { index: false, follow: false },
};

export default async function AdminSigninPage() {
  await ensureBootstrap();
  const admins = await countAdmins();
  if (admins === 0) redirect('/admin/setup');
  const user = await currentUser();
  if (user?.role === 'admin') redirect('/admin');

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="eyebrow">Owner console</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Sign in to run the business</h1>
          <p className="mt-2 text-sm text-ink-mute">
            Administrator accounts only. Everyone else is redirected away.
          </p>
        </div>
        <Card className="mt-6 p-6">
          <AuthForm mode="login" next="/admin" />
        </Card>
        <p className="mt-6 text-center text-xs text-ink-mute">
          <Link href="/" className="hover:text-ink hover:underline">
            ← Back to the site
          </Link>
        </p>
      </div>
    </div>
  );
}
