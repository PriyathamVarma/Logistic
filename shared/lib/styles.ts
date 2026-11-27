export const inputCls =
  "w-full min-h-11 rounded-[10px] border border-border-strong bg-surface-card px-3.5 py-2.5 text-sm " +
  "text-foreground-heading placeholder:text-foreground-muted transition " +
  "focus:outline-none focus:border-brand-600 focus:ring-3 focus:ring-brand-100 " +
  "disabled:cursor-not-allowed disabled:bg-surface disabled:opacity-80";

export const labelCls = "mb-1.5 block text-[13px] font-medium text-foreground-body";

export const hintCls = "mt-1.5 text-xs text-foreground-muted";

export const cardCls = "rounded-2xl border border-border bg-surface-card p-5";

const btnBase =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-[18px] " +
  "text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

export const primaryBtnCls = `${btnBase} bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed`;

export const secondaryBtnCls = `${btnBase} border border-border-strong bg-surface-card text-foreground-heading hover:bg-surface`;

export const ghostBtnCls = `${btnBase} text-foreground-body hover:bg-surface`;

export const dangerBtnCls = `${btnBase} border border-red-200 bg-surface-card text-status-danger hover:bg-status-danger-surface`;

export const solidDangerBtnCls = `${btnBase} bg-status-danger text-white hover:opacity-90`;

export const smallBtnCls = "!min-h-9 !px-3 !text-[13px]";

export const iconBtnCls =
  "inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-foreground-muted transition " +
  "hover:bg-surface hover:text-foreground-heading";

export const saveBtnBarCls =
  "fixed bottom-0 left-0 right-0 z-30 border-t border-border lg:left-64 " +
  "bg-surface-card/95 px-4 py-3.5 backdrop-blur-sm max-lg:bottom-16";

/* Tables */
export const tableCardCls = "overflow-hidden rounded-2xl border border-border bg-surface-card";
export const thCls =
  "whitespace-nowrap border-b border-border bg-surface-sunken px-4 py-3 text-left text-xs font-semibold " +
  "uppercase tracking-wide text-foreground-muted";
export const tdCls = "whitespace-nowrap border-b border-surface px-4 py-3.5 text-sm text-foreground-body";
export const numCls = "text-right tabular";

/* Headings */
export const pageTitleCls = "font-display text-[28px] font-bold tracking-tight text-foreground-heading sm:text-[32px]";
export const sectionTitleCls = "font-display text-[17px] font-semibold text-foreground-heading";

export const STATUS_COLORS: Record<string, string> = {
  active: "bg-status-success-surface text-status-success",
  maintenance: "bg-status-warning-surface text-status-warning",
  inactive: "bg-status-neutral-surface text-status-neutral",
  pending: "bg-status-warning-surface text-status-warning",
  paid: "bg-status-success-surface text-status-success",
  overdue: "bg-status-danger-surface text-status-danger",
  admin: "bg-brand-100 text-brand-900",
  staff: "bg-status-neutral-surface text-status-neutral",
};
