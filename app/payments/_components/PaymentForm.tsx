"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChipGroup,
  ConfirmDialog,
  DangerZone,
  FormActionBar,
  FormSection,
  Required,
  Switch,
} from "@/shared/components/molecules/ui";
import { inputCls, labelCls, sectionTitleCls } from "@/shared/lib/styles";
import { formatINR, initials, toDateInputValue } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useFormState } from "@/shared/hooks/useFormState";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IPayment } from "@/shared/interfaces/mongodb/payments/payment";

interface PaymentFormProps {
  initialValues?: Partial<IPayment>;
  paymentId?: string;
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

const METHODS = ["Cash", "UPI", "Bank transfer", "Cheque"];
const toNumber = (v: string) => (v === "" ? undefined : Number(v));

export default function PaymentForm({ initialValues, paymentId }: PaymentFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const { form, setForm, update, dirty, markSaved } = useFormState<Partial<IPayment>>({
    ...emptyForm,
    ...(paymentId ? {} : { date: toDateInputValue(new Date()) as any }),
    ...initialValues,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isEdit = Boolean(paymentId);

  const payableAmount = (form.totalAmount || 0) - (form.dieselAmount || 0);
  const pendingAmount = form.paid ? 0 : payableAmount;
  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);
  const selectedOwner = form.ownerName || selectedVehicle?.ownerName || "";
  const customMethod = Boolean(form.method) && !METHODS.includes(form.method!);

  useEffect(() => {
    if (paymentId) return;
    const params = new URLSearchParams(window.location.search);
    const vehicleId = params.get("vehicleId");
    const amount = params.get("amount");
    const date = params.get("date");
    const description = params.get("description");
    if (!vehicleId && !amount && !date && !description) return;
    setForm((current) => ({
      ...current,
      ...(vehicleId ? { vehicleId } : {}),
      ...(amount ? { totalAmount: Number(amount) } : {}),
      ...(date ? { date: date as any } : {}),
      ...(description ? { description } : {}),
    }));
  }, [paymentId, setForm]);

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
      markSaved();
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
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/payments/${paymentId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success("Payment deleted");
      router.push("/payments");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete payment");
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pb-28">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <FormSection title="Who and when">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="vehicle" className={labelCls}>
                  Vehicle
                  <Required />
                </label>
                <select
                  id="vehicle"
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
                    {loadingVehicles ? "Loading vehicles…" : "Select a vehicle"}
                  </option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registrationNumber}
                      {v.ownerName ? ` · ${v.ownerName}` : ""}
                    </option>
                  ))}
                </select>
                {form.vehicleId && (
                  <div className="mt-2 inline-flex h-[30px] items-center gap-2 rounded-full bg-surface pl-1 pr-3 text-[13px] text-foreground-body">
                    <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-brand-200 text-[10px] font-bold text-brand-900">
                      {initials(selectedOwner)}
                    </span>
                    Owner: <strong className="text-foreground-heading">{selectedOwner || "not recorded"}</strong>
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="date" className={labelCls}>
                  Date
                  <Required />
                </label>
                <input
                  id="date"
                  required
                  type="date"
                  value={toDateInputValue(form.date)}
                  onChange={(e) => update("date", e.target.value as any)}
                  className={inputCls}
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Amounts">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="total" className={labelCls}>
                  Total amount
                  <Required />
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">₹</span>
                  <input
                    id="total"
                    required
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.totalAmount ?? ""}
                    onChange={(e) => update("totalAmount", toNumber(e.target.value) as any)}
                    className={cx(inputCls, "pl-8 tabular")}
                    placeholder="30000"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="diesel" className={labelCls}>
                  Diesel deduction
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">₹</span>
                  <input
                    id="diesel"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.dieselAmount ?? ""}
                    onChange={(e) => update("dieselAmount", toNumber(e.target.value))}
                    className={cx(inputCls, "pl-8 tabular")}
                    placeholder="5000"
                  />
                </div>
              </div>
            </div>

            <div>
              <p className={labelCls}>Method</p>
              <ChipGroup
                label="Payment method"
                value={customMethod ? undefined : form.method}
                onChange={(m) => update("method", form.method === m ? "" : m)}
                options={METHODS.map((m) => ({ value: m, label: m }))}
              />
              {customMethod && (
                <p className="mt-2 text-xs text-foreground-muted">
                  Saved as “{form.method}”. Pick one above to change it.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reference" className={labelCls}>
                  Reference / UTR
                </label>
                <input
                  id="reference"
                  value={form.referenceNumber || ""}
                  onChange={(e) => update("referenceNumber", e.target.value)}
                  className={inputCls}
                  placeholder="e.g. TXN12345"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="description" className={labelCls}>
                  Description
                  <Required />
                </label>
                <textarea
                  id="description"
                  required
                  value={form.description || ""}
                  onChange={(e) => update("description", e.target.value)}
                  className={cx(inputCls, "resize-y")}
                  rows={3}
                  placeholder="e.g. RTO, Advance, Full settlement…"
                />
              </div>
            </div>
          </FormSection>

          {isEdit && (
            <DangerZone
              title="Danger zone"
              description="Deleting removes this payment from totals and the owner's history."
              actionLabel="Delete payment"
              onAction={() => setConfirmDelete(true)}
            />
          )}
        </div>

        <aside className="flex-[1_1_320px] lg:sticky lg:top-6">
          <section className="flex flex-col gap-3.5 rounded-2xl border border-brand-200 bg-surface-card p-6">
            <h2 className={sectionTitleCls}>Settlement</h2>
            <div className="flex justify-between text-sm">
              <span className="text-foreground-body">Total</span>
              <span className="font-medium tabular">{formatINR(form.totalAmount, true)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foreground-body">Diesel deduction</span>
              <span className="tabular text-status-danger">− {formatINR(form.dieselAmount, true)}</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-dashed border-border-strong pt-3.5">
              <span className="font-semibold">Payable to owner</span>
              <span className="whitespace-nowrap font-display text-2xl font-bold tabular text-brand-900">
                {formatINR(payableAmount, true)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-sunken px-4 py-3.5">
              <span>
                <span className="block text-sm font-semibold">Paid</span>
                <span className="block text-xs text-foreground-muted">
                  {form.paid ? "Marked as paid" : "Leave off to keep it pending"}
                </span>
              </span>
              <Switch checked={Boolean(form.paid)} onChange={(v) => update("paid", v)} label="Payment completed" />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-foreground-body">Pending after save</span>
              <span
                className={cx(
                  "font-semibold tabular",
                  pendingAmount > 0 ? "text-status-warning" : "text-status-success",
                )}
              >
                {formatINR(pendingAmount, true)}
              </span>
            </div>
          </section>
        </aside>
      </div>

      <FormActionBar
        cancelHref="/payments"
        saving={saving}
        dirty={dirty}
        submitLabel={isEdit ? "Save changes" : "Save payment"}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this payment?"
        description="This cannot be undone."
        confirmLabel="Delete payment"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
