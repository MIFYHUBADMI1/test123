'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminUserActions({
  userId,
  role,
  status,
}: {
  userId: string;
  role: string;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(action: string, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(action);
    setError(null);
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? 'Action failed.');
      else router.refresh();
    } catch {
      setError('Network error.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {status === 'active' ? (
        <button
          type="button"
          className="btn-quiet text-xs"
          disabled={busy !== null}
          onClick={() => run('suspend', 'Suspend this account and end its sessions?')}
        >
          Suspend
        </button>
      ) : (
        <button type="button" className="btn-quiet text-xs" disabled={busy !== null} onClick={() => run('activate')}>
          Activate
        </button>
      )}
      {role === 'admin' ? (
        <button
          type="button"
          className="btn-quiet text-xs"
          disabled={busy !== null}
          onClick={() => run('demote', 'Remove administrator access from this account?')}
        >
          Remove admin
        </button>
      ) : (
        <button type="button" className="btn-quiet text-xs" disabled={busy !== null} onClick={() => run('promote')}>
          Make admin
        </button>
      )}
      {error ? <span className="text-[11px] text-ember-dark">{error}</span> : null}
    </div>
  );
}
