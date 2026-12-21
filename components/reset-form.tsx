'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    const confirm = String(form.get('confirm') ?? '');
    if (password !== confirm) {
      setError('The two passwords do not match.');
      setPending(false);
      return;
    }
    try {
      const response = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not reset the password.');
        setPending(false);
        return;
      }
      setDone(true);
      setTimeout(() => router.push('/login?reset=1'), 1200);
    } catch {
      setError('Network error. Try again.');
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="animate-pop text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-moss-soft text-moss">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink">Password updated</h2>
        <p className="mt-2 text-sm text-ink-mute">Taking you to sign in…</p>
        <Link href="/login" className="btn-ghost mt-5 w-full">
          Sign in now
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
        <label className="label" htmlFor="reset-password">
          New password
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
          maxLength={200}
        />
        <p className="mt-1 text-[11px] text-ink-mute">At least 8 characters.</p>
      </div>
      <div>
        <label className="label" htmlFor="reset-confirm">
          Confirm password
        </label>
        <input
          id="reset-confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          className="field"
          required
          minLength={8}
          maxLength={200}
        />
      </div>
      <button type="submit" className="btn-accent w-full" disabled={pending}>
        {pending ? 'Saving…' : 'Set new password'}
      </button>
      <p className="text-center text-xs text-ink-mute">
        Link expired?{' '}
        <Link href="/forgot-password" className="font-semibold text-ink hover:underline">
          Request another
        </Link>
      </p>
    </form>
  );
}
