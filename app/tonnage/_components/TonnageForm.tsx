"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { ITonnage } from "@/shared/interfaces/mongodb/tonnage/tonnage";

interface TonnageFormProps {
  initialValues?: Partial<ITonnage>;
  recordId?: string;
}

function toDateInputValue(date?: Date | string) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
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

export default function TonnageForm({ initialValues, recordId }: TonnageFormProps) {
  const router = useRouter();
  const { vehicles, loading: loadingVehicles } = useVehicleOptions();
  const [form, setForm] = useState<Partial<ITonnage>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(recordId);

  const update = <K extends keyof ITonnage>(key: K, value: ITonnage[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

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
    if (!confirm("Delete this tonnage record? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/tonnage/${recordId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Tonnage record deleted");
      router.push("/tonnage");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete tonnage record");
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
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Tons</label>
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.tons ?? ""}
            onChange={(e) => update("tons", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 8.5"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Rate (per ton)
          </label>
          <input
            required
            type="number"
            min={0}
            step="0.01"
            value={form.rate ?? ""}
            onChange={(e) => update("rate", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 1200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Amount</label>
          <input
            readOnly
            disabled
            value={computedAmount.toFixed(2)}
            className={`${inputCls} cursor-not-allowed opacity-70`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Origin</label>
          <input
            value={form.origin || ""}
            onChange={(e) => update("origin", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Warehouse A"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Destination
          </label>
          <input
            value={form.destination || ""}
            onChange={(e) => update("destination", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Client Site B"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Notes</label>
          <textarea
            value={form.notes || ""}
            onChange={(e) => update("notes", e.target.value as any)}
            className={inputCls}
            rows={3}
            placeholder="Any additional notes about this trip..."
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
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Tonnage Record"}
          </button>
        </div>
      </div>
    </form>
  );
}
