'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';

export default function ForgotForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(form.get('email') ?? '') }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not request a reset link.');
      } else {
        setMessage(data.message ?? 'Check your inbox for the reset link.');
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setPending(false);
    }
  }

  if (message) {
    return (
      <div className="animate-pop">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-moss-soft text-moss">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="m4 7 8 6 8-6M4 7v10h16V7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink">Check your inbox</h2>
        <p className="mt-2 text-sm leading-6 text-ink-mute">{message}</p>
        <p className="mt-2 text-xs text-ink-mute">
          The link expires in 30 minutes. Check spam if it has not arrived in a few minutes.
        </p>
        <Link href="/login" className="btn-ghost mt-6 w-full">
          Back to sign in
        </Link>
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
      <div>
        <label className="label" htmlFor="forgot-email">
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          className="field"
          required
          maxLength={254}
          placeholder="you@studio.com"
        />
      </div>
      <button type="submit" className="btn-accent w-full" disabled={pending}>
        {pending ? 'Sending…' : 'Send reset link'}
      </button>
      <p className="text-center text-xs text-ink-mute">
        Remembered it?{' '}
        <Link href="/login" className="font-semibold text-ink hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
