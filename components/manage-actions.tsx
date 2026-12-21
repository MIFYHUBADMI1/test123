'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function LaunchButton({ waitlistId, pending: pendingCount }: { waitlistId: string; pending: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function launch() {
    if (!window.confirm(`Grant early access to ${pendingCount} waiting ${pendingCount === 1 ? 'person' : 'people'}?`)) {
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/waitlists/${waitlistId}/launch`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not grant access.');
      } else {
        setMessage(
          data.emailError
            ? `Access granted to ${data.granted}. Email failed: ${data.emailError}`
            : `Access granted to ${data.granted}.`,
        );
        router.refresh();
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" className="btn-accent w-full" onClick={launch} disabled={busy || pendingCount === 0}>
        {busy ? 'Granting…' : pendingCount === 0 ? 'Everyone has access' : `Grant early access (${pendingCount})`}
      </button>
      {message ? <p className="text-xs text-moss">{message}</p> : null}
      {error ? <p className="text-xs text-ember-dark">{error}</p> : null}
    </div>
  );
}

export function DeleteWaitlistButton({ waitlistId, title }: { waitlistId: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    if (!window.confirm(`Delete "${title}" and every signup on it? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/waitlists/${waitlistId}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not delete the waitlist.');
        setBusy(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Try again.');
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn-danger w-full" onClick={remove} disabled={busy}>
        {busy ? 'Deleting…' : 'Delete waitlist'}
      </button>
      {error ? <p className="mt-2 text-xs text-ember-dark">{error}</p> : null}
    </div>
  );
}

export function SignupRowActions({
  signupId,
  status,
  accessGranted,
}: {
  signupId: string;
  status: string;
  accessGranted: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(payload: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/signups/${signupId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? 'Update failed.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Remove this signup from the waitlist?')) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/signups/${signupId}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? 'Delete failed.');
      } else {
        router.refresh();
      }
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        className="btn-quiet text-xs"
        disabled={busy}
        onClick={() => update({ accessGranted: !accessGranted })}
      >
        {accessGranted ? 'Revoke access' : 'Grant access'}
      </button>
      <button
        type="button"
        className="btn-quiet text-xs"
        disabled={busy}
        onClick={() => update({ status: status === 'unsubscribed' ? 'active' : 'unsubscribed' })}
      >
        {status === 'unsubscribed' ? 'Reactivate' : 'Unsubscribe'}
      </button>
      <button type="button" className="btn-quiet text-xs text-ember-dark" disabled={busy} onClick={remove}>
        Remove
      </button>
      {error ? <span className="text-[11px] text-ember-dark">{error}</span> : null}
    </div>
  );
}
