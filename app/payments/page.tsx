"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, Wallet, Pencil, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import { cardCls, inputCls, primaryBtnCls } from "@/shared/lib/styles";
import { useUser } from "@/shared/context/UserContext";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

export default function PaymentsPage() {
  const { user } = useUser();
  const { vehicles, labelFor } = useVehicleOptions();
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<IPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState("");
  const [paid, setPaid] = useState("");

  useEffect(() => setMounted(true), []);
  const isAdmin = mounted && user?.role === "Admin";

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (vehicleId) params.set("vehicleId", vehicleId);
      if (paid) params.set("paid", paid);
      const res = await fetch(`/api/v1/payments?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [vehicleId, paid]);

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

  const paidAmount = items
    .filter((p) => p.paid)
    .reduce((sum, p) => sum + (p.payableAmount || 0), 0);
  const pendingAmount = items.reduce((sum, p) => sum + (p.pendingAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Payments</h1>
          <p className="text-sm text-foreground-muted">
            Track payments recorded against each vehicle.{" "}
            {mounted && !isAdmin && "You have read-only access to this module."}
          </p>
        </div>
        {isAdmin && (
          <Link href="/payments/new" className={`${primaryBtnCls} inline-flex items-center gap-2`}>
            <Plus className="h-4 w-4" /> Record Payment
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Paid" value={paidAmount.toFixed(2)} icon={Wallet} />
        <StatCard label="Pending" value={pendingAmount.toFixed(2)} />
      </div>

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap gap-3">
          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className={`${inputCls} sm:w-56`}
          >
            <option value="">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber}
              </option>
            ))}
          </select>
          <select
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
            className={`${inputCls} sm:w-48`}
          >
            <option value="">All payments</option>
            <option value="true">Paid</option>
            <option value="false">Pending</option>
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
                  <th className="pb-2 font-medium">Vehicle</th>
                  <th className="pb-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Diesel</th>
                  <th className="pb-2 font-medium">Payable</th>
                  <th className="pb-2 font-medium">Pending</th>
                  <th className="pb-2 font-medium">Reference</th>
                  <th className="pb-2 font-medium">Description</th>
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
                    <td className="py-3 font-medium text-foreground-heading">
                      {labelFor(p.vehicleId)}
                    </td>
                    <td className="py-3 text-foreground-body">{p.totalAmount}</td>
                    <td className="py-3 text-foreground-body">{p.dieselAmount ?? 0}</td>
                    <td className="py-3 text-foreground-body">
                      {(p.payableAmount ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 text-foreground-body">
                      {(p.pendingAmount ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 text-foreground-body">{p.referenceNumber || "—"}</td>
                    <td className="py-3 max-w-[200px] truncate text-foreground-body">
                      {p.description}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          p.paid
                            ? "bg-status-success-surface text-status-success"
                            : "bg-status-warning-surface text-status-warning"
                        }`}
                      >
                        {p.paid ? "Paid" : "Pending"}
                      </span>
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
