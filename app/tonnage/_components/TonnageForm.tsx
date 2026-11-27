"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ConfirmDialog, DangerZone, FormActionBar, FormSection, Required } from "@/shared/components/molecules/ui";
import { inputCls, labelCls } from "@/shared/lib/styles";
import { formatINR, formatNumber, toDateInputValue } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useFormState } from "@/shared/hooks/useFormState";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { ITonnage } from "@/shared/interfaces/mongodb/tonnage/tonnage";

interface TonnageFormProps {
  initialValues?: Partial<ITonnage>;
  recordId?: string;
}

const emptyForm: Partial<ITonnage> = {
  vehicleId: "",
  date: undefined,
  tons: undefined,
  rate: undefined,
  origin: "",
  destination: "",
  notes: "",
};

const toNumber = (v: string) => (v === "" ? undefined : Number(v));

export default function TonnageForm({ initialValues, recordId }: TonnageFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const { form, update, dirty, markSaved } = useFormState<Partial<ITonnage>>({
    ...emptyForm,
    ...(recordId ? {} : { date: toDateInputValue(new Date()) as any }),
    ...initialValues,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isEdit = Boolean(recordId);

  const computedAmount = (form.tons || 0) * (form.rate || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/tonnage/${recordId}` : "/api/v1/tonnage", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success(payload.message || "Saved");
      router.push("/tonnage");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save tonnage record");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!recordId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/tonnage/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success("Trip deleted");
      router.push("/tonnage");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete tonnage record");
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pb-28">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <FormSection title="Trip">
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
                  onChange={(e) => update("vehicleId", e.target.value)}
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
              <div>
                <label htmlFor="origin" className={labelCls}>
                  Origin
                </label>
                <input
                  id="origin"
                  value={form.origin || ""}
                  onChange={(e) => update("origin", e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Peenya yard"
                />
              </div>
              <div>
                <label htmlFor="destination" className={labelCls}>
                  Destination
                </label>
                <input
                  id="destination"
                  value={form.destination || ""}
                  onChange={(e) => update("destination", e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Hosur plant"
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Load and rate">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tons" className={labelCls}>
                  Tons
                  <Required />
                </label>
                <div className="relative">
                  <input
                    id="tons"
                    required
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.tons ?? ""}
                    onChange={(e) => update("tons", toNumber(e.target.value) as any)}
                    className={cx(inputCls, "pr-9 tabular")}
                    placeholder="8.5"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">t</span>
                </div>
              </div>
              <div>
                <label htmlFor="rate" className={labelCls}>
                  Rate per ton
                  <Required />
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">₹</span>
                  <input
                    id="rate"
                    required
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.rate ?? ""}
                    onChange={(e) => update("rate", toNumber(e.target.value) as any)}
                    className={cx(inputCls, "pl-8 tabular")}
                    placeholder="1200"
                  />
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="notes" className={labelCls}>
                Notes
              </label>
              <textarea
                id="notes"
                value={form.notes || ""}
                onChange={(e) => update("notes", e.target.value)}
                className={cx(inputCls, "resize-y")}
                rows={3}
                placeholder="Anything about this trip…"
              />
            </div>
          </FormSection>

          {isEdit && (
            <DangerZone
              title="Danger zone"
              description="Deleting removes this trip from tonnage totals."
              actionLabel="Delete trip"
              onAction={() => setConfirmDelete(true)}
            />
          )}
        </div>

        <aside className="flex-[1_1_280px] lg:sticky lg:top-6">
          <section className="flex flex-col gap-2 rounded-2xl border border-brand-200 bg-brand-50 p-5">
            <p className="text-[13px] font-medium text-brand-800">Amount</p>
            <p className="font-display text-[32px] font-bold tabular text-brand-900">{formatINR(computedAmount, true)}</p>
            <p className="text-[13px] text-brand-800">
              {formatNumber(form.tons)} t × {formatINR(form.rate)}
            </p>
          </section>
        </aside>
      </div>

      <FormActionBar
        cancelHref="/tonnage"
        saving={saving}
        dirty={dirty}
        submitLabel={isEdit ? "Save changes" : "Save trip"}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this trip?"
        description="This cannot be undone."
        confirmLabel="Delete trip"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
