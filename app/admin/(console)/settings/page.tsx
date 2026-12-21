import type { Metadata } from 'next';
import { getSettings } from '@/lib/repo';
import { runtimeHealth } from '@/lib/atai';
import { storeDriver } from '@/lib/store';
import { siteUrl } from '@/lib/config';
import { Alert, Card, SectionHeading } from '@/components/ui';
import AdminSettingsForm from '@/components/admin-settings-form';

export const metadata: Metadata = { title: 'Settings', robots: { index: false, follow: false } };

const Flag = ({ ok, label, detail }: { ok: boolean; label: string; detail: string }) => (
  <div className="flex items-start justify-between gap-3 border-b border-paper-line py-2.5 last:border-0">
    <div>
      <p className="text-sm font-medium text-ink">{label}</p>
      <p className="text-xs text-ink-mute">{detail}</p>
    </div>
    <span
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${
        ok ? 'border-moss/30 bg-moss-soft text-moss' : 'border-ember/30 bg-ember-soft text-ember-dark'
      }`}
    >
      {ok ? 'Set' : 'Missing'}
    </span>
  </div>
);

export default async function AdminSettingsPage() {
  const [settings, health] = await Promise.all([getSettings(), runtimeHealth()]);
  const env = {
    atai: Boolean(process.env.ATAI_API_KEY?.trim()),
    totalum: Boolean(process.env.TOTALUM_API_KEY?.trim()),
    admin: Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD),
    pro: Boolean(
      settings.plans.find((plan) => plan.id === 'pro')?.productId?.trim() ||
        process.env.ATAI_PRODUCT_ID_PRO?.trim(),
    ),
    business: Boolean(
      settings.plans.find((plan) => plan.id === 'business')?.productId?.trim() ||
        process.env.ATAI_PRODUCT_ID_BUSINESS?.trim(),
    ),
    verification: Boolean(process.env.GOOGLE_SITE_VERIFICATION?.trim()),
  };

  return (
    <div>
      <SectionHeading
        eyebrow="Settings"
        title="Run the business without a rebuild"
        description="Site content, plans, prices, feature flags and notifications are all editable here."
      />

      {!health.ok ? (
        <div className="mt-5">
          <Alert tone="warning" title="Runtime not connected">
            {health.message} Capability features stay disabled until ATAI_API_KEY authenticates.
          </Alert>
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <AdminSettingsForm
            siteName={settings.siteName}
            tagline={settings.tagline}
            supportEmail={settings.supportEmail}
            referralRewardText={settings.referralRewardText}
            referralMilestone={settings.referralMilestone}
            notifyOnSignup={settings.notifyOnSignup}
            notifyOnLaunch={settings.notifyOnLaunch}
            featureFlags={settings.featureFlags}
            plans={settings.plans}
          />
        </Card>

        <aside className="space-y-6">
          <Card className="p-5">
            <p className="eyebrow">System configuration</p>
            <div className="mt-2">
              <Flag
                ok={env.atai}
                label="ATAI_API_KEY"
                detail="Payments, email, analytics and AI run through the Atai runtime."
              />
              <Flag
                ok={env.totalum}
                label="TOTALUM_API_KEY"
                detail={`Records are stored via the Totalum SDK (current store: ${storeDriver()}).`}
              />
              <Flag
                ok={env.admin}
                label="ADMIN_EMAIL / ADMIN_PASSWORD"
                detail="Seeds the first administrator automatically at startup."
              />
              <Flag ok={env.pro} label="ATAI_PRODUCT_ID_PRO" detail="Catalog product id for the Pro plan." />
              <Flag
                ok={env.business}
                label="ATAI_PRODUCT_ID_BUSINESS"
                detail="Catalog product id for the Business plan."
              />
              <Flag
                ok={env.verification}
                label="GOOGLE_SITE_VERIFICATION"
                detail="Renders the Search Console meta tag in the root layout."
              />
            </div>
          </Card>

          <Card className="p-5">
            <p className="eyebrow">Site facts</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-mute">Public URL</dt>
                <dd className="truncate font-mono text-[11px] text-ink">{siteUrl()}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-mute">Runtime</dt>
                <dd className="text-ink">
                  {health.ok ? `Connected${health.environment ? ` · ${health.environment}` : ''}` : 'Offline'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-mute">Legal updated</dt>
                <dd className="text-ink">{new Date(settings.legal.updatedAt).toLocaleDateString('en-US')}</dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}
