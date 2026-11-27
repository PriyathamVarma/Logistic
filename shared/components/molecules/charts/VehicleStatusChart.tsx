interface VehicleStatusChartProps {
  active: number;
  maintenance: number;
  inactive: number;
}

const SEGMENTS = [
  { key: "active", label: "Active", color: "bg-status-success" },
  { key: "maintenance", label: "Maintenance", color: "bg-status-warning-dot" },
  { key: "inactive", label: "Inactive", color: "bg-stone-400" },
] as const;

/** Fleet status as one stacked bar with a count legend. */
export default function VehicleStatusChart({ active, maintenance, inactive }: VehicleStatusChartProps) {
  const counts = { active, maintenance, inactive };
  const total = active + maintenance + inactive;

  return (
    <div className="flex flex-col gap-5">
      <div
        role="img"
        aria-label={`${active} active, ${maintenance} in maintenance, ${inactive} inactive`}
        className="flex h-4 gap-[3px] overflow-hidden rounded-full bg-surface"
      >
        {total > 0 &&
          SEGMENTS.map((s) =>
            counts[s.key] > 0 ? (
              <div key={s.key} className={s.color} style={{ flexGrow: counts[s.key] }} />
            ) : null,
          )}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {SEGMENTS.map((s) => (
          <div key={s.key}>
            <div className="flex items-center gap-2 text-[13px] text-foreground-body">
              <span className={`h-2.5 w-2.5 rounded-[3px] ${s.color}`} aria-hidden="true" />
              {s.label}
            </div>
            <div className="mt-1 font-display text-2xl font-semibold tabular text-foreground-heading">
              {counts[s.key]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
