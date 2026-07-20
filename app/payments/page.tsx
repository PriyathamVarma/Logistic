"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, Wallet, Pencil, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import StatusBadge from "@/shared/components/molecules/StatusBadge";
import { cardCls, inputCls, primaryBtnCls } from "@/shared/lib/styles";
import { useUser } from "@/shared/context/UserContext";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

export default function PaymentsPage() {
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<IPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => setMounted(true), []);
  const isAdmin = mounted && user?.role === "Admin";

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      const res = await fetch(`/api/v1/payments?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/payments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Payment deleted");
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete payment");
    }
  };

  const pendingAmount = items
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const paidAmount = items
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const overdueAmount = items
    .filter((p) => p.status === "overdue")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Payments</h1>
          <p className="text-sm text-foreground-muted">
            Track incoming and outgoing payments.{" "}
            {mounted && !isAdmin && "You have read-only access to this module."}
          </p>
        </div>
        {isAdmin && (
          <Link href="/payments/new" className={`${primaryBtnCls} inline-flex items-center gap-2`}>
            <Plus className="h-4 w-4" /> Record Payment
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Pending" value={pendingAmount.toFixed(2)} icon={Wallet} />
        <StatCard label="Paid" value={paidAmount.toFixed(2)} />
        <StatCard label="Overdue" value={overdueAmount.toFixed(2)} />
      </div>

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${inputCls} sm:w-48`}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">No payments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-foreground-muted">
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Party</th>
                  <th className="pb-2 font-medium">Direction</th>
                  <th className="pb-2 font-medium">Amount</th>
                  <th className="pb-2 font-medium">Status</th>
                  {isAdmin && <th className="pb-2 text-right font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p._id} className="border-b border-border last:border-0">
                    <td className="py-3 text-foreground-body">
                      {new Date(p.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 font-medium text-foreground-heading">{p.party}</td>
                    <td className="py-3 capitalize text-foreground-body">{p.direction}</td>
                    <td className="py-3 text-foreground-body">{p.amount}</td>
                    <td className="py-3">
                      <StatusBadge status={p.status || "pending"} />
                    </td>
                    {isAdmin && (
                      <td className="py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/payments/${p._id}`}
                            className="rounded-lg p-2 transition hover:bg-surface"
                          >
                            <Pencil className="h-4 w-4 text-foreground-muted" />
                          </Link>
                          <button
                            onClick={() => handleDelete(p._id!)}
                            className="rounded-lg p-2 transition hover:bg-status-danger-surface"
                          >
                            <Trash2 className="h-4 w-4 text-status-danger" />
                          </button>
                        </div>
                      </td>
                    )}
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
