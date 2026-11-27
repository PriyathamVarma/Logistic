"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ConfirmDialog, DangerZone, FormActionBar, FormSection, Required } from "@/shared/components/molecules/ui";
import { hintCls, inputCls, labelCls } from "@/shared/lib/styles";
import { formatINR, toDateInputValue } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useFormState } from "@/shared/hooks/useFormState";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IDiesel } from "@/shared/interfaces/mongodb/diesel/diesel";

interface DieselFormProps {
  initialValues?: Partial<IDiesel>;
  recordId?: string;
}

const emptyForm: Partial<IDiesel> = {
  vehicleId: "",
  date: undefined,
  litres: undefined,
  cost: undefined,
  odometerReading: undefined,
  notes: "",
};

const toNumber = (v: string) => (v === "" ? undefined : Number(v));

export default function DieselForm({ initialValues, recordId }: DieselFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const { form, update, dirty, markSaved } = useFormState<Partial<IDiesel>>({
    ...emptyForm,
    ...(recordId ? {} : { date: toDateInputValue(new Date()) as any }),
    ...initialValues,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isEdit = Boolean(recordId);

  const pricePerLitre = form.litres && form.cost ? form.cost / form.litres : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/diesel/${recordId}` : "/api/v1/diesel", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success(payload.message || "Saved");
      router.push("/diesel");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save diesel record");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!recordId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/diesel/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success("Fill-up deleted");
      router.push("/diesel");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete diesel record");
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="pb-28">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <FormSection title="Fill-up">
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
                <label htmlFor="litres" className={labelCls}>
                  Litres
                </label>
                <div className="relative">
                  <input
                    id="litres"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.litres ?? ""}
                    onChange={(e) => update("litres", toNumber(e.target.value))}
                    className={cx(inputCls, "pr-9 tabular")}
                    placeholder="45"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">L</span>
                </div>
              </div>
              <div>
                <label htmlFor="cost" className={labelCls}>
                  Cost
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">₹</span>
                  <input
                    id="cost"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.cost ?? ""}
                    onChange={(e) => update("cost", toNumber(e.target.value))}
                    className={cx(inputCls, "pl-8 tabular")}
                    placeholder="4200"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="odometer" className={labelCls}>
                  Odometer reading
                </label>
                <div className="relative sm:max-w-[calc(50%-0.5rem)]">
                  <input
                    id="odometer"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={form.odometerReading ?? ""}
                    onChange={(e) => update("odometerReading", toNumber(e.target.value))}
                    className={cx(inputCls, "pr-12 tabular")}
                    placeholder="84210"
                  />
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-foreground-muted">km</span>
                </div>
                <p className={hintCls}>Fill this in every time so the Diesel page can work out km per litre.</p>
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
                placeholder="Pump name, full tank or top-up…"
              />
            </div>
          </FormSection>

          {isEdit && (
            <DangerZone
              title="Danger zone"
              description="Deleting removes this fill-up from diesel totals and mileage."
              actionLabel="Delete fill-up"
              onAction={() => setConfirmDelete(true)}
            />
          )}
        </div>

        <aside className="flex-[1_1_280px] lg:sticky lg:top-6">
          <section className="flex flex-col gap-2 rounded-2xl border border-brand-200 bg-brand-50 p-5">
            <p className="text-[13px] font-medium text-brand-800">Price per litre</p>
            <p className="font-display text-[32px] font-bold tabular text-brand-900">
              {pricePerLitre !== undefined ? formatINR(pricePerLitre, true) : "—"}
            </p>
            <p className="text-[13px] text-brand-800">Worked out from litres and cost.</p>
          </section>
        </aside>
      </div>

      <FormActionBar
        cancelHref="/diesel"
        saving={saving}
        dirty={dirty}
        submitLabel={isEdit ? "Save changes" : "Save fill-up"}
      />

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this fill-up?"
        description="This cannot be undone."
        confirmLabel="Delete fill-up"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}
