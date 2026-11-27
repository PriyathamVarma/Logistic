import { STATUS_COLORS } from "@/shared/lib/styles";
import { cx } from "@/shared/lib/utils";

export default function StatusBadge({ status }: { status: string }) {
  const colorCls = STATUS_COLORS[status] || "bg-surface text-foreground-muted";
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        colorCls,
      )}
    >
      {status}
    </span>
  );
}
