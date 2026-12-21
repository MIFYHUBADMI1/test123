'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminSetupForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not create the administrator.');
        setPending(false);
        return;
      }
      router.push(data.redirect ?? '/admin');
      router.refresh();
    } catch {
      setError('Network error. Try again.');
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="setup-name">
          Your name
        </label>
        <input id="setup-name" name="name" className="field" required maxLength={80} autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="setup-email">
          Admin email
        </label>
        <input
          id="setup-email"
          name="email"
          type="email"
          className="field"
          required
          maxLength={254}
          autoComplete="email"
        />
      </div>
      <div>
        <label className="label" htmlFor="setup-password">
          Password
        </label>
        <input
          id="setup-password"
          name="password"
          type="password"
          className="field"
          required
          minLength={8}
          autoComplete="new-password"
        />
        <p className="mt-1 text-xs text-ink-mute">At least 8 characters. Stored as a salted hash.</p>
      </div>
      <button type="submit" className="btn-accent w-full" disabled={pending}>
        {pending ? 'Creating…' : 'Create administrator'}
      </button>
    </form>
  );
}
