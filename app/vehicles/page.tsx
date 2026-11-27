"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Plus, Search, Truck, Pencil, Trash2, Phone } from "lucide-react";
import StatusBadge from "@/shared/components/molecules/StatusBadge";
import { ConfirmDialog, EmptyState, FilterTabs, PageHeader, Plate, SkeletonRows } from "@/shared/components/molecules/ui";
import {
  iconBtnCls,
  inputCls,
  primaryBtnCls,
  secondaryBtnCls,
  smallBtnCls,
  tableCardCls,
  tdCls,
  thCls,
} from "@/shared/lib/styles";
import { formatPlate } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import type { IVehicle } from "@/shared/interfaces/mongodb/vehicles/vehicle";
import type { VehicleActivity } from "@/shared/interfaces/mongodb/vehicles/activity";

type StatusFilter = "all" | "active" | "maintenance" | "inactive";
const PAGE_SIZE = 10;

export default function VehiclesPage() {
  const router = useRouter();
  const [items, setItems] = useState<IVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<IVehicle | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [activity, setActivity] = useState<Record<string, VehicleActivity> | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/v1/vehicles/activity", { credentials: "include" })
      .then((r) => r.json())
      .then((payload) => {
        if (alive && payload?.success) setActivity(payload.data.byVehicle);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const tripsFor = (id?: string) => (id && activity ? activity[id]?.trips ?? 0 : null);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "500" });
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
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchVehicles, 200);
    return () => clearTimeout(t);
  }, [fetchVehicles]);

  useEffect(() => setPage(1), [status, search]);

  const handleDelete = async () => {
    if (!toDelete?._id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/v1/vehicles/${toDelete._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Vehicle deleted");
      setToDelete(null);
      fetchVehicles();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete vehicle");
    } finally {
      setDeleting(false);
    }
  };

  const counts = useMemo(() => {
    const c = { all: items.length, active: 0, maintenance: 0, inactive: 0 };
    items.forEach((v) => {
      const s = (v.status || "active") as Exclude<StatusFilter, "all">;
      c[s] += 1;
    });
    return c;
  }, [items]);

  const filtered = status === "all" ? items : items.filter((v) => (v.status || "active") === status);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, filtered.length);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Vehicles"
        description="Manage your fleet and track vehicle status."
        actions={
          <Link href="/vehicles/new" className={primaryBtnCls}>
            <Plus className="h-4 w-4" /> Add vehicle
          </Link>
        }
      />

      <section className={tableCardCls}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <FilterTabs
            label="Filter by status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All", count: counts.all },
              { value: "active", label: "Active", count: counts.active },
              { value: "maintenance", label: "Maintenance", count: counts.maintenance },
              { value: "inactive", label: "Inactive", count: counts.inactive },
            ]}
          />
          <div className="relative w-full sm:max-w-[360px] sm:flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <label htmlFor="vehicle-search" className="sr-only">
              Search vehicles
            </label>
            <input
              id="vehicle-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reg. number or owner"
              className={cx(inputCls, "pl-10")}
            />
          </div>
        </div>

        {loading ? (
          <SkeletonRows />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Truck}
            title={items.length === 0 && !search ? "No vehicles yet" : "No vehicles match"}
            description={
              items.length === 0 && !search
                ? "Add your first vehicle to start logging trips and diesel."
                : "Try another status or search term."
            }
            action={
              items.length === 0 && !search ? (
                <Link href="/vehicles/new" className={primaryBtnCls}>
                  <Plus className="h-4 w-4" /> Add vehicle
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            {/* Cards on phones */}
            <ul className="flex flex-col gap-2.5 px-4 pb-4 md:hidden">
              {pageItems.map((v) => (
                <li key={v._id}>
                  <Link
                    href={`/vehicles/${v._id}`}
                    className="flex flex-col gap-2.5 rounded-[14px] border border-border p-3.5 hover:border-brand-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Plate reg={v.registrationNumber} />
                      <StatusBadge status={v.status || "active"} />
                    </div>
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground-heading">{v.ownerName || "No owner recorded"}</p>
                        <p className="mt-0.5 text-xs text-foreground-muted">
                          {[v.model, v.type].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {tripsFor(v._id) !== null && (
                        <div className="text-right">
                          <p className="font-display text-base font-semibold tabular text-foreground-heading">{tripsFor(v._id)}</p>
                          <p className="text-[11px] text-foreground-muted">trips this month</p>
                        </div>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {/* Table on larger screens */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className={thCls}>Vehicle</th>
                    <th className={thCls}>Type</th>
                    <th className={thCls}>Owner</th>
                    <th className={thCls}>Status</th>
                    <th className={cx(thCls, "text-right")}>Trips this month</th>
                    <th className={cx(thCls, "text-right")}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((v) => (
                    <tr
                      key={v._id}
                      onClick={() => router.push(`/vehicles/${v._id}`)}
                      className="cursor-pointer transition hover:bg-brand-50/50"
                    >
                      <td className={tdCls}>
                        <div className="flex flex-col items-start gap-1">
                          <Link
                            href={`/vehicles/${v._id}`}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${formatPlate(v.registrationNumber)}`}
                          >
                            <Plate reg={v.registrationNumber} />
                          </Link>
                          {v.model && <span className="text-xs text-foreground-muted">{v.model}</span>}
                        </div>
                      </td>
                      <td className={tdCls}>{v.type}</td>
                      <td className={tdCls}>
                        <div className="font-medium text-foreground-heading">{v.ownerName || "—"}</div>
                        {v.ownerPhone && (
                          <a
                            href={`tel:${v.ownerPhone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
                          >
                            <Phone className="h-3 w-3" /> {v.ownerPhone}
                          </a>
                        )}
                      </td>
                      <td className={tdCls}>
                        <StatusBadge status={v.status || "active"} />
                      </td>
                      <td className={cx(tdCls, "text-right font-display font-semibold tabular text-foreground-heading")}>
                        {tripsFor(v._id) ?? "—"}
                      </td>
                      <td className={cx(tdCls, "text-right")}>
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/vehicles/${v._id}`}
                            onClick={(e) => e.stopPropagation()}
                            className={iconBtnCls}
                            aria-label={`Edit ${formatPlate(v.registrationNumber)}`}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setToDelete(v);
                            }}
                            className={cx(iconBtnCls, "hover:bg-status-danger-surface hover:text-status-danger")}
                            aria-label={`Delete ${formatPlate(v.registrationNumber)}`}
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

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3.5 text-[13px] text-foreground-body">
              <span>
                Showing {from}–{to} of {filtered.length} vehicles
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  className={cx(secondaryBtnCls, smallBtnCls)}
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className={cx(secondaryBtnCls, smallBtnCls)}
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete ${formatPlate(toDelete?.registrationNumber)}?`}
        description="This removes the vehicle. Its trips, diesel and payment entries stay but lose the link. This cannot be undone."
        confirmLabel="Delete vehicle"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
