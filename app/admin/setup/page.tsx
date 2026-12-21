import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { countAdmins, currentUser } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { adminSeed } from '@/lib/config';
import { Alert, Card } from '@/components/ui';
import AdminSetupForm from '@/components/admin-setup-form';

export const metadata: Metadata = {
  title: 'First administrator',
  robots: { index: false, follow: false },
};

export default async function AdminSetupPage() {
  await ensureBootstrap();
  const admins = await countAdmins();
  if (admins > 0) redirect('/admin/signin');
  const user = await currentUser();
  if (user?.role === 'admin') redirect('/admin');
  const seed = adminSeed();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-lg">
        <div className="text-center">
          <p className="eyebrow">First run</p>
          <h1 className="mt-2 font-display text-3xl text-ink">Create the owner account</h1>
          <p className="mt-2 text-sm text-ink-mute">
            This screen exists once. After the first administrator is created it closes permanently and
            sign-in takes over.
          </p>
        </div>

        {seed.email ? (
          <div className="mt-6">
            <Alert tone="info" title="Server credentials are configured">
              ADMIN_EMAIL and ADMIN_PASSWORD are set, so the administrator is seeded automatically at
              startup. Sign in at{' '}
              <Link href="/admin/signin" className="font-semibold underline">
                /admin/signin
              </Link>
              .
            </Alert>
          </div>
        ) : null}

        <Card className="mt-6 p-6">
          <AdminSetupForm />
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
