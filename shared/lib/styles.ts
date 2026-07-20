export const inputCls =
  "w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm " +
  "text-foreground-heading placeholder:text-foreground-muted " +
  "focus:outline-none focus:ring-2 focus:ring-primary/30 transition";

export const cardCls = "rounded-2xl border border-border bg-surface-card p-5";

export const primaryBtnCls =
  "rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground " +
  "hover:bg-primary-hover transition disabled:opacity-50";

export const secondaryBtnCls =
  "rounded-xl border border-border bg-surface-card px-5 py-2.5 text-sm font-semibold " +
  "text-foreground-body hover:bg-surface transition disabled:opacity-50";

export const dangerBtnCls =
  "rounded-xl bg-status-danger px-5 py-2.5 text-sm font-semibold text-white " +
  "hover:opacity-90 transition disabled:opacity-50";

export const saveBtnBarCls =
  "fixed bottom-0 left-0 right-0 z-50 border-t border-border lg:left-64 " +
  "bg-surface-card/95 px-4 py-4 backdrop-blur-sm";

export const STATUS_COLORS: Record<string, string> = {
  active: "bg-status-success-surface text-status-success",
  maintenance: "bg-status-warning-surface text-status-warning",
  inactive: "bg-status-danger-surface text-status-danger",
  pending: "bg-status-warning-surface text-status-warning",
  paid: "bg-status-success-surface text-status-success",
  overdue: "bg-status-danger-surface text-status-danger",
};
