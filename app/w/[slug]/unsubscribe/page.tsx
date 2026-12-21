import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getWaitlistBySlug } from '@/lib/repo';
import { Card } from '@/components/ui';
import UnsubscribeForm from '@/components/unsubscribe-form';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ email?: string }>;
}) {
  const { slug } = await params;
  const { email } = await searchParams;
  const waitlist = await getWaitlistBySlug(slug);
  if (!waitlist) notFound();

  return (
    <div className="shell max-w-xl py-16">
      <p className="eyebrow">{waitlist.title}</p>
      <h1 className="mt-2 font-display text-3xl text-ink">Unsubscribe</h1>
      <Card className="mt-6 p-6">
        {email ? (
          <UnsubscribeForm slug={slug} email={email} />
        ) : (
          <p className="text-sm text-ink-soft">
            Open the unsubscribe link from one of our emails, or reply to it and we will remove you.
          </p>
        )}
      </Card>
      <p className="mt-6 text-sm text-ink-mute">
        <Link href={`/w/${slug}`} className="hover:text-ink hover:underline">
          ← Back to the waitlist
        </Link>
      </p>
    </div>
  );
}
