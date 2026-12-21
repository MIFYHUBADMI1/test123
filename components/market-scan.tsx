'use client';

import { useState } from 'react';
import { Globe } from '@/components/icons';

interface Mention {
  title: string;
  url: string;
  description: string;
}

export default function MarketScan({ waitlistId }: { waitlistId: string }) {
  const [results, setResults] = useState<Mention[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function scan() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/search/mentions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ waitlistId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'The scan failed.');
      setResults(data.results ?? []);
      setQuery(data.query ?? '');
      setDone(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The scan failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">Market scan</p>
        <button type="button" className="btn-quiet text-xs" onClick={scan} disabled={busy}>
          <Globe className="h-3.5 w-3.5" aria-hidden />
          {busy ? 'Scanning…' : 'Scan the web'}
        </button>
      </div>
      {error ? <p className="mt-2 text-xs text-ink-mute">{error}</p> : null}
      {!done && !error ? (
        <p className="mt-2 text-xs leading-5 text-ink-mute">
          See who is already talking about this launch before you announce it.
        </p>
      ) : null}
      {done && results.length === 0 ? (
        <p className="mt-2 text-xs text-ink-mute">No public mentions yet. That is a clean runway.</p>
      ) : null}
      {results.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {results.map((result) => (
            <li key={result.url} className="border-t border-paper-line pt-2 first:border-0 first:pt-0">
              <a
                href={result.url}
                target="_blank"
                rel="noreferrer noopener"
                className="text-sm font-medium text-ink underline decoration-paper-line underline-offset-2 hover:decoration-ember"
              >
                {result.title}
              </a>
              {result.description ? (
                <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-ink-mute">{result.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {query ? <p className="mt-3 text-[10px] uppercase tracking-[0.08em] text-ink-mute">Query: {query}</p> : null}
    </div>
  );
}
