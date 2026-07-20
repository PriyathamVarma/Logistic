"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { cardCls, inputCls, primaryBtnCls, saveBtnBarCls, dangerBtnCls } from "@/shared/lib/styles";
import type { IVehicle } from "@/shared/interfaces/mongodb/vehicles/vehicle";

interface VehicleFormProps {
  initialValues?: Partial<IVehicle>;
  vehicleId?: string;
}

const emptyForm: Partial<IVehicle> = {
  registrationNumber: "",
  type: "Truck",
  capacityTons: undefined,
  model: "",
  status: "active",
  ownership: "owned",
  driverName: "",
  driverPhone: "",
  notes: "",
};

export default function VehicleForm({ initialValues, vehicleId }: VehicleFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<Partial<IVehicle>>({ ...emptyForm, ...initialValues });
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(vehicleId);

  const update = <K extends keyof IVehicle>(key: K, value: IVehicle[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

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
    if (!confirm("Delete this vehicle? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/vehicles/${vehicleId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Vehicle deleted");
      router.push("/vehicles");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete vehicle");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-24">
      <div className={`${cardCls} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Registration Number
          </label>
          <input
            required
            value={form.registrationNumber || ""}
            onChange={(e) => update("registrationNumber", e.target.value.toUpperCase() as any)}
            className={inputCls}
            placeholder="e.g. KA01AB1234"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Type</label>
          <select
            value={form.type}
            onChange={(e) => update("type", e.target.value as any)}
            className={inputCls}
          >
            <option value="Truck">Truck</option>
            <option value="Trailer">Trailer</option>
            <option value="Van">Van</option>
            <option value="Tanker">Tanker</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Capacity (tons)
          </label>
          <input
            required
            type="number"
            min={0}
            step="0.1"
            value={form.capacityTons ?? ""}
            onChange={(e) => update("capacityTons", Number(e.target.value) as any)}
            className={inputCls}
            placeholder="e.g. 12"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Model</label>
          <input
            value={form.model || ""}
            onChange={(e) => update("model", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Tata 1613"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Status</label>
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as any)}
            className={inputCls}
          >
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Ownership</label>
          <select
            value={form.ownership}
            onChange={(e) => update("ownership", e.target.value as any)}
            className={inputCls}
          >
            <option value="owned">Owned</option>
            <option value="leased">Leased</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Driver Name
          </label>
          <input
            value={form.driverName || ""}
            onChange={(e) => update("driverName", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. Ramesh Kumar"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">
            Driver Phone
          </label>
          <input
            value={form.driverPhone || ""}
            onChange={(e) => update("driverPhone", e.target.value as any)}
            className={inputCls}
            placeholder="e.g. 9876543210"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-foreground-body">Notes</label>
          <textarea
            value={form.notes || ""}
            onChange={(e) => update("notes", e.target.value as any)}
            className={inputCls}
            rows={3}
            placeholder="Any additional notes about this vehicle..."
          />
        </div>
      </div>

      <div className={saveBtnBarCls}>
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          {isEdit ? (
            <button type="button" onClick={handleDelete} className={`${dangerBtnCls} inline-flex items-center gap-2`}>
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          ) : (
            <span />
          )}
          <button type="submit" disabled={saving} className={primaryBtnCls}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Vehicle"}
          </button>
        </div>
      </div>
    </form>
  );
}
