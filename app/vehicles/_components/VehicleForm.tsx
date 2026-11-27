"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChipGroup,
  ConfirmDialog,
  DangerZone,
  FormActionBar,
  FormSection,
  Plate,
  Required,
  SegmentedControl,
} from "@/shared/components/molecules/ui";
import { hintCls, inputCls, labelCls } from "@/shared/lib/styles";
import { formatINR, formatNumber, formatPlate } from "@/shared/lib/format";
import type { VehicleActivity } from "@/shared/interfaces/mongodb/vehicles/activity";
import { cx } from "@/shared/lib/utils";
import { useFormState } from "@/shared/hooks/useFormState";
import type { IVehicle, VehicleStatus, VehicleType } from "@/shared/interfaces/mongodb/vehicles/vehicle";

interface VehicleFormProps {
  initialValues?: Partial<IVehicle>;
  vehicleId?: string;
}

const emptyForm: Partial<IVehicle> = {
  registrationNumber: "",
  type: "Truck",
  model: "",
  status: "active",
  ownerName: "",
  ownerPhone: "",
  notes: "",
};

const TYPES: VehicleType[] = ["Truck", "Trailer", "Van", "Tanker", "12 Tyre", "14 Tyre", "16 Tyre", "18 Tyre", "Other"];

export default function VehicleForm({ initialValues, vehicleId }: VehicleFormProps) {
  const router = useRouter();
  const { form, update, dirty, markSaved } = useFormState<Partial<IVehicle>>({
    ...emptyForm,
    ...initialValues,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isEdit = Boolean(vehicleId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/v1/vehicles/${vehicleId}` : "/api/v1/vehicles", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success(payload.message || "Saved");
      router.push("/vehicles");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to save vehicle");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!vehicleId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/vehicles/${vehicleId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      markSaved();
      toast.success("Vehicle deleted");
      router.push("/vehicles");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete vehicle");
      setDeleting(false);
    }
  };

  const phoneDigits = (form.ownerPhone || "").replace(/\D/g, "");
  const phoneInvalid =
    phoneDigits.length > 0 && !(phoneDigits.length === 10 || (phoneDigits.length === 12 && phoneDigits.startsWith("91")));

  return (
    <form onSubmit={handleSubmit} className="pb-28">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
          <FormSection title="Vehicle details" description="How the vehicle appears across trips, diesel and payments.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg" className={labelCls}>
                  Registration number
                  <Required />
                </label>
                <input
                  id="reg"
                  required
                  value={form.registrationNumber || ""}
                  onChange={(e) => update("registrationNumber", e.target.value.toUpperCase())}
                  className={cx(inputCls, "font-display font-semibold tracking-[0.06em]")}
                  placeholder="e.g. KA01AB1234"
                  autoCapitalize="characters"
                />
                {form.registrationNumber ? (
                  <p className={cx(hintCls, "flex items-center gap-2")}>
                    Shown as <Plate reg={form.registrationNumber} size="sm" />
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="model" className={labelCls}>
                  Model
                </label>
                <input
                  id="model"
                  value={form.model || ""}
                  onChange={(e) => update("model", e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Tata 1613"
                />
              </div>
            </div>

            <div>
              <p className={labelCls}>
                Type
                <Required />
              </p>
              <ChipGroup
                label="Vehicle type"
                value={form.type}
                onChange={(v) => update("type", v)}
                options={TYPES.map((t) => ({ value: t, label: t }))}
              />
            </div>

            <div>
              <p className={labelCls}>Status</p>
              <SegmentedControl<VehicleStatus>
                label="Vehicle status"
                value={form.status}
                onChange={(v) => update("status", v)}
                options={[
                  { value: "active", label: "Active", activeClassName: "text-status-success" },
                  { value: "maintenance", label: "Maintenance", activeClassName: "text-status-warning" },
                  { value: "inactive", label: "Inactive", activeClassName: "text-status-neutral" },
                ]}
              />
            </div>
          </FormSection>

          <FormSection title="Owner" description="Used to settle payments for this vehicle.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="owner-name" className={labelCls}>
                  Owner name
                </label>
                <input
                  id="owner-name"
                  value={form.ownerName || ""}
                  onChange={(e) => update("ownerName", e.target.value)}
                  className={inputCls}
                  placeholder="e.g. Ramesh Kumar"
                />
              </div>
              <div>
                <label htmlFor="owner-phone" className={labelCls}>
                  Owner phone
                </label>
                <div className="flex">
                  <span className="flex min-h-11 items-center rounded-l-[10px] border border-r-0 border-border-strong bg-surface-sunken px-3 text-sm text-foreground-body">
                    +91
                  </span>
                  <input
                    id="owner-phone"
                    type="tel"
                    inputMode="numeric"
                    value={form.ownerPhone || ""}
                    onChange={(e) => update("ownerPhone", e.target.value)}
                    aria-invalid={phoneInvalid}
                    className={cx(inputCls, "rounded-l-none", phoneInvalid && "border-status-danger")}
                    placeholder="98765 43210"
                  />
                </div>
                {phoneInvalid && <p className="mt-1.5 text-xs text-status-danger">Enter a 10-digit mobile number</p>}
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
                placeholder="Insurance dates, preferred payment method…"
              />
            </div>
          </FormSection>

          {isEdit && (
            <DangerZone
              title="Danger zone"
              description="Deleting removes this vehicle. Its trips and payments stay but lose the link."
              actionLabel="Delete vehicle"
              onAction={() => setConfirmDelete(true)}
            />
          )}
        </div>

        <aside className="flex flex-[1_1_280px] flex-col gap-4">
          {vehicleId && <VehicleActivityCard vehicleId={vehicleId} />}
          <section className="rounded-[14px] bg-brand-50 px-4 py-4 text-[13px] leading-relaxed text-brand-900">
            <strong>Tip:</strong> set the status to Maintenance when a truck goes to the workshop, and back to Active
            when it returns. The dashboard counts it as off the road meanwhile.
          </section>
        </aside>
      </div>

      <FormActionBar
        cancelHref="/vehicles"
        saving={saving}
        dirty={dirty}
        submitLabel={isEdit ? "Save changes" : "Create vehicle"}
      />

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${formatPlate(form.registrationNumber)}?`}
        description="Its trips, diesel and payment entries stay but lose the link. This cannot be undone."
        confirmLabel="Delete vehicle"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}

function VehicleActivityCard({ vehicleId }: { vehicleId: string }) {
  const [a, setA] = useState<VehicleActivity | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/v1/vehicles/activity?vehicleId=${encodeURIComponent(vehicleId)}`, { credentials: "include" })
      .then((r) => r.json())
      .then((payload) => {
        if (alive && payload?.success) setA(payload.data.byVehicle[vehicleId] ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [vehicleId]);

  const row = (label: string, value: React.ReactNode, accent?: boolean) => (
    <div className="flex justify-between text-sm">
      <span className="text-foreground-muted">{label}</span>
      <span className={cx("font-display font-semibold tabular", accent ? "text-brand-800" : "text-foreground-heading")}>
        {a ? value : "…"}
      </span>
    </div>
  );

  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-border bg-surface-card p-5">
      <h2 className="font-display text-[17px] font-semibold text-foreground-heading">This month</h2>
      {row("Trips", a?.trips ?? 0)}
      {row("Tonnage", `${formatNumber(a?.tons)} t · ${formatINR(a?.tonnageAmount)}`)}
      {row("Diesel", `${formatNumber(a?.litres)} L · ${formatINR(a?.dieselCost)}`)}
      <div className="border-t border-surface pt-3">{row("Pending to owner", formatINR(a?.pendingAmount), true)}</div>
      <Link href="/payments" className="text-[13px] font-semibold text-primary hover:text-primary-hover">
        See payments →
      </Link>
    </section>
  );
}
