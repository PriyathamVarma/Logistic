"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { ConfirmDialog, EmptyState, PageHeader, SkeletonRows } from "@/shared/components/molecules/ui";
import {
  iconBtnCls,
  inputCls,
  numCls,
  primaryBtnCls,
  secondaryBtnCls,
  tableCardCls,
  tdCls,
} from "@/shared/lib/styles";
import { formatINR, formatShortDate } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import type { IRecord } from "@/shared/interfaces/mongodb/records/record";

/** Neutral, non-status tones so category tags never read as warnings. */
const TAG_TONES = [
  "bg-stone-200 text-stone-800",
  "bg-brand-100 text-brand-900",
  "bg-sky-100 text-sky-800",
  "bg-violet-50 text-violet-800",
  "bg-teal-50 text-teal-800",
  "bg-stone-100 text-stone-700",
];

function toneFor(category: string) {
  let h = 0;
  for (let i = 0; i < category.length; i++) h = (h * 31 + category.charCodeAt(i)) >>> 0;
  return TAG_TONES[h % TAG_TONES.length];
}

function recordDate(r: IRecord) {
  return new Date(r.date ?? r.createdAt ?? Date.now());
}

export default function RecordsPage() {
  const [items, setItems] = useState<IRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState<IRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/records?limit=300`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load records");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleDelete = async () => {
    if (!toDelete?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/records/${toDelete._id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Record deleted");
      setToDelete(null);
      fetchRecords();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete record");
    } finally {
      setDeleting(false);
    }
  };

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((r) => {
      if (r.category) map.set(r.category, (map.get(r.category) ?? 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (r) =>
        (!category || r.category === category) &&
        (!q || `${r.title} ${r.description ?? ""}`.toLowerCase().includes(q)),
    );
  }, [items, category, search]);

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; items: IRecord[]; total: number; sort: number }>();
    [...filtered]
      .sort((a, b) => recordDate(b).getTime() - recordDate(a).getTime())
      .forEach((r) => {
        const d = recordDate(r);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const g =
          map.get(key) ??
          {
            label: d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }),
            items: [],
            total: 0,
            sort: d.getFullYear() * 12 + d.getMonth(),
          };
        g.items.push(r);
        g.total += r.amount || 0;
        map.set(key, g);
      });
    return [...map.values()].sort((a, b) => b.sort - a.sort);
  }, [filtered]);

  const totalAmount = items.reduce((sum, r) => sum + (r.amount || 0), 0);
  const hasFilter = Boolean(category || search);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Records"
        description={
          <>
            Expenses, documents and notes.{" "}
            {items.length > 0 && (
              <>
                <strong className="text-foreground-heading">{formatINR(totalAmount)}</strong> across {items.length} records.
              </>
            )}
          </>
        }
        actions={
          <Link href="/records/new" className={primaryBtnCls}>
            <Plus className="h-4 w-4" /> New record
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-[360px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
          <label htmlFor="record-search" className="sr-only">
            Search records
          </label>
          <input
            id="record-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or description"
            className={cx(inputCls, "pl-10")}
          />
        </div>
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          {[["", items.length] as [string, number], ...categories].map(([c, n]) => {
            const on = category === c;
            return (
              <button
                key={c || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c)}
                className={cx(
                  "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] transition",
                  on
                    ? "border-primary bg-brand-50 font-semibold text-brand-800"
                    : "border-border-strong bg-surface-card font-medium text-foreground-body hover:border-foreground-muted",
                )}
              >
                {c || "All"} <span className="tabular opacity-80">· {n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className={tableCardCls}>
          <SkeletonRows />
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-dashed border-border-strong bg-surface-card">
          <EmptyState
            icon={FileText}
            title={hasFilter ? "No records match" : "No records yet"}
            description={
              hasFilter
                ? `Nothing${category ? ` in ${category}` : ""}${search ? ` for “${search}”` : ""}. Add one, or clear the filter.`
                : "Keep expenses, permits and insurance notes here."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2.5">
                {hasFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("");
                      setSearch("");
                    }}
                    className={secondaryBtnCls}
                  >
                    Clear filter
                  </button>
                )}
                <Link href="/records/new" className={primaryBtnCls}>
                  <Plus className="h-4 w-4" /> New record
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.label} className={tableCardCls}>
            <div className="flex items-center justify-between border-b border-border bg-surface-sunken px-4 py-3.5">
              <h2 className="font-display text-[15px] font-semibold text-foreground-heading">{g.label}</h2>
              <span className="text-[13px] text-foreground-body">
                {g.items.length} record{g.items.length === 1 ? "" : "s"} ·{" "}
                <strong className="tabular text-foreground-heading">{formatINR(g.total)}</strong>
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <tbody>
                  {g.items.map((r) => (
                    <tr key={r._id} className="transition hover:bg-brand-50/50">
                      <td className={cx(tdCls, "w-[84px] text-foreground-muted")}>{formatShortDate(recordDate(r))}</td>
                      <td className={cx(tdCls, "min-w-[220px] whitespace-normal")}>
                        <Link href={`/records/${r._id}`} className="font-semibold text-foreground-heading hover:text-primary">
                          {r.title}
                        </Link>
                        {r.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-foreground-muted">{r.description}</p>
                        )}
                      </td>
                      <td className={tdCls}>
                        {r.category ? (
                          <span className={cx("inline-flex h-6 items-center rounded-md px-2.5 text-xs font-semibold", toneFor(r.category))}>
                            {r.category}
                          </span>
                        ) : (
                          <span className="text-foreground-muted">—</span>
                        )}
                      </td>
                      <td className={cx(tdCls, numCls, "font-display font-semibold text-foreground-heading")}>
                        {r.amount != null ? formatINR(r.amount) : "—"}
                      </td>
                      <td className={cx(tdCls, "w-[104px] text-right")}>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/records/${r._id}`} className={iconBtnCls} aria-label={`Edit ${r.title}`} title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setToDelete(r)}
                            className={cx(iconBtnCls, "hover:bg-status-danger-surface hover:text-status-danger")}
                            aria-label={`Delete ${r.title}`}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete “${toDelete?.title ?? ""}”?`}
        description="This cannot be undone."
        confirmLabel="Delete record"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
