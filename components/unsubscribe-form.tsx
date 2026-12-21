'use client';

import { useState } from 'react';

export default function UnsubscribeForm({ slug, email }: { slug: string; email: string }) {
  const [state, setState] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setState('pending');
    try {
      const response = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, email }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? 'Could not unsubscribe.');
        setState('error');
        return;
      }
      setState('done');
    } catch {
      setMessage('Network error. Try again.');
      setState('error');
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-lg border border-moss/30 bg-moss-soft px-4 py-3 text-sm text-moss">
        {email} has been removed from this waitlist.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {message ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {message}
        </div>
      ) : null}
      <p className="text-sm text-ink-soft">
        Remove <span className="font-semibold text-ink">{email}</span> from this waitlist?
      </p>
      <button type="button" className="btn-danger" onClick={submit} disabled={state === 'pending'}>
        {state === 'pending' ? 'Removing…' : 'Unsubscribe'}
      </button>
    </div>
  );
}
