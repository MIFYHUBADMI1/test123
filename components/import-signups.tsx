'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';

const MAX_ROWS = 5000;

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ''));
}

function toRows(csv: string[][]): Array<{ email: string; name: string }> {
  if (csv.length === 0) return [];
  const header = csv[0].map((cell) => cell.trim().toLowerCase());
  const hasHeader = header.includes('email');
  const emailIndex = hasHeader ? header.indexOf('email') : 0;
  const nameIndex = hasHeader ? header.findIndex((cell) => cell === 'name') : 1;
  const body = hasHeader ? csv.slice(1) : csv;

  return body
    .map((cells) => ({
      email: (cells[emailIndex] ?? '').trim(),
      name: nameIndex >= 0 ? (cells[nameIndex] ?? '').trim() : '',
    }))
    .filter((row) => row.email !== '');
}

export default function ImportSignups({ waitlistId }: { waitlistId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  async function onChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ tone: 'error', text: 'CSV must be smaller than 2 MB.' });
      return;
    }

    const rows = toRows(parseCsv(await file.text()));
    if (rows.length === 0) {
      setMessage({ tone: 'error', text: 'No email addresses found in that file.' });
      return;
    }
    if (rows.length > MAX_ROWS) {
      setMessage({ tone: 'error', text: `Import up to ${MAX_ROWS.toLocaleString('en-US')} rows at a time.` });
      return;
    }

    setPending(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/waitlists/${waitlistId}/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage({ tone: 'error', text: data.error ?? 'Could not import that file.' });
        setPending(false);
        return;
      }
      const skipped = Number(data.duplicates ?? 0) + Number(data.invalid ?? 0) + Number(data.overflow ?? 0);
      setMessage({
        tone: 'ok',
        text: `Imported ${Number(data.imported ?? 0).toLocaleString('en-US')} signups${
          skipped > 0 ? `, skipped ${skipped.toLocaleString('en-US')}` : ''
        }.`,
      });
      setPending(false);
      router.refresh();
    } catch {
      setMessage({ tone: 'error', text: 'Network error. Try again.' });
      setPending(false);
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={onChange} />
      <button type="button" className="btn-ghost" onClick={() => inputRef.current?.click()} disabled={pending}>
        {pending ? 'Importing…' : 'Import CSV'}
      </button>
      {message ? (
        <div
          role="status"
          className={`fixed bottom-24 right-5 z-50 max-w-xs rounded-lg border px-4 py-3 text-sm leading-5 shadow-lg ${
            message.tone === 'ok'
              ? 'border-moss/30 bg-moss-soft text-moss'
              : 'border-rust/30 bg-rust-soft text-rust'
          }`}
        >
          <div className="flex items-start gap-2">
            <span className="flex-1">{message.text}</span>
            <button type="button" className="text-xs underline" onClick={() => setMessage(null)}>
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
