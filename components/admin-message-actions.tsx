'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminMessageActions({ messageId, status }: { messageId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(next: string) {
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${messageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm('Delete this message?')) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/messages/${messageId}`, { method: 'DELETE' });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {status !== 'read' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('read')}>
          Mark read
        </button>
      ) : null}
      {status !== 'closed' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('closed')}>
          Close
        </button>
      ) : null}
      {status !== 'new' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('new')}>
          Reopen
        </button>
      ) : null}
      <button type="button" className="btn-quiet text-xs text-ember-dark" disabled={busy} onClick={remove}>
        Delete
      </button>
    </div>
  );
}
