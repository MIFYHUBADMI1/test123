import { formatNumber } from '@/lib/format';

export interface ChartDay {
  label: string;
  count: number;
}

export default function MiniChart({ days, label = 'Signups' }: { days: ChartDay[]; label?: string }) {
  const peak = Math.max(1, ...days.map((day) => day.count));
  const total = days.reduce((sum, day) => sum + day.count, 0);

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">{label} · 7 days</p>
          <p className="mt-1 font-display text-2xl font-semibold text-ink">{formatNumber(total)}</p>
        </div>
        <p className="text-[11px] text-ink-mute">peak {formatNumber(total === 0 ? 0 : peak)}/day</p>
      </div>
      {total === 0 ? (
        <div className="mt-4 flex h-24 items-center justify-center rounded-lg border border-dashed border-ink/10">
          <p className="text-[11px] text-ink-mute">No {label.toLowerCase()} in the last 7 days.</p>
        </div>
      ) : (
      <div className="mt-4 flex h-24 items-end gap-1.5" role="img" aria-label={`${label} per day`}>
        {days.map((day, index) => (
          <div key={`${day.label}-${index}`} className="group flex h-full flex-1 flex-col justify-end gap-1.5">
            <div className="relative flex-1">
              <div
                className="animate-growBar absolute inset-x-0 bottom-0 rounded-t-md bg-gradient-to-t from-ember/70 to-gold/80 transition group-hover:from-ember group-hover:to-gold"
                style={{
                  height: `${Math.max(6, (day.count / peak) * 100)}%`,
                  animationDelay: `${index * 60}ms`,
                  transformOrigin: 'bottom',
                }}
                title={`${day.count} ${label.toLowerCase()}`}
              />
            </div>
            <span className="text-center text-[9px] uppercase tracking-[0.08em] text-ink-mute">{day.label}</span>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
