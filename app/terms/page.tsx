import type { Metadata } from 'next';
import { getSettings } from '@/lib/repo';
import { formatDate } from '@/lib/format';
import LegalText from '@/components/legal-text';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that govern your use of waitelisted.',
  alternates: { canonical: '/terms' },
};

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <article className="shell max-w-3xl py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Terms of Service</h1>
      <p className="mt-2 text-xs text-ink-mute">Last updated {formatDate(settings.legal.updatedAt)}</p>
      <div className="mt-8">
        <LegalText text={settings.legal.terms} />
      </div>
    </article>
  );
}
