'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Confetti from './confetti';

interface JoinResponse {
  position?: number;
  shareUrl?: string;
  alreadySignedUp?: boolean;
  referralCount?: number;
  milestone?: number;
  accessGranted?: boolean;
  emailSent?: boolean;
  emailError?: string;
  emailSkipped?: boolean;
  emailNote?: string;
  error?: string;
}

export default function JoinForm({
  slug,
  referralCode,
  accent = '#D4502E',
  buttonLabel = 'Join the waitlist',
  milestone = 0,
}: {
  slug: string;
  referralCode?: string;
  accent?: string;
  buttonLabel?: string;
  milestone?: number;
}) {
  const router = useRouter();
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
      router.refresh();
    } catch {
      setError('Network error. Try again.');
      setPending(false);
    }
  }

  if (result) {
    return (
      <div className="animate-pop rounded-xl border border-paper-line bg-white p-5">
        <Confetti fire={!result.alreadySignedUp} />
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-moss-soft text-moss">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m5 12.5 4.2 4.2L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <p className="text-sm font-semibold text-ink">
            {result.alreadySignedUp ? "You're already on this list." : "You're in."}
          </p>
        </div>
        <p className="mt-2 text-sm text-ink-mute">
          You are number{' '}
          <span className="font-display text-lg font-semibold text-ink">{result.position ?? 1}</span> in
          line.
        </p>
        {result.accessGranted ? (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-moss-soft px-2.5 py-1 text-[11px] font-semibold text-moss">
            Early access unlocked
          </p>
        ) : null}
        {milestone > 0 && typeof result.referralCount === 'number' ? (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-ink-mute">
              <span>Referral progress</span>
              <span className="font-semibold text-ink">
                {Math.min(result.referralCount, milestone)} of {milestone}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-sunk">
              <div
                className="h-full rounded-full bg-ember transition-all duration-700"
                style={{
                  width: `${Math.min(100, (result.referralCount / milestone) * 100)}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-[11px] leading-4 text-ink-mute">
              {result.accessGranted || result.referralCount >= milestone
                ? 'Early access unlocked. Keep sharing to move up the list.'
                : `Invite ${milestone - result.referralCount} more ${
                    milestone - result.referralCount === 1 ? 'friend' : 'friends'
                  } to unlock early access.`}
            </p>
          </div>
        ) : null}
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
        {result.emailSkipped && result.emailNote ? (
          <p className="mt-3 rounded-lg border border-paper-line bg-paper-sunk px-3 py-2 text-xs text-ink-mute">
            {result.emailNote}
          </p>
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
