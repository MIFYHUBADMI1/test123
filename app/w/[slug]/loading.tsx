export default function WaitlistLoading() {
  return (
    <div className="shell animate-pulse py-16" aria-busy="true" aria-label="Loading waitlist">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="h-5 w-28 rounded bg-paper-sunk" />
          <div className="mt-5 h-12 w-3/4 rounded bg-paper-sunk" />
          <div className="mt-4 h-4 w-full rounded bg-paper-sunk" />
          <div className="mt-2 h-4 w-2/3 rounded bg-paper-sunk" />
        </div>
        <div className="h-64 rounded-xl border border-paper-line bg-white" />
      </div>
    </div>
  );
}
