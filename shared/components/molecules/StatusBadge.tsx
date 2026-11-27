import { STATUS_COLORS } from "@/shared/lib/styles";
import { cx } from "@/shared/lib/utils";

export default function StatusBadge({ status, label }: { status: string; label?: string }) {
  const key = status.toLowerCase();
  const colorCls = STATUS_COLORS[key] || "bg-surface text-foreground-muted";
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold capitalize",
        colorCls,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label ?? status}
    </span>
  );
}
