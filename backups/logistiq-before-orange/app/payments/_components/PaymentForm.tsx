"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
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
  vehicleId: "",
  totalAmount: undefined,
  dieselAmount: undefined,
  date: undefined,
  referenceNumber: "",
  description: "",
  method: "",
  paid: false,
};

export default function PaymentForm({ initialValues, paymentId }: PaymentFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const [form, setForm] = useState<Partial<IPayment>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(paymentId);

  const update = <K extends keyof IPayment>(key: K, value: IPayment[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const payableAmount = (form.totalAmount || 0) - (form.dieselAmount || 0);
  const pendingAmount = form.paid ? 0 : payableAmount;
  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);
  const selectedOwner = form.ownerName || selectedVehicle?.ownerName || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/payments/${paymentId}` : "/api/v1/payments", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...form, ownerName: selectedOwner }),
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
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Vehicle</label>
          <select
            required
            disabled={loadingVehicles}
            value={form.vehicleId || ""}
            onChange={(e) => {
              const vehicle = vehicles.find((v) => v.id === e.target.value);
              setForm((current) => ({
                ...current,
                vehicleId: e.target.value,
                ownerName: vehicle?.ownerName || "",
              }));
            }}
            className={inputCls}
          >
            <option value="" disabled>
              {loadingVehicles ? "Loading vehicles..." : "Select a vehicle"}
            </option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber}{v.ownerName ? ` — ${v.ownerName}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Owner</label>
          <input
            readOnly
            value={selectedOwner}
            className={`${inputCls} cursor-not-allowed bg-surface-card opacity-80`}
            placeholder="Selected from vehicle"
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
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Total Amount
          </label>
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.totalAmount ?? ""}
            onChange={(e) => update("totalAmount", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 30000"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Diesel Amount
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.dieselAmount ?? ""}
            onChange={(e) => update("dieselAmount", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 5000"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Payable Amount
          </label>
          <input
            readOnly
            disabled
            value={payableAmount.toFixed(2)}
            className={`${inputCls} cursor-not-allowed opacity-70`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Pending Amount
          </label>
          <input
            readOnly
            disabled
            value={pendingAmount.toFixed(2)}
            className={`${inputCls} cursor-not-allowed opacity-70`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Reference Number
          </label>
          <input
            value={form.referenceNumber || ""}
            onChange={(e) => update("referenceNumber", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. TXN12345"
          />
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
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Description
          </label>
          <textarea
            required
            value={form.description || ""}
            onChange={(e) => update("description", e.target.value as any)}
            className={inputCls}
            rows={3}
            placeholder="e.g. RTO, Advance, Full Settlement..."
          />
        </div>

        <div className="sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground-body">
            <input
              type="checkbox"
              checked={Boolean(form.paid)}
              onChange={(e) => update("paid", e.target.checked as any)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            Payment completed
          </label>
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
