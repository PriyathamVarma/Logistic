"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IDiesel } from "@/shared/interfaces/mongodb/diesel/diesel";

interface DieselFormProps {
  initialValues?: Partial<IDiesel>;
  recordId?: string;
}

function toDateInputValue(date?: Date | string) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

const emptyForm: Partial<IDiesel> = {
  vehicleId: "",
  date: undefined,
  litres: undefined,
  cost: undefined,
  odometerReading: undefined,
  notes: "",
};

export default function DieselForm({ initialValues, recordId }: DieselFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const [form, setForm] = useState<Partial<IDiesel>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(recordId);

  const update = <K extends keyof IDiesel>(key: K, value: IDiesel[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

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
    if (!confirm("Delete this diesel record? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/diesel/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Diesel record deleted");
      router.push("/diesel");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete diesel record");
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
            onChange={(e) => update("vehicleId", e.target.value as any)}
            className={inputCls}
          >
            <option value="" disabled>
              {loadingVehicles ? "Loading vehicles..." : "Select a vehicle"}
            </option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber}
              </option>
            ))}
          </select>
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
            Litres <span className="text-foreground-muted">(optional)</span>
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.litres ?? ""}
            onChange={(e) => update("litres", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 45"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Cost
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.cost ?? ""}
            onChange={(e) => update("cost", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 4200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Odometer Reading <span className="text-foreground-muted">(optional)</span>
          </label>
          <input
            type="number"
            min={0}
            value={form.odometerReading ?? ""}
            onChange={(e) => update("odometerReading", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 84210"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Notes</label>
          <textarea
            value={form.notes || ""}
            onChange={(e) => update("notes", e.target.value as any)}
            className={inputCls}
            rows={3}
            placeholder="Any additional notes about this refill..."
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
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Diesel Record"}
          </button>
        </div>
      </div>
    </form>
  );
}
