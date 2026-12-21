'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { WaitlistRow } from '@/lib/types';

interface Props {
  mode: 'create' | 'edit';
  waitlist?: WaitlistRow;
  aiEnabled: boolean;
}

function toLocalInput(value: string | null | undefined): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function WaitlistForm({ mode, waitlist, aiEnabled }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [aiPending, setAiPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiFilled, setAiFilled] = useState(false);
  const [description, setDescription] = useState(waitlist?.description ?? '');
  const [title, setTitle] = useState(waitlist?.title ?? '');
  const [productName, setProductName] = useState(waitlist?.productName ?? '');

  async function draftWithAi() {
    setAiPending(true);
    setAiError(null);
    setAiFilled(false);
    try {
      const response = await fetch('/api/ai/describe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, productName }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAiError(data.error ?? 'The copy assistant is unavailable.');
      } else if (data.description) {
        setDescription(data.description);
        setAiFilled(true);
      }
    } catch {
      setAiError('The copy assistant is unavailable.');
    } finally {
      setAiPending(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get('title') ?? ''),
      productName: String(form.get('productName') ?? ''),
      description: String(form.get('description') ?? ''),
      productUrl: String(form.get('productUrl') ?? ''),
      launchAt: String(form.get('launchAt') ?? ''),
      widgetColor: String(form.get('widgetColor') ?? ''),
      widgetText: String(form.get('widgetText') ?? ''),
      isActive: form.get('isActive') === 'on',
    };
    try {
      const response = await fetch(
        mode === 'create' ? '/api/waitlists' : `/api/waitlists/${waitlist!.id}`,
        {
          method: mode === 'create' ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Could not save the waitlist.');
        setPending(false);
        return;
      }
      router.push(`/waitlists/${data.waitlist?.id ?? waitlist!.id}`);
      router.refresh();
    } catch {
      setError('Network error. Try again.');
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="title">
            Waitlist title
          </label>
          <input
            id="title"
            name="title"
            className="field"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Atlas — notes that link themselves"
          />
        </div>
        <div>
          <label className="label" htmlFor="productName">
            Product name
          </label>
          <input
            id="productName"
            name="productName"
            className="field"
            required
            maxLength={120}
            value={productName}
            onChange={(event) => setProductName(event.target.value)}
            placeholder="Atlas"
          />
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-3">
          <label className="label mb-1.5" htmlFor="description">
            Description
          </label>
          <button
            type="button"
            className="btn-quiet -mt-1 text-xs"
            onClick={draftWithAi}
            disabled={!aiEnabled || aiPending || !title}
            title={aiEnabled ? 'Draft the description with atai.ai' : 'AI copy is disabled in settings'}
          >
            {aiPending ? 'Drafting…' : 'Draft with AI'}
          </button>
        </div>
        <textarea
          id="description"
          name="description"
          className="field min-h-[120px]"
          required
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="One clear sentence on what you are launching and who it is for."
        />
        <div aria-live="polite">
          {aiError ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ember/30 bg-ember-soft px-3 py-2 text-xs text-ember-dark">
              <span className="max-w-[32rem]">{aiError}</span>
              <button type="button" className="btn-quiet text-[11px] text-ember-dark" onClick={draftWithAi}>
                Retry
              </button>
            </div>
          ) : null}
          {aiFilled ? (
            <p className="mt-1.5 animate-pop text-xs text-moss">Draft added. Edit it however you like.</p>
          ) : null}
        </div>
        {!aiEnabled ? (
          <p className="mt-1.5 text-xs text-ink-mute">AI copy is switched off in admin settings.</p>
        ) : null}
      </div>

      <div>
        <label className="label" htmlFor="productUrl">
          Product URL <span className="normal-case tracking-normal text-ink-mute">(optional)</span>
        </label>
        <input
          id="productUrl"
          name="productUrl"
          type="url"
          className="field"
          maxLength={500}
          defaultValue={waitlist?.productUrl ?? ''}
          placeholder="https://yourproduct.com"
        />
      </div>

      <div>
        <label className="label" htmlFor="launchAt">
          Launch date <span className="normal-case tracking-normal text-ink-mute">(optional)</span>
        </label>
        <input
          id="launchAt"
          name="launchAt"
          type="datetime-local"
          className="field"
          defaultValue={toLocalInput(waitlist?.launchAt)}
        />
        <p className="mt-1.5 text-xs text-ink-mute">Adds a live countdown to the public page.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="widgetColor">
            Accent colour
          </label>
          <input
            id="widgetColor"
            name="widgetColor"
            type="color"
            className="h-11 w-full rounded-lg border border-paper-line bg-white px-1"
            defaultValue={waitlist?.widgetColor ?? '#D4502E'}
          />
        </div>
        <div>
          <label className="label" htmlFor="widgetText">
            Button label <span className="normal-case tracking-normal text-ink-mute">(optional)</span>
          </label>
          <input
            id="widgetText"
            name="widgetText"
            className="field"
            maxLength={40}
            defaultValue={waitlist?.widgetText ?? ''}
            placeholder="Join the waitlist"
          />
        </div>
      </div>

      {mode === 'edit' ? (
        <label className="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="isActive" defaultChecked={waitlist?.isActive ?? true} className="h-4 w-4" />
          Accepting new signups
        </label>
      ) : null}

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-accent" disabled={pending}>
          {pending ? 'Saving…' : mode === 'create' ? 'Create waitlist' : 'Save changes'}
        </button>
        {mode === 'create' ? (
          <p className="text-xs text-ink-mute">You can edit everything after you publish.</p>
        ) : null}
      </div>
    </form>
  );
}
