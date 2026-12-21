import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 font-display text-4xl text-ink">This page is not on the list.</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-ink-mute">
        The waitlist or page you were looking for does not exist, or it has been closed by its owner.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/explore" className="btn-ghost">
          Explore waitlists
        </Link>
      </div>
    </div>
  );
}
