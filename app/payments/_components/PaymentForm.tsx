"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

interface PaymentFormProps {
  initialValues?: Partial<IPayment>;
  paymentId?: string;
}

function toDateInputValue(date?: Date | string) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

const emptyForm: Partial<IPayment> = {
  direction: "incoming",
  party: "",
  amount: undefined,
  date: undefined,
  status: "pending",
  method: "",
  notes: "",
};

export default function PaymentForm({ initialValues, paymentId }: PaymentFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<IPayment>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(paymentId);

  const update = <K extends keyof IPayment>(key: K, value: IPayment[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/payments/${paymentId}` : "/api/v1/payments", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success(payload.message || "Saved");
      router.push("/payments");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save payment");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!paymentId) return;
    if (!confirm("Delete this payment? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/payments/${paymentId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Payment deleted");
      router.push("/payments");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete payment");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      <div className={`${cardCls} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Direction
          </label>
          <select
            value={form.direction}
            onChange={(e) => update("direction", e.target.value as any)}
            className={inputCls}
          >
            <option value="incoming">Incoming</option>
            <option value="outgoing">Outgoing</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Party
          </label>
          <input
            required
            value={form.party || ""}
            onChange={(e) => update("party", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Client / Vendor name"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Amount</label>
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.amount ?? ""}
            onChange={(e) => update("amount", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 25000"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Date</label>
          <input
            required
            type="date"
            value={toDateInputValue(form.date)}
            onChange={(e) => update("date", e.target.value as any)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Status</label>
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as any)}
            className={inputCls}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Method</label>
          <input
            value={form.method || ""}
            onChange={(e) => update("method", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Bank transfer, Cash, UPI"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Notes</label>
          <textarea
            value={form.notes || ""}
            onChange={(e) => update("notes", e.target.value as any)}
            className={inputCls}
            rows={3}
            placeholder="Any additional notes about this payment..."
          />
        </div>
      </div>

      <div className={saveBtnBarCls}>
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          {isEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              className={`${dangerBtnCls} inline-flex items-center gap-2`}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Record Payment"}
          </button>
        </div>
      </div>
    </form>
  );
}
