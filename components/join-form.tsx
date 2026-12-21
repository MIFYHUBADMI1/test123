'use client';

import { useState, type FormEvent } from 'react';

interface JoinResponse {
  position?: number;
  shareUrl?: string;
  alreadySignedUp?: boolean;
  emailSent?: boolean;
  emailError?: string;
  error?: string;
}

export default function JoinForm({
  slug,
  referralCode,
  accent = '#D4502E',
  buttonLabel = 'Join the waitlist',
}: {
  slug: string;
  referralCode?: string;
  accent?: string;
  buttonLabel?: string;
}) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<JoinResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/signups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          email: String(form.get('email') ?? ''),
          name: String(form.get('name') ?? ''),
          ref: referralCode ?? null,
        }),
      });
      const data: JoinResponse = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not join the waitlist.');
        setPending(false);
        return;
      }
      setResult(data);
      setPending(false);
    } catch {
      setError('Network error. Try again.');
      setPending(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-xl border border-paper-line bg-white p-5">
        <p className="text-sm font-semibold text-ink">
          {result.alreadySignedUp ? "You're already on this list." : "You're in."}
        </p>
        <p className="mt-1 text-sm text-ink-mute">
          You are number{' '}
          <span className="font-semibold text-ink">{result.position ?? 1}</span> in line.
        </p>
        {result.shareUrl ? (
          <div className="mt-4">
            <p className="label">Your invite link</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input readOnly value={result.shareUrl} className="field font-mono text-xs" />
              <button
                type="button"
                className="btn-primary shrink-0"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(result.shareUrl!);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-mute">
              Every friend who joins with this link moves you up the list.
            </p>
          </div>
        ) : null}
        {result.emailSent === false && result.emailError ? (
          <p className="mt-3 text-xs text-ember-dark">
            Confirmation email could not be sent: {result.emailError}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="join-name">
            Name <span className="normal-case tracking-normal text-ink-mute">(optional)</span>
          </label>
          <input id="join-name" name="name" className="field" autoComplete="name" maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="join-email">
            Email
          </label>
          <input
            id="join-email"
            name="email"
            type="email"
            className="field"
            autoComplete="email"
            required
            maxLength={254}
          />
        </div>
      </div>
      <button
        type="submit"
        className="btn w-full text-white"
        style={{ backgroundColor: accent }}
        disabled={pending}
      >
        {pending ? 'Adding you…' : buttonLabel}
      </button>
      <p className="text-center text-[11px] leading-4 text-ink-mute">
        By joining you agree to receive launch updates. Unsubscribe any time.
      </p>
    </form>
  );
}
