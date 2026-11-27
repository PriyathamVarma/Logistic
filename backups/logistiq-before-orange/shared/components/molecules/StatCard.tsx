import { cardCls } from "@/shared/lib/styles";
import { cx } from "@/shared/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  hint?: string;
  className?: string;
  onClick?: () => void;
}

export default function StatCard({ label, value, icon: Icon, hint, className, onClick }: StatCardProps) {
  return (
    <div
      className={cx(cardCls, "flex items-start justify-between", onClick && "cursor-pointer hover:border-primary", className)}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
    >
      <div>
        <p className="text-sm font-medium text-foreground-muted">{label}</p>
        <p className="mt-1.5 text-2xl font-semibold text-foreground-heading">{value}</p>
        {hint && <p className="mt-1 text-xs text-foreground-muted">{hint}</p>}
      </div>
      {Icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary">
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}
