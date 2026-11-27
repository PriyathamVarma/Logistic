"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, Search, Weight, Pencil, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import { ConfirmDialog, EmptyState, PageHeader, Plate, SkeletonRows } from "@/shared/components/molecules/ui";
import { iconBtnCls, inputCls, numCls, primaryBtnCls, tableCardCls, tdCls, thCls } from "@/shared/lib/styles";
import { formatDate, formatINR, formatNumber } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import LogTripPanel from "./_components/LogTripPanel";
import { OPEN_LOG_TRIP_EVENT } from "@/shared/components/layouts/AppShellLayout";
import type { ITonnage } from "@/shared/interfaces/mongodb/tonnage/tonnage";

export default function TonnagePage() {
  const { vehicles, labelFor, loading: loadingVehicles } = useVehicleOptions();
  const [items, setItems] = useState<ITonnage[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState("");
  const [route, setRoute] = useState("");
  const [toDelete, setToDelete] = useState<ITonnage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  // /tonnage?log=1 (from the dashboard and the mobile quick-add) opens the panel straight away.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("log") === "1") {
      setPanelOpen(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
    const open = () => setPanelOpen(true);
    window.addEventListener(OPEN_LOG_TRIP_EVENT, open);
    return () => window.removeEventListener(OPEN_LOG_TRIP_EVENT, open);
  }, []);

  const fetchTonnage = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
      if (vehicleId) params.set("vehicleId", vehicleId);
      const res = await fetch(`/api/v1/tonnage?${params.toString()}`, { credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems(payload.data.items);
    } catch (err: any) {
      toast.error(err.message || "Failed to load tonnage records");
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    fetchTonnage();
  }, [fetchTonnage]);

  const handleDelete = async () => {
    if (!toDelete?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/tonnage/${toDelete._id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Trip deleted");
      setToDelete(null);
      fetchTonnage();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete tonnage record");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = route.trim().toLowerCase();
    if (!q) return items;
    return items.filter((t) =>
      `${t.origin ?? ""} ${t.destination ?? ""}`.toLowerCase().includes(q),
    );
  }, [items, route]);

  const totalTons = filtered.reduce((sum, t) => sum + (t.tons || 0), 0);
  const totalAmount = filtered.reduce((sum, t) => sum + (t.amount || 0), 0);
  const avgRate = totalTons > 0 ? totalAmount / totalTons : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Tonnage"
        description="Track load tonnage per trip and vehicle."
        actions={
          <button type="button" onClick={() => setPanelOpen(true)} className={primaryBtnCls}>
            <Plus className="h-4 w-4" /> Log trip
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Trips" value={filtered.length} icon={Weight} />
        <StatCard label="Tons hauled" value={`${formatNumber(totalTons)} t`} />
        <StatCard label="Amount" value={formatINR(totalAmount)} />
        <StatCard label="Avg rate" value={`${formatINR(avgRate)} /t`} />
      </div>

      <section className={tableCardCls}>
        <div className="flex flex-wrap gap-2.5 p-4">
          <div className="min-w-[200px] flex-1 sm:max-w-[280px]">
            <label htmlFor="tonnage-vehicle" className="sr-only">
              Vehicle
            </label>
            <select
              id="tonnage-vehicle"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className={inputCls}
            >
              <option value="">All vehicles</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.registrationNumber}
                  {v.ownerName ? ` · ${v.ownerName}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="relative min-w-[200px] flex-1 sm:max-w-[320px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <label htmlFor="tonnage-route" className="sr-only">
              Search route
            </label>
            <input
              id="tonnage-route"
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              placeholder="Search origin or destination"
              className={cx(inputCls, "pl-10")}
            />
          </div>
        </div>

        {loading ? (
          <SkeletonRows />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Weight}
            title="No trips found"
            description={items.length === 0 ? "Log your first trip to see tonnage and earnings." : "Try a different vehicle or route."}
            action={
              items.length === 0 ? (
                <button type="button" onClick={() => setPanelOpen(true)} className={primaryBtnCls}>
                  <Plus className="h-4 w-4" /> Log trip
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className={thCls}>Date</th>
                  <th className={thCls}>Vehicle</th>
                  <th className={thCls}>Route</th>
                  <th className={cx(thCls, "text-right")}>Tons</th>
                  <th className={cx(thCls, "text-right")}>Rate</th>
                  <th className={cx(thCls, "text-right")}>Amount</th>
                  <th className={thCls}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t._id} className="transition hover:bg-brand-50/50">
                    <td className={tdCls}>{formatDate(t.date)}</td>
                    <td className={tdCls}>
                      <Plate reg={labelFor(t.vehicleId)} />
                    </td>
                    <td className={tdCls}>
                      {t.origin || t.destination ? (
                        <>
                          <span className="font-medium text-foreground-heading">{t.origin || "—"}</span>
                          <span className="mx-1.5 text-primary" aria-label="to">
                            →
                          </span>
                          <span className="font-medium text-foreground-heading">{t.destination || "—"}</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className={cx(tdCls, numCls)}>{formatNumber(t.tons)} t</td>
                    <td className={cx(tdCls, numCls)}>{formatINR(t.rate)}</td>
                    <td className={cx(tdCls, numCls, "font-display font-semibold text-foreground-heading")}>
                      {formatINR(t.amount)}
                    </td>
                    <td className={cx(tdCls, "text-right")}>
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/tonnage/${t._id}`} className={iconBtnCls} aria-label="Edit trip" title="Edit">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(t)}
                          className={cx(iconBtnCls, "hover:bg-status-danger-surface hover:text-status-danger")}
                          aria-label="Delete trip"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-surface-sunken">
                  <td className={cx(tdCls, "border-0 font-semibold text-foreground-heading")} colSpan={3}>
                    Total ({filtered.length} trips)
                  </td>
                  <td className={cx(tdCls, numCls, "border-0 font-semibold text-foreground-heading")}>
                    {formatNumber(totalTons)} t
                  </td>
                  <td className={cx(tdCls, "border-0")} />
                  <td className={cx(tdCls, numCls, "border-0 font-display font-bold text-brand-800")}>
                    {formatINR(totalAmount)}
                  </td>
                  <td className={cx(tdCls, "border-0")} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <LogTripPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSaved={fetchTonnage}
        vehicles={vehicles}
        loadingVehicles={loadingVehicles}
      />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this trip?"
        description={
          toDelete
            ? `${formatDate(toDelete.date)} · ${formatNumber(toDelete.tons)} t · ${formatINR(toDelete.amount)}. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete trip"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
