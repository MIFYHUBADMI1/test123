export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading console data">
      <div className="h-4 w-24 rounded bg-paper-sunk" />
      <div className="h-9 w-72 rounded bg-paper-sunk" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-xl border border-paper-line bg-white p-5">
            <div className="h-3 w-16 rounded bg-paper-sunk" />
            <div className="mt-3 h-6 w-24 rounded bg-paper-sunk" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-xl border border-paper-line bg-white" />
    </div>
  );
}
