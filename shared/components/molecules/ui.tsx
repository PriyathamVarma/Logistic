"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { cx } from "@/shared/lib/utils";
import { formatPlate } from "@/shared/lib/format";
import {
  dangerBtnCls,
  ghostBtnCls,
  pageTitleCls,
  primaryBtnCls,
  secondaryBtnCls,
  sectionTitleCls,
  solidDangerBtnCls,
} from "@/shared/lib/styles";

/* ---------- Page header ---------- */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  breadcrumbs,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: { href?: string; label: string }[];
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {breadcrumbs && (
          <nav aria-label="Breadcrumb" className="mb-1 flex flex-wrap items-center gap-1.5 text-[13px] text-foreground-muted">
            {breadcrumbs.map((b, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                {b.href ? (
                  <Link href={b.href} className="font-medium text-primary hover:text-primary-hover">
                    {b.label}
                  </Link>
                ) : (
                  <span>{b.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && !breadcrumbs && <p className="text-[13px] text-foreground-muted">{eyebrow}</p>}
        <h1 className={cx(pageTitleCls, "mt-0.5")}>{title}</h1>
        {description && <div className="mt-1.5 text-sm text-foreground-body">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

/* ---------- Number plate chip ---------- */

export function Plate({ reg, size = "md", className }: { reg?: string; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center whitespace-nowrap rounded-md border-[1.5px] border-foreground-heading bg-surface-card font-display font-bold tracking-[0.06em] text-foreground-heading",
        size === "sm" ? "h-6 px-1.5 text-[11px]" : "h-[26px] px-2 text-xs",
        className,
      )}
    >
      {formatPlate(reg)}
    </span>
  );
}

/* ---------- Segmented tabs (filters with counts) ---------- */

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 text-sm font-semibold transition",
              on ? "bg-brand-50 text-brand-800" : "text-foreground-body hover:bg-surface",
            )}
          >
            {o.label}
            {o.count !== undefined && (
              <span
                className={cx(
                  "rounded-full px-2 py-px text-xs tabular",
                  on ? "bg-brand-200 text-brand-900" : "bg-surface text-foreground-body",
                )}
              >
                {o.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Segmented control (single choice in a form) ---------- */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; activeClassName?: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex max-w-[460px] gap-1 rounded-[10px] bg-surface p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cx(
              "min-h-[38px] flex-1 rounded-lg px-3 text-[13px] transition",
              on
                ? cx("bg-surface-card font-semibold shadow-sm", o.activeClassName ?? "text-foreground-heading")
                : "font-medium text-foreground-body hover:text-foreground-heading",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Chip picker ---------- */

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cx(
              "h-10 rounded-full border px-4 text-[13px] transition",
              on
                ? "border-primary bg-brand-50 font-semibold text-brand-800"
                : "border-border-strong bg-surface-card font-medium text-foreground-body hover:border-foreground-muted",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Switch ---------- */

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative h-[26px] w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-status-success" : "bg-border-strong",
      )}
    >
      <span
        className={cx(
          "absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-all",
          checked ? "left-[21px]" : "left-[3px]",
        )}
      />
    </button>
  );
}

/* ---------- Form section ---------- */

export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("flex flex-col gap-5 rounded-2xl border border-border bg-surface-card p-5 sm:p-6", className)}>
      <div>
        <h2 className={sectionTitleCls}>{title}</h2>
        {description && <p className="mt-1 text-[13px] text-foreground-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function Required() {
  return (
    <span className="text-primary" aria-hidden="true">
      {" "}
      *
    </span>
  );
}

/* ---------- Danger zone ---------- */

export function DangerZone({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-200 bg-surface-card px-5 py-5 sm:px-6">
      <div>
        <h2 className="font-display text-[17px] font-semibold text-status-danger">{title}</h2>
        <p className="mt-1 text-[13px] text-foreground-muted">{description}</p>
      </div>
      <button type="button" onClick={onAction} className={dangerBtnCls}>
        {actionLabel}
      </button>
    </section>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold text-foreground-heading">{title}</p>
        {description && <p className="mt-1 text-sm text-foreground-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------- Skeleton rows ---------- */

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2.5 p-4">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
      ))}
    </div>
  );
}

/* ---------- Confirm dialog (replaces window.confirm) ---------- */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  tone = "danger",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);
  useEffect(() => {
    onCancelRef.current = onCancel;
  });

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancelRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/45" onClick={onCancel} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative w-full max-w-md rounded-[20px] bg-surface-card p-6 shadow-2xl"
      >
        <div className="flex gap-4">
          <div
            className={cx(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
              tone === "danger" ? "bg-status-danger-surface text-status-danger" : "bg-brand-50 text-primary",
            )}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 id="confirm-title" className="font-display text-lg font-semibold text-foreground-heading">
              {title}
            </h2>
            {description && <div className="mt-1 text-sm text-foreground-body">{description}</div>}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <button ref={cancelRef} type="button" onClick={onCancel} className={secondaryBtnCls}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={tone === "danger" ? solidDangerBtnCls : primaryBtnCls}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sticky form action bar ---------- */

export function FormActionBar({
  cancelHref,
  submitLabel,
  saving,
  dirty,
}: {
  cancelHref: string;
  submitLabel: string;
  saving: boolean;
  dirty?: boolean;
}) {
  return (
    <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border bg-surface-card/95 px-4 py-3.5 backdrop-blur-sm lg:bottom-0 lg:left-64">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 lg:px-4">
        <span className="flex items-center gap-2 text-[13px] text-status-warning">
          {dirty && (
            <>
              <span className="h-2 w-2 rounded-full bg-status-warning-dot" aria-hidden="true" />
              Unsaved changes
            </>
          )}
        </span>
        <div className="flex gap-2.5">
          <Link href={cancelHref} className={ghostBtnCls}>
            Cancel
          </Link>
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
