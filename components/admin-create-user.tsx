'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminCreateUser() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setCreated(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          email: String(form.get('email') ?? ''),
          password: String(form.get('password') ?? ''),
          role: String(form.get('role') ?? 'user'),
          plan: String(form.get('plan') ?? 'free'),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not create the account.');
        return;
      }
      setCreated(data.user.email);
      (event.target as HTMLFormElement).reset();
      router.refresh();
    } catch {
      setError('Network error. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-5">
      <button type="button" className="btn-primary text-xs" onClick={() => setOpen((value) => !value)}>
        {open ? 'Close' : 'Create account'}
      </button>
      {open ? (
        <form onSubmit={onSubmit} className="mt-3 rounded-xl border border-paper-line bg-white p-4" noValidate>
          {error ? (
            <div className="mb-3 rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
              {error}
            </div>
          ) : null}
          {created ? (
            <div className="mb-3 rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
              Created {created}. Share the temporary password out of band.
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="new-user-name">
                Name
              </label>
              <input id="new-user-name" name="name" className="field" required maxLength={80} />
            </div>
            <div>
              <label className="label" htmlFor="new-user-email">
                Email
              </label>
              <input id="new-user-email" name="email" type="email" className="field" required maxLength={254} />
            </div>
            <div>
              <label className="label" htmlFor="new-user-password">
                Temporary password
              </label>
              <input
                id="new-user-password"
                name="password"
                type="password"
                className="field"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="new-user-role">
                  Role
                </label>
                <select id="new-user-role" name="role" className="field" defaultValue="user">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="new-user-plan">
                  Plan
                </label>
                <select id="new-user-plan" name="plan" className="field" defaultValue="free">
                  <option value="free">Free</option>
                  <option value="pro">Pro</option>
                  <option value="business">Business</option>
                </select>
              </div>
            </div>
          </div>
          <button type="submit" className="btn-accent mt-4" disabled={pending}>
            {pending ? 'Creating…' : 'Create account'}
          </button>
        </form>
      ) : null}
    </div>
  );
}
