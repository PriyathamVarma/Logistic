"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, Search, Truck as TruckIcon, Pencil, Trash2 } from "lucide-react";
import StatusBadge from "@/shared/components/molecules/StatusBadge";
import StatCard from "@/shared/components/molecules/StatCard";
import { cardCls, inputCls, primaryBtnCls } from "@/shared/lib/styles";
import type { IVehicle } from "@/shared/interfaces/mongodb/vehicles/vehicle";

export default function VehiclesPage() {
  const [items, setItems] = useState<IVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const res = await fetch(`/api/v1/vehicles?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(fetchVehicles, 200);
    return () => clearTimeout(t);
  }, [fetchVehicles]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this vehicle? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/v1/vehicles/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Vehicle deleted");
      fetchVehicles();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete vehicle");
    }
  };

  const activeCount = items.filter((v) => v.status === "active").length;
  const totalCapacity = items.reduce((sum, v) => sum + (v.capacityTons || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground-heading">Vehicles</h1>
          <p className="text-sm text-foreground-muted">
            Manage your fleet and track vehicle status.
          </p>
        </div>
        <Link href="/vehicles/new" className={`${primaryBtnCls} inline-flex items-center gap-2`}>
          <Plus className="h-4 w-4" /> Add Vehicle
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Vehicles" value={items.length} icon={TruckIcon} />
        <StatCard label="Active" value={activeCount} />
        <StatCard label="Total Capacity" value={`${totalCapacity} t`} />
      </div>

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by reg. number or driver..."
              className={`${inputCls} pl-9`}
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${inputCls} sm:w-48`}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">No vehicles found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-foreground-muted">
                  <th className="pb-2 font-medium">Registration</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium">Capacity</th>
                  <th className="pb-2 font-medium">Driver</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((v) => (
                  <tr key={v._id} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium text-foreground-heading">
                      {v.registrationNumber}
                    </td>
                    <td className="py-3 text-foreground-body">{v.type}</td>
                    <td className="py-3 text-foreground-body">{v.capacityTons} t</td>
                    <td className="py-3 text-foreground-body">{v.driverName || "—"}</td>
                    <td className="py-3">
                      <StatusBadge status={v.status || "active"} />
                    </td>
                    <td className="py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/vehicles/${v._id}`}
                          className="rounded-lg p-2 transition hover:bg-surface"
                        >
                          <Pencil className="h-4 w-4 text-foreground-muted" />
                        </Link>
                        <button
                          onClick={() => handleDelete(v._id!)}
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
