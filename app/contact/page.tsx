import type { Metadata } from 'next';
import { getSettings } from '@/lib/repo';
import ContactForm from '@/components/contact-form';
import { Card } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Questions about waitlists, plans or early access? Send a note and the owner will reply.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="shell grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="max-w-md">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-2 font-display text-4xl text-ink">Tell us what you are launching.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-mute">
          Questions about plans, referrals or early access go straight to the owner console, so you get
          a real reply rather than a ticket number.
        </p>
        <dl className="mt-8 space-y-4 text-sm">
          <div>
            <dt className="eyebrow">Email</dt>
            <dd className="mt-1">
              <a href={`mailto:${settings.supportEmail}`} className="font-semibold text-ink hover:underline">
                {settings.supportEmail}
              </a>
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Response time</dt>
            <dd className="mt-1 text-ink-soft">Within one business day.</dd>
          </div>
          <div>
            <dt className="eyebrow">Refunds</dt>
            <dd className="mt-1 text-ink-soft">
              Request within 14 days of a charge and include the email used at checkout.
            </dd>
          </div>
        </dl>
      </div>
      <Card className="p-6">
        <ContactForm />
      </Card>
    </div>
  );
}
