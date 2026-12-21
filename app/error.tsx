'use client';

import Link from 'next/link';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-aurora-warm opacity-40" aria-hidden />
      <div className="shell relative flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="eyebrow">Something broke</p>
      <h1 className="mt-2 font-display text-3xl text-ink">That request could not be completed.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-mute">
        {error.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <button type="button" className="btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn-ghost">
          Back to home
        </Link>
      </div>
      </div>
    </div>
  );
}
