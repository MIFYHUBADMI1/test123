'use client';

import { useState } from 'react';

export default function ShareBox({
  url,
  share,
}: {
  url: string;
  share: { x: string; linkedin: string; email: string };
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input readOnly value={url} className="field font-mono text-xs" aria-label="Public waitlist URL" />
        <button
          type="button"
          className="btn-primary shrink-0"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a className="btn-ghost px-3 py-1.5 text-xs" href={share.x} target="_blank" rel="noreferrer">
          Share on X
        </a>
        <a className="btn-ghost px-3 py-1.5 text-xs" href={share.linkedin} target="_blank" rel="noreferrer">
          Share on LinkedIn
        </a>
        <a className="btn-ghost px-3 py-1.5 text-xs" href={share.email}>
          Share by email
        </a>
      </div>
    </div>
  );
}
