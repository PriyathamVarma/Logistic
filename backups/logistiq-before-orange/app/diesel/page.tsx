"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, Fuel, Pencil, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import { cardCls, inputCls, primaryBtnCls } from "@/shared/lib/styles";
import { formatCurrency } from "@/shared/lib/utils";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IDiesel } from "@/shared/interfaces/mongodb/diesel/diesel";

export default function DieselPage() {
  const { vehicles, labelFor } = useVehicleOptions();
  const [items, setItems] = useState<IDiesel[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState("");

  const fetchDiesel = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (vehicleId) params.set("vehicleId", vehicleId);
      const res = await fetch(`/api/v1/diesel?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load diesel records");
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    fetchDiesel();
  }, [fetchDiesel]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this diesel record? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/diesel/${id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Diesel record deleted");
      fetchDiesel();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete diesel record");
    }
  };

  const totalLitres = items.reduce((sum, d) => sum + (d.litres || 0), 0);
  const totalCost = items.reduce((sum, d) => sum + (d.cost || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Diesel</h1>
          <p className="text-sm text-foreground-muted">
            Track fuel consumption and refills per vehicle.
          </p>
        </div>
        <Link href="/diesel/new" className={`${primaryBtnCls} inline-flex items-center gap-2`}>
          <Plus className="h-4 w-4" /> Add Entry
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Entries" value={items.length} icon={Fuel} />
        <StatCard label="Total Litres" value={`${totalLitres.toFixed(1)} L`} />
        <StatCard label="Total Cost" value={formatCurrency(totalCost)} />
      </div>

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap gap-3">
          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className={`${inputCls} sm:w-64`}
          >
            <option value="">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">
            No diesel records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-foreground-muted">
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Vehicle</th>
                  <th className="pb-2 font-medium">Litres</th>
                  <th className="pb-2 font-medium">Cost</th>
                  <th className="pb-2 font-medium">Odometer</th>
                  <th className="pb-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d._id} className="border-b border-border last:border-0">
                    <td className="py-3 text-foreground-body">
                      {new Date(d.date).toLocaleDateString()}
                    </td>
                    <td className="py-3 font-medium text-foreground-heading">
                      {labelFor(d.vehicleId)}
                    </td>
                    <td className="py-3 text-foreground-body">
                      {d.litres !== undefined ? `${d.litres} L` : "—"}
                    </td>
                    <td className="py-3 text-foreground-body">{d.cost ?? "—"}</td>
                    <td className="py-3 text-foreground-body">{d.odometerReading ?? "—"}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/diesel/${d._id}`}
                          className="rounded-lg p-2 transition hover:bg-surface"
                        >
                          <Pencil className="h-4 w-4 text-foreground-muted" />
                        </Link>
                        <button
                          onClick={() => handleDelete(d._id!)}
                          className="rounded-lg p-2 transition hover:bg-status-danger-surface"
                        >
                          <Trash2 className="h-4 w-4 text-status-danger" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
