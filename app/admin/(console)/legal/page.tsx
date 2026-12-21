import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/repo';
import { formatDateTime } from '@/lib/format';
import { Card, SectionHeading } from '@/components/ui';
import AdminLegalForm from '@/components/admin-legal-form';

export const metadata: Metadata = { title: 'Legal pages', robots: { index: false, follow: false } };

export default async function AdminLegalPage() {
  const settings = await getSettings();
  return (
    <div>
      <SectionHeading
        eyebrow="Content"
        title="Terms and Privacy"
        description={`Last updated ${formatDateTime(settings.legal.updatedAt)}. Saving stamps a new date.`}
        action={
          <div className="flex gap-2">
            <Link href="/terms" className="btn-ghost text-xs">
              View terms
            </Link>
            <Link href="/privacy" className="btn-ghost text-xs">
              View privacy
            </Link>
          </div>
        }
      />
      <Card className="mt-6 p-6">
        <AdminLegalForm terms={settings.legal.terms} privacy={settings.legal.privacy} />
      </Card>
      <p className="mt-4 text-xs text-ink-mute">
        Separate blocks with a blank line. A single short line becomes a heading; lines that start with a
        dash become a list.
      </p>
    </div>
  );
}
