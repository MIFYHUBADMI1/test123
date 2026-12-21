export default function ManageLoading() {
  return (
    <div className="shell animate-pulse space-y-6 py-10" aria-busy="true" aria-label="Loading waitlist">
      <div className="h-4 w-40 rounded bg-paper-sunk" />
      <div className="h-10 w-80 rounded bg-paper-sunk" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-xl border border-paper-line bg-white" />
        ))}
      </div>
      <div className="h-80 rounded-xl border border-paper-line bg-white" />
    </div>
  );
}
