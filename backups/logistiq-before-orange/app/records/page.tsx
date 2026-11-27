"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, FileText, Pencil, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import { cardCls, inputCls, primaryBtnCls } from "@/shared/lib/styles";
import { formatCurrency } from "@/shared/lib/utils";
import type { IRecord } from "@/shared/interfaces/mongodb/records/record";

export default function RecordsPage() {
  const [items, setItems] = useState<IRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      const res = await fetch(`/api/v1/records?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load records");
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this record? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/records/${id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Record deleted");
      fetchRecords();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete record");
    }
  };

  const categories = Array.from(new Set(items.map((r) => r.category).filter(Boolean))) as string[];
  const totalAmount = items.reduce((sum, r) => sum + (r.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Records</h1>
          <p className="text-sm text-foreground-muted">
            Store miscellaneous logistics records and documents.
          </p>
        </div>
        <Link href="/records/new" className={`${primaryBtnCls} inline-flex items-center gap-2`}>
          <Plus className="h-4 w-4" /> Add Record
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Records" value={items.length} icon={FileText} />
        <StatCard label="Categories" value={categories.length} />
        <StatCard label="Total Amount" value={formatCurrency(totalAmount)} />
      </div>

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap gap-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`${inputCls} sm:w-56`}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">No records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-foreground-muted">
                  <th className="pb-2 font-medium">Title</th>
                  <th className="pb-2 font-medium">Category</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Amount</th>
                  <th className="pb-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r._id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium text-foreground-heading">{r.title}</td>
                    <td className="py-3 text-foreground-body">{r.category || "—"}</td>
                    <td className="py-3 text-foreground-body">
                      {r.date ? new Date(r.date).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 text-foreground-body">
                      {r.amount !== undefined ? formatCurrency(r.amount) : "—"}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/records/${r._id}`}
                          className="rounded-lg p-2 transition hover:bg-surface"
                        >
                          <Pencil className="h-4 w-4 text-foreground-muted" />
                        </Link>
                        <button
                          onClick={() => handleDelete(r._id!)}
                          className="rounded-lg p-2 transition hover:bg-status-danger-surface"
                        >
                          <Trash2 className="h-4 w-4 text-status-danger" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
