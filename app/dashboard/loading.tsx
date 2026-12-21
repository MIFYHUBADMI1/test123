export default function DashboardLoading() {
  return (
    <div className="shell animate-pulse space-y-6 py-12" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-4 w-20 rounded bg-paper-sunk" />
      <div className="h-10 w-64 rounded bg-paper-sunk" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 rounded-xl border border-paper-line bg-white" />
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          <div className="h-28 rounded-xl border border-paper-line bg-white" />
          <div className="h-28 rounded-xl border border-paper-line bg-white" />
        </div>
        <div className="h-64 rounded-xl border border-paper-line bg-white" />
      </div>
    </div>
  );
}
