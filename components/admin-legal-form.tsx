'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLegalForm({ terms, privacy }: { terms: string; privacy: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/legal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          terms: String(form.get('terms') ?? ''),
          privacy: String(form.get('privacy') ?? ''),
        }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? 'Could not save the legal pages.');
      else {
        setSaved(true);
        router.refresh();
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      {saved ? (
        <div className="rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
          Legal pages updated. The updated date is stamped automatically.
        </div>
      ) : null}
      <div>
        <label className="label" htmlFor="terms">
          Terms of Service
        </label>
        <textarea
          id="terms"
          name="terms"
          className="field min-h-[280px] font-mono text-xs leading-6"
          defaultValue={terms}
          required
          maxLength={20000}
        />
      </div>
      <div>
        <label className="label" htmlFor="privacy">
          Privacy Policy
        </label>
        <textarea
          id="privacy"
          name="privacy"
          className="field min-h-[280px] font-mono text-xs leading-6"
          defaultValue={privacy}
          required
          maxLength={20000}
        />
      </div>
      <button type="submit" className="btn-accent" disabled={pending}>
        {pending ? 'Saving…' : 'Save legal pages'}
      </button>
    </form>
  );
}
