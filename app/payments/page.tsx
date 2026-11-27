"use client";

import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ChevronDown, ChevronRight, Lock, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import StatusBadge from "@/shared/components/molecules/StatusBadge";
import { ConfirmDialog, EmptyState, FilterTabs, PageHeader, Plate, SkeletonRows } from "@/shared/components/molecules/ui";
import {
  cardCls,
  iconBtnCls,
  inputCls,
  numCls,
  primaryBtnCls,
  secondaryBtnCls,
  smallBtnCls,
  tableCardCls,
  tdCls,
  thCls,
} from "@/shared/lib/styles";
import { formatDate, formatINR, formatShortDate } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useUser } from "@/shared/context/UserContext";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

type PaidFilter = "all" | "pending" | "paid";

interface PendingOwnerBalance {
  vehicleId: string;
  registrationNumber: string;
  ownerName: string;
  amount: number;
  date?: string;
}

export default function PaymentsPage() {
  const { user } = useUser();
  const { vehicles, labelFor, ownerFor } = useVehicleOptions();
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<IPayment[]>([]);
  const [pendingBalances, setPendingBalances] = useState<PendingOwnerBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState("");
  const [filter, setFilter] = useState<PaidFilter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<IPayment | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => setMounted(true), []);
  const isAdmin = mounted && user?.role === "Admin";

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
      if (vehicleId) params.set("vehicleId", vehicleId);
      const [res, statsRes] = await Promise.all([
        fetch(`/api/v1/payments?${params.toString()}`, { credentials: "include" }),
        fetch("/api/v1/dashboard/stats?period=this-month", { credentials: "include" }),
      ]);
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
      const statsPayload = await statsRes.json();
      if (statsRes.ok && statsPayload.success) {
        const balances = statsPayload.data.pendingOwnerBalances || [];
        setPendingBalances(vehicleId ? balances.filter((b: PendingOwnerBalance) => b.vehicleId === vehicleId) : balances);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const markPaid = async (id: string) => {
    setMarkingId(id);
    try {
      const res = await fetch(`/api/v1/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ paid: true }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Marked as paid");
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to update payment");
    } finally {
      setMarkingId(null);
    }
  };

  const handleDelete = async () => {
    if (!toDelete?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/payments/${toDelete._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Payment deleted");
      setToDelete(null);
      fetchPayments();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete payment");
    } finally {
      setDeleting(false);
    }
  };

  const paidCount = items.filter((p) => p.paid).length;
  const savedPendingCount = items.length - paidCount;
  const pendingCount = pendingBalances.length || savedPendingCount;
  const filtered = useMemo(
    () => (filter === "all" ? items : items.filter((p) => (filter === "paid" ? p.paid : !p.paid))),
    [items, filter],
  );

  const tonnagePendingAmount = pendingBalances.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = items.filter((p) => p.paid).reduce((sum, p) => sum + (p.payableAmount || 0), 0);
  const pendingAmount = tonnagePendingAmount || items.reduce((sum, p) => sum + (p.pendingAmount || 0), 0);
  const totalPayable = paidAmount + pendingAmount;
  const paidPct = totalPayable > 0 ? Math.round((paidAmount / totalPayable) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Payments"
        description="Payments to vehicle owners, with diesel advances deducted."
        actions={
          isAdmin ? (
            <Link href="/payments/new" className={primaryBtnCls}>
              <Plus className="h-4 w-4" /> Record payment
            </Link>
          ) : undefined
        }
      />

      {mounted && !isAdmin && (
        <div className="flex items-center gap-2.5 rounded-xl bg-surface px-4 py-3 text-[13px] text-foreground-body">
          <Lock className="h-4 w-4 shrink-0" />
          You can view payments. Only admins can record or change them.
        </div>
      )}

      <section className={cx(cardCls, "flex flex-wrap items-center gap-7 p-6")}>
        <div className="flex-[1_1_180px]">
          <p className="text-[13px] font-medium text-foreground-muted">Total payable</p>
          <p className="mt-1 font-display text-[28px] font-bold tabular text-foreground-heading">{formatINR(totalPayable)}</p>
        </div>
        <div className="flex-[1_1_150px]">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-status-success">
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> Paid
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular text-foreground-heading">{formatINR(paidAmount)}</p>
        </div>
        <div className="flex-[1_1_150px]">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-brand-800">
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> Pending · {pendingCount}
          </p>
          <p className="mt-1 font-display text-2xl font-semibold tabular text-brand-900">{formatINR(pendingAmount)}</p>
        </div>
        <div className="flex flex-[2_1_260px] flex-col gap-2">
          <div
            role="img"
            aria-label={`${paidPct}% paid`}
            className="h-3 overflow-hidden rounded-full bg-brand-100"
          >
            <div className="h-full rounded-full bg-status-success" style={{ width: `${paidPct}%` }} />
          </div>
          <p className="text-xs text-foreground-body">
            {paidPct}% settled · {100 - paidPct}% still owed to owners
          </p>
        </div>
      </section>

      <section className={tableCardCls}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <FilterTabs
            label="Filter by payment status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All", count: items.length + pendingBalances.length },
              { value: "pending", label: "Pending", count: pendingCount },
              { value: "paid", label: "Paid", count: paidCount },
            ]}
          />
          <div className="w-full sm:w-auto sm:min-w-[260px]">
            <label htmlFor="payment-vehicle" className="sr-only">
              Vehicle or owner
            </label>
            <select
              id="payment-vehicle"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className={inputCls}
            >
              <option value="">All vehicles &amp; owners</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber}
                  {v.ownerName ? ` · ${v.ownerName}` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <SkeletonRows />
        ) : filtered.length === 0 && pendingBalances.length > 0 && filter !== "paid" ? (
          <div className="divide-y divide-surface">
            {pendingBalances.map((balance) => (
              <div key={balance.vehicleId} className="flex flex-wrap items-center gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground-heading">{balance.ownerName}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-foreground-muted">
                    <Plate reg={balance.registrationNumber} size="sm" />
                    {formatShortDate(balance.date)}
                  </div>
                </div>
                <span className="font-display text-[15px] font-semibold tabular text-brand-900">
                  {formatINR(balance.amount, true)}
                </span>
                {isAdmin && (
                  <Link
                    href={`/payments/new?vehicleId=${encodeURIComponent(balance.vehicleId)}&amount=${encodeURIComponent(balance.amount)}&date=${encodeURIComponent(balance.date ? new Date(balance.date).toISOString().slice(0, 10) : "")}&description=${encodeURIComponent("Tonnage settlement")}`}
                    className={cx(secondaryBtnCls, smallBtnCls)}
                  >
                    Record payment
                  </Link>
                )}
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title={filter === "pending" ? "Nothing pending" : "No payments found"}
            description={filter === "pending" ? "Every owner payment here is settled." : "Try another filter or vehicle."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className={cx(thCls, "w-12")}>
                    <span className="sr-only">Details</span>
                  </th>
                  <th className={thCls}>Date</th>
                  <th className={thCls}>Vehicle &amp; owner</th>
                  <th className={cx(thCls, "text-right")}>Total</th>
                  <th className={cx(thCls, "text-right")}>Diesel</th>
                  <th className={cx(thCls, "text-right")}>Payable</th>
                  <th className={thCls}>Status</th>
                  <th className={thCls}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const open = expanded === p._id;
                  return (
                    <Fragment key={p._id}>
                      <tr className={cx("transition hover:bg-brand-50/50", open && "bg-brand-50/60")}>
                        <td className={cx(tdCls, "pr-0")}>
                          <button
                            type="button"
                            onClick={() => setExpanded(open ? null : p._id!)}
                            aria-expanded={open}
                            aria-label={open ? "Hide details" : "Show details"}
                            className={cx(iconBtnCls, "h-9 w-9")}
                          >
                            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </button>
                        </td>
                        <td className={tdCls}>{formatDate(p.date)}</td>
                        <td className={tdCls}>
                          <div className="flex flex-col items-start gap-1">
                            <Plate reg={labelFor(p.vehicleId)} size="sm" />
                            <span className="text-[13px] font-medium text-foreground-heading">
                              {p.ownerName || ownerFor(p.vehicleId)}
                            </span>
                          </div>
                        </td>
                        <td className={cx(tdCls, numCls)}>{formatINR(p.totalAmount)}</td>
                        <td className={cx(tdCls, numCls, "text-status-danger")}>
                          {p.dieselAmount ? `− ${formatINR(p.dieselAmount)}` : "—"}
                        </td>
                        <td className={cx(tdCls, numCls, "font-display font-bold text-foreground-heading")}>
                          {formatINR(p.payableAmount)}
                        </td>
                        <td className={tdCls}>
                          <StatusBadge status={p.paid ? "paid" : "pending"} />
                        </td>
                        <td className={cx(tdCls, "text-right")}>
                          {isAdmin && (
                            <div className="flex items-center justify-end gap-1">
                              {!p.paid && (
                                <button
                                  type="button"
                                  onClick={() => markPaid(p._id!)}
                                  disabled={markingId === p._id}
                                  className={cx(secondaryBtnCls, smallBtnCls, "mr-1")}
                                >
                                  {markingId === p._id ? "Saving…" : "Mark paid"}
                                </button>
                              )}
                              <Link href={`/payments/${p._id}`} className={iconBtnCls} aria-label="Edit payment" title="Edit">
                                <Pencil className="h-4 w-4" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setToDelete(p)}
                                className={cx(iconBtnCls, "hover:bg-status-danger-surface hover:text-status-danger")}
                                aria-label="Delete payment"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                      {open && (
                        <tr className="bg-brand-50/60">
                          <td colSpan={8} className="border-b border-surface px-4 pb-4 pl-16">
                            <dl className="grid grid-cols-1 gap-4 pt-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
                              <div>
                                <dt className="text-xs text-foreground-muted">Reference</dt>
                                <dd className="mt-0.5 font-medium text-foreground-heading">{p.referenceNumber || "—"}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-foreground-muted">Method</dt>
                                <dd className="mt-0.5 font-medium text-foreground-heading">{p.method || "—"}</dd>
                              </div>
                              <div>
                                <dt className="text-xs text-foreground-muted">Pending</dt>
                                <dd className="mt-0.5 font-medium tabular text-foreground-heading">{formatINR(p.pendingAmount)}</dd>
                              </div>
                              <div className="sm:col-span-2 lg:col-span-1">
                                <dt className="text-xs text-foreground-muted">Description</dt>
                                <dd className="mt-0.5 whitespace-pre-line text-foreground-body">{p.description || "—"}</dd>
                              </div>
                            </dl>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this payment?"
        description={
          toDelete
            ? `${formatDate(toDelete.date)} · ${toDelete.ownerName || ownerFor(toDelete.vehicleId)} · ${formatINR(toDelete.payableAmount)}. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete payment"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
