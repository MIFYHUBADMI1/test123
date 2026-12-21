import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { ensureBootstrap } from '@/lib/bootstrap';
import { runtimeHealth } from '@/lib/atai';
import { storeDriver } from '@/lib/store';
import { initials } from '@/lib/format';
import AdminNav from '@/components/admin-nav';
import { SignOutButton } from '@/components/auth-form';

export const metadata: Metadata = {
  title: 'Owner console',
  description: 'Private business console.',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  await ensureBootstrap();
  const admin = await requireAdmin();
  const health = await runtimeHealth();
  const driver = storeDriver();

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-paper-line bg-ink text-paper">
        <div className="shell flex flex-col gap-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link href="/admin" className="flex items-center gap-2">
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-paper">
                  <span className="absolute h-2.5 w-2.5 rounded-full bg-ember" />
                </span>
                <span className="font-display text-lg font-semibold tracking-tight">waitelisted</span>
              </Link>
              <span className="rounded-full border border-paper/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-paper/70">
                Owner console
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/" className="hidden text-xs text-paper/60 hover:text-paper sm:inline">
                View site
              </Link>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper/15 text-xs font-semibold">
                  {initials(admin.name, admin.email)}
                </span>
                <span className="hidden text-xs leading-4 text-paper/80 sm:block">
                  <span className="block font-semibold text-paper">{admin.name}</span>
                  <span className="block">{admin.email}</span>
                </span>
              </div>
              <SignOutButton className="btn border border-paper/25 px-3 py-1.5 text-xs text-paper hover:bg-paper/10" />
            </div>
          </div>
          <AdminNav />
        </div>
      </header>

      {driver === 'local' ? (
        <div className="border-b border-amber-300/60 bg-amber-50">
          <div className="shell py-2 text-xs leading-5 text-amber-900">
            <strong className="font-semibold">Development store.</strong> TOTALUM_API_KEY is not set, so
            data is being written to a local file. Set the Totalum key to persist records in the project
            database.
          </div>
        </div>
      ) : null}

      {!health.ok ? (
        <div className="border-b border-ember/30 bg-ember-soft">
          <div className="shell py-2 text-xs leading-5 text-ember-dark">
            <strong className="font-semibold">Runtime not connected.</strong>{' '}
            {health.message ?? 'The Atai runtime health check failed.'} Payments, email, analytics and AI
            copy stay disabled until it reconnects.
          </div>
        </div>
      ) : null}

      <div className="shell py-8">{children}</div>

      <footer className="border-t border-paper-line">
        <div className="shell flex flex-col gap-1 py-4 text-[11px] text-ink-mute sm:flex-row sm:justify-between">
          <span>waitelisted owner console · {admin.role}</span>
          <span>
            Runtime {health.ok ? `connected${health.environment ? ` (${health.environment})` : ''}` : 'not connected'} ·
            data store {driver}
          </span>
        </div>
      </footer>
    </div>
  );
}
