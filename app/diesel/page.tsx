"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AlertTriangle, Check, Fuel, Pencil, Plus, Trash2 } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import { ConfirmDialog, EmptyState, PageHeader, Plate, SkeletonRows } from "@/shared/components/molecules/ui";
import {
  cardCls,
  iconBtnCls,
  inputCls,
  numCls,
  primaryBtnCls,
  sectionTitleCls,
  tableCardCls,
  tdCls,
  thCls,
} from "@/shared/lib/styles";
import { formatDate, formatINR, formatNumber, formatPlate } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import { useVehicleOptions } from "@/shared/hooks/useVehicleOptions";
import type { IDiesel } from "@/shared/interfaces/mongodb/diesel/diesel";

/** A fill-up is flagged when its mileage is this far below the vehicle's own average. */
const LOW_MILEAGE_RATIO = 0.75;

interface Enriched extends IDiesel {
  pricePerLitre?: number;
  kmPerLitre?: number;
  lowMileage?: boolean;
  vehicleAvg?: number;
}

/**
 * km/L for a fill-up = distance since the vehicle's previous odometer reading / litres filled now.
 * Needs at least two readings for that vehicle.
 */
function enrich(items: IDiesel[]): Enriched[] {
  const byVehicle = new Map<string, IDiesel[]>();
  items.forEach((d) => {
    if (d.odometerReading == null) return;
    const list = byVehicle.get(d.vehicleId) ?? [];
    list.push(d);
    byVehicle.set(d.vehicleId, list);
  });

  const mileage = new Map<string, number>();
  const avgByVehicle = new Map<string, number>();
  byVehicle.forEach((list, vehicleId) => {
    const sorted = [...list].sort((a, b) => (a.odometerReading ?? 0) - (b.odometerReading ?? 0));
    const values: number[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const km = (sorted[i].odometerReading ?? 0) - (sorted[i - 1].odometerReading ?? 0);
      const litres = sorted[i].litres ?? 0;
      if (km > 0 && litres > 0) {
        const kmpl = km / litres;
        mileage.set(sorted[i]._id!, kmpl);
        values.push(kmpl);
      }
    }
    if (values.length) avgByVehicle.set(vehicleId, values.reduce((a, b) => a + b, 0) / values.length);
  });

  return items.map((d) => {
    const kmpl = d._id ? mileage.get(d._id) : undefined;
    const avg = avgByVehicle.get(d.vehicleId);
    return {
      ...d,
      pricePerLitre: d.litres && d.cost ? d.cost / d.litres : undefined,
      kmPerLitre: kmpl,
      vehicleAvg: avg,
      lowMileage: kmpl !== undefined && avg !== undefined && kmpl < avg * LOW_MILEAGE_RATIO,
    };
  });
}

