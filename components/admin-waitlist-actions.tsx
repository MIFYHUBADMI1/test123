'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminWaitlistActions({
  waitlistId,
  isActive,
  title,
}: {
  waitlistId: string;
  isActive: boolean;
  title: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy('toggle');
    setError(null);
    try {
      const response = await fetch(`/api/admin/waitlists/${waitlistId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? 'Could not update.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${title}" and all of its signups?`)) return;
    setBusy('delete');
    setError(null);
    try {
      const response = await fetch(`/api/waitlists/${waitlistId}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? 'Could not delete.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" className="btn-quiet text-xs" disabled={busy !== null} onClick={toggle}>
        {isActive ? 'Pause' : 'Open'}
      </button>
      <button
        type="button"
        className="btn-quiet text-xs text-ember-dark"
        disabled={busy !== null}
        onClick={remove}
      >
        Delete
      </button>
      {error ? <span className="text-[11px] text-ember-dark">{error}</span> : null}
    </div>
  );
}
