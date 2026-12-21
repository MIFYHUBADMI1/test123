'use client';

import { useState } from 'react';
import { Speaker } from '@/components/icons';

export default function ListenButton({ slug }: { slug: string }) {
  const [audio, setAudio] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/voice/announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      const data = await response.json();
      if (!response.ok || !data.audio) throw new Error(data.error ?? 'Audio is unavailable right now.');
      setAudio(data.audio);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Audio is unavailable right now.');
    } finally {
      setBusy(false);
    }
  }

  if (audio) {
    return (
      <div className="rounded-xl border border-paper-line bg-paper/70 p-3">
        <p className="eyebrow">Hear the pitch</p>
        <audio controls autoPlay src={audio} className="mt-2 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button type="button" className="btn-ghost w-fit text-xs" onClick={load} disabled={busy}>
        <Speaker className="h-3.5 w-3.5" aria-hidden />
        {busy ? 'Generating audio…' : 'Listen to the pitch'}
      </button>
      {error ? <p className="text-[11px] text-ink-mute">{error}</p> : null}
    </div>
  );
}