export default function DieselPage() {
  const { vehicles, labelFor } = useVehicleOptions();
  const [items, setItems] = useState<IDiesel[]>([]);
  const [loading, setLoading] = useState(true);
  const [vehicleId, setVehicleId] = useState("");
  const [toDelete, setToDelete] = useState<IDiesel | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editingLitresId, setEditingLitresId] = useState<string | null>(null);
  const [litresDraft, setLitresDraft] = useState("");
  const [savingLitres, setSavingLitres] = useState(false);

  const fetchDiesel = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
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

  const startLitresEdit = (record: IDiesel) => {
    setEditingLitresId(record._id || null);
    setLitresDraft(record.litres == null ? "" : String(record.litres));
  };

  const saveLitres = async (id: string) => {
    const litres = Number(litresDraft);
    if (!Number.isFinite(litres) || litres <= 0) {
      toast.error("Enter a litres value greater than zero");
      return;
    }
    setSavingLitres(true);
    try {
      const res = await fetch(`/api/v1/diesel/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ litres }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      setItems((current) => current.map((record) => (record._id === id ? { ...record, litres } : record)));
      setEditingLitresId(null);
      setLitresDraft("");
      toast.success("Litres updated");
    } catch (err: any) {
      toast.error(err.message || "Failed to update litres");
    } finally {
      setSavingLitres(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/diesel/${toDelete._id}`, { method: "DELETE", credentials: "include" });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Fill-up deleted");
      setToDelete(null);
      fetchDiesel();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete diesel record");
    } finally {
      setDeleting(false);
    }
  };

  const rows = useMemo(() => enrich(items), [items]);
  const totalLitres = items.reduce((sum, d) => sum + (d.litres || 0), 0);
  const totalCost = items.reduce((sum, d) => sum + (d.cost || 0), 0);
  const mileageValues = rows.map((r) => r.kmPerLitre).filter((v): v is number => v !== undefined);
  const fleetMileage = mileageValues.length
    ? mileageValues.reduce((a, b) => a + b, 0) / mileageValues.length
    : undefined;

  const topConsumers = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((d) => map.set(d.vehicleId, (map.get(d.vehicleId) ?? 0) + (d.litres || 0)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [items]);
  const maxLitres = topConsumers[0]?.[1] ?? 0;
  const latestLow = rows.find((r) => r.lowMileage);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Diesel"
        description="Fuel refills, prices and mileage per vehicle."
        actions={
          <Link href="/diesel/new" className={primaryBtnCls}>
            <Plus className="h-4 w-4" /> Add fill-up
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Litres" value={`${formatNumber(totalLitres)} L`} icon={Fuel} />
        <StatCard label="Spend" value={formatINR(totalCost)} />
        <StatCard
          label="Avg price"
          value={totalLitres > 0 ? `${formatINR(totalCost / totalLitres, true)} /L` : "—"}
        />
        <StatCard
          label="Fleet mileage"
          value={fleetMileage !== undefined ? `${fleetMileage.toFixed(1)} km/L` : "—"}
          hint={fleetMileage === undefined ? "Needs two odometer readings per vehicle" : undefined}
        />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <section className={cx(tableCardCls, "min-w-0 flex-[999_1_560px]")}>
          <div className="flex flex-wrap gap-2.5 p-4">
            <div className="min-w-[200px] flex-1 sm:max-w-[280px]">
              <label htmlFor="diesel-vehicle" className="sr-only">
                Vehicle
              </label>
              <select
                id="diesel-vehicle"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                className={inputCls}
              >
                <option value="">All vehicles</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <SkeletonRows />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={Fuel}
              title="No fill-ups yet"
              description="Add diesel entries with odometer readings to see mileage."
              action={
                <Link href="/diesel/new" className={primaryBtnCls}>
                  <Plus className="h-4 w-4" /> Add fill-up
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className={thCls}>Date</th>
                    <th className={thCls}>Vehicle</th>
                    <th className={cx(thCls, "text-right")}>Litres</th>
                    <th className={cx(thCls, "text-right")}>Cost</th>
                    <th className={cx(thCls, "text-right")}>₹ / L</th>
                    <th className={cx(thCls, "text-right")}>Odometer</th>
                    <th className={cx(thCls, "text-right")}>Mileage</th>
                    <th className={thCls}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => (
                    <tr key={d._id} className={cx("transition hover:bg-brand-50/50", d.lowMileage && "bg-yellow-50/60")}>
                      <td className={tdCls}>{formatDate(d.date)}</td>
                      <td className={tdCls}>
                        <Plate reg={labelFor(d.vehicleId)} />
                      </td>
                      <td className={cx(tdCls, numCls)}>
                        {d.litres != null ? (
                          `${formatNumber(d.litres)} L`
                        ) : editingLitresId === d._id ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <input
                              autoFocus
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={litresDraft}
                              onChange={(e) => setLitresDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveLitres(d._id!);
                                if (e.key === "Escape") setEditingLitresId(null);
                              }}
                              className={cx(inputCls, "w-24 px-2 py-1 text-right")}
                              aria-label="Litres"
                            />
                            <button
                              type="button"
                              onClick={() => saveLitres(d._id!)}
                              disabled={savingLitres}
                              className={cx(iconBtnCls, "text-status-success")}
                              aria-label="Save litres"
                              title="Save litres"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startLitresEdit(d)}
                            className="rounded-md px-2 py-1 text-xs font-semibold text-primary hover:bg-brand-50"
                          >
                            Add litres
                          </button>
                        )}
                      </td>
                      <td className={cx(tdCls, numCls, "font-display font-semibold text-foreground-heading")}>
                        {d.cost != null ? formatINR(d.cost) : "—"}
                      </td>
                      <td className={cx(tdCls, numCls)}>
                        {d.pricePerLitre !== undefined ? formatINR(d.pricePerLitre, true) : "—"}
                      </td>
                      <td className={cx(tdCls, numCls)}>
                        {d.odometerReading != null ? `${formatNumber(d.odometerReading)} km` : "—"}
                      </td>
                      <td className={cx(tdCls, numCls)}>
                        {d.kmPerLitre === undefined ? (
                          "—"
                        ) : d.lowMileage ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-full bg-status-warning-surface px-2 py-0.5 font-semibold text-status-warning"
                            title={`Below this vehicle's average of ${d.vehicleAvg?.toFixed(1)} km/L`}
                          >
                            {d.kmPerLitre.toFixed(1)} km/L ▼
                          </span>
                        ) : (
                          `${d.kmPerLitre.toFixed(1)} km/L`
                        )}
                      </td>
                      <td className={cx(tdCls, "text-right")}>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/diesel/${d._id}`} className={iconBtnCls} aria-label="Edit fill-up" title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setToDelete(d)}
                            className={cx(iconBtnCls, "hover:bg-status-danger-surface hover:text-status-danger")}
                            aria-label="Delete fill-up"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="flex flex-[1_1_300px] flex-col gap-4">
          <section className={cx(cardCls, "flex flex-col gap-3.5")}>
            <h2 className={sectionTitleCls}>Top consumers</h2>
            {topConsumers.length === 0 ? (
              <p className="text-sm text-foreground-muted">No fill-ups yet.</p>
            ) : (
              topConsumers.map(([id, litres]) => (
                <div key={id} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-semibold text-foreground-heading">{formatPlate(labelFor(id))}</span>
                    <span className="tabular text-foreground-body">{formatNumber(litres)} L</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${maxLitres ? Math.round((litres / maxLitres) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </section>
          {latestLow && (
            <section className="flex gap-2.5 rounded-[14px] bg-status-warning-surface px-4 py-4 text-[13px] leading-relaxed text-yellow-900">
              <AlertTriangle className="mt-0.5 h-[18px] w-[18px] shrink-0" />
              <span>
                <strong>{formatPlate(labelFor(latestLow.vehicleId))}</strong> did {latestLow.kmPerLitre?.toFixed(1)} km/L on{" "}
                {formatDate(latestLow.date)}, below its usual {latestLow.vehicleAvg?.toFixed(1)}. Worth a check.
              </span>
            </section>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this fill-up?"
        description={
          toDelete
            ? `${formatDate(toDelete.date)} · ${formatNumber(toDelete.litres)} L · ${formatINR(toDelete.cost)}. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete fill-up"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
