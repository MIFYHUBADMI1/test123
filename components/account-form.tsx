'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountForm({
  name,
  emailUpdates,
  productNews,
  avatar,
}: {
  name: string;
  emailUpdates: boolean;
  productNews: boolean;
  avatar?: string | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avatarData, setAvatarData] = useState<string | null>(avatar ?? null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  async function onFile(file: File | undefined) {
    setAvatarError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Choose an image file.');
      return;
    }
    if (file.size > 300 * 1024) {
      setAvatarError('Images must be smaller than 300 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatarData(String(reader.result ?? ''));
    reader.onerror = () => setAvatarError('Could not read that file.');
    reader.readAsDataURL(file);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/account', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(form.get('name') ?? ''),
          emailUpdates: form.get('emailUpdates') === 'on',
          productNews: form.get('productNews') === 'on',
          avatar: avatarData,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not save your account.');
      } else {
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
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? (
        <div className="rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-sm text-ember-dark">
          {error}
        </div>
      ) : null}
      {saved ? (
        <div className="rounded-lg border border-moss/30 bg-moss-soft px-3 py-2 text-sm text-moss">
          Account updated.
        </div>
      ) : null}
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-paper-line bg-paper-sunk text-sm font-semibold text-ink-soft">
          {avatarData ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarData} alt="Profile picture" className="h-full w-full object-cover" />
          ) : (
            'No photo'
          )}
        </span>
        <div>
          <label className="label" htmlFor="account-avatar">
            Profile photo
          </label>
          <input
            id="account-avatar"
            type="file"
            accept="image/*"
            className="block text-xs text-ink-mute file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-paper"
            onChange={(event) => onFile(event.target.files?.[0])}
          />
          <p className="mt-1 text-[11px] text-ink-mute">PNG or JPG, up to 300 KB. Stored with your profile.</p>
          {avatarError ? <p className="mt-1 text-[11px] text-ember-dark">{avatarError}</p> : null}
          {avatarData ? (
            <button
              type="button"
              className="btn-quiet mt-1 px-0 text-[11px]"
              onClick={() => setAvatarData(null)}
            >
              Remove photo
            </button>
          ) : null}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="account-name">
          Name
        </label>
        <input id="account-name" name="name" className="field" defaultValue={name} required maxLength={80} />
      </div>
      <fieldset className="space-y-2">
        <legend className="label">Email preferences</legend>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="emailUpdates" defaultChecked={emailUpdates} className="h-4 w-4" />
          Waitlist and launch notifications
        </label>
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="productNews" defaultChecked={productNews} className="h-4 w-4" />
          Product news from waitelisted
        </label>
      </fieldset>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}
