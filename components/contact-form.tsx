'use client';

import { useState, type FormEvent } from 'react';

export default function ContactForm() {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          subject: String(form.get('subject') ?? ''),
          message: String(form.get('message') ?? ''),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not send your message.');
        setPending(false);
        return;
      }
      setSent(true);
      setPending(false);
    } catch {
      setError('Network error. Try again.');
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-moss/30 bg-moss-soft p-6">
        <h2 className="text-lg font-semibold text-moss">Message received</h2>
        <p className="mt-2 text-sm leading-6 text-moss">
          Thanks — your note is in the owner console and someone will reply to the address you gave.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contact-name">
            Name
          </label>
          <input id="contact-name" name="name" className="field" required maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="contact-email">
            Email
          </label>
          <input id="contact-email" name="email" type="email" className="field" required maxLength={254} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="contact-subject">
          Subject
        </label>
        <input id="contact-subject" name="subject" className="field" required maxLength={120} />
      </div>
      <div>
        <label className="label" htmlFor="contact-message">
          Message
        </label>
        <textarea id="contact-message" name="message" className="field min-h-[140px]" required maxLength={4000} />
      </div>
      <button type="submit" className="btn-accent" disabled={pending}>
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
