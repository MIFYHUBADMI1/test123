'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export function RefundRequestForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setDone(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/refunds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: String(form.get('paymentId') ?? ''),
          customerEmail: String(form.get('customerEmail') ?? ''),
          amount: Number(form.get('amount') ?? 0),
          currency: String(form.get('currency') ?? 'USD'),
          reason: String(form.get('reason') ?? ''),
          note: String(form.get('note') ?? ''),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not record the refund.');
      } else {
        setDone(true);
        (event.target as HTMLFormElement).reset();
        router.refresh();
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      {done ? (
        <div className="rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
          Refund request recorded. Process it with the payment provider, then mark it refunded here.
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="refund-payment">
            Payment id
          </label>
          <input id="refund-payment" name="paymentId" className="field" required maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="refund-email">
            Customer email
          </label>
          <input id="refund-email" name="customerEmail" type="email" className="field" maxLength={254} />
        </div>
        <div>
          <label className="label" htmlFor="refund-amount">
            Amount (minor units)
          </label>
          <input
            id="refund-amount"
            name="amount"
            type="number"
            min={0}
            step={1}
            className="field"
            required
            defaultValue={0}
          />
        </div>
        <div>
          <label className="label" htmlFor="refund-currency">
            Currency
          </label>
          <input id="refund-currency" name="currency" className="field" defaultValue="USD" maxLength={8} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="refund-reason">
          Reason
        </label>
        <input id="refund-reason" name="reason" className="field" required maxLength={400} />
      </div>
      <div>
        <label className="label" htmlFor="refund-note">
          Internal note
        </label>
        <input id="refund-note" name="note" className="field" maxLength={400} />
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? 'Recording…' : 'Record refund request'}
      </button>
    </form>
  );
}

export function RefundStatusActions({ refundId, status }: { refundId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(next: string) {
    setBusy(true);
    try {
      await fetch(`/api/admin/refunds/${refundId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {status !== 'approved' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('approved')}>
          Approve
        </button>
      ) : null}
      {status !== 'refunded' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('refunded')}>
          Mark refunded
        </button>
      ) : null}
      {status !== 'declined' ? (
        <button type="button" className="btn-quiet text-xs" disabled={busy} onClick={() => update('declined')}>
          Decline
        </button>
      ) : null}
    </div>
  );
}
