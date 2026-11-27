import { cx } from "@/shared/lib/utils";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  hint?: React.ReactNode;
  /** "accent" highlights a number that needs attention (e.g. pending payments). */
  tone?: "default" | "accent";
  className?: string;
  onClick?: () => void;
}

export default function StatCard({ label, value, icon: Icon, hint, tone = "default", className, onClick }: StatCardProps) {
  const accent = tone === "accent";
  return (
    <div
      className={cx(
        "rounded-2xl border p-5",
        accent ? "border-brand-200 bg-brand-50" : "border-border bg-surface-card",
        onClick && "cursor-pointer hover:border-primary",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (event) => event.key === "Enter" && onClick() : undefined}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cx("text-[13px] font-medium", accent ? "text-brand-800" : "text-foreground-muted")}>
          {label}
        </p>
        {Icon && (
          <div
            className={cx(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-primary",
              accent ? "bg-surface-card" : "bg-brand-50",
            )}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>
        )}
      </div>
      <p
        className={cx(
          "mt-1 font-display text-2xl font-semibold tabular sm:text-[28px]",
          accent ? "text-brand-900" : "text-foreground-heading",
        )}
      >
        {value}
      </p>
      {hint && (
        <div className={cx("mt-1.5 text-[13px]", accent ? "text-brand-800" : "text-foreground-body")}>{hint}</div>
      )}
    </div>
  );
}
