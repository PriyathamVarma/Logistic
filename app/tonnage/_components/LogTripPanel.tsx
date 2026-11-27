"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { Required } from "@/shared/components/molecules/ui";
import { iconBtnCls, inputCls, labelCls, primaryBtnCls, secondaryBtnCls } from "@/shared/lib/styles";
import { formatINR, formatNumber, toDateInputValue } from "@/shared/lib/format";
import { cx } from "@/shared/lib/utils";
import type { VehicleOption } from "@/shared/hooks/useVehicleOptions";

interface TripDraft {
  vehicleId: string;
  date: string;
  tons: string;
  rate: string;
  origin: string;
  destination: string;
  notes: string;
}

const blank = (): TripDraft => ({
  vehicleId: "",
  date: toDateInputValue(new Date()),
  tons: "",
  rate: "",
  origin: "",
  destination: "",
  notes: "",
});

/** Side panel for logging a trip without leaving the Tonnage list. */
export default function LogTripPanel({
  open,
  onClose,
  onSaved,
  vehicles,
  loadingVehicles,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  vehicles: VehicleOption[];
  loadingVehicles: boolean;
}) {
  const [draft, setDraft] = useState<TripDraft>(blank);
  const [saving, setSaving] = useState(false);
  const addAnother = useRef(false);
  const firstFieldRef = useRef<HTMLSelectElement>(null);
  const tonsRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    firstFieldRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const set = <K extends keyof TripDraft>(key: K, value: TripDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const tons = Number(draft.tons) || 0;
  const rate = Number(draft.rate) || 0;
  const amount = tons * rate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/tonnage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          vehicleId: draft.vehicleId,
          date: draft.date,
          tons: Number(draft.tons),
          rate: Number(draft.rate),
          origin: draft.origin,
          destination: draft.destination,
          notes: draft.notes,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.success) throw new Error(payload.message);
      toast.success("Trip logged");
      onSaved();
      if (addAnother.current) {
        // Keep vehicle, date, rate and route: the next trip is usually a repeat.
        setDraft((d) => ({ ...d, tons: "", notes: "" }));
        tonsRef.current?.focus();
      } else {
        setDraft(blank());
        onClose();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to log trip");
    } finally {
      setSaving(false);
      addAnother.current = false;
    }
  };

  return (
    <div className="fixed inset-0 z-[55] flex justify-end">
      <div className="absolute inset-0 bg-stone-900/30" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="log-trip-title"
        className="relative flex h-full w-full max-w-[420px] flex-col gap-4 overflow-y-auto border-l border-border bg-surface-card px-6 py-7 shadow-[-12px_0_32px_rgba(28,25,23,0.08)]"
      >
        <div className="flex items-center justify-between">
          <h2 id="log-trip-title" className="font-display text-xl font-semibold text-foreground-heading">
            Log trip
          </h2>
          <button type="button" onClick={onClose} className={iconBtnCls} aria-label="Close">
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        <div>
          <label htmlFor="lt-vehicle" className={labelCls}>
            Vehicle
            <Required />
          </label>
          <select
            id="lt-vehicle"
            ref={firstFieldRef}
            required
            disabled={loadingVehicles}
            value={draft.vehicleId}
            onChange={(e) => set("vehicleId", e.target.value)}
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
          <label htmlFor="lt-date" className={labelCls}>
            Date
            <Required />
          </label>
          <input
            id="lt-date"
            type="date"
            required
            value={draft.date}
            onChange={(e) => set("date", e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="lt-tons" className={labelCls}>
              Tons
              <Required />
            </label>
            <input
              id="lt-tons"
              ref={tonsRef}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              required
              value={draft.tons}
              onChange={(e) => set("tons", e.target.value)}
              className={cx(inputCls, "tabular")}
              placeholder="8.5"
            />
          </div>
          <div>
            <label htmlFor="lt-rate" className={labelCls}>
              Rate per ton
              <Required />
            </label>
            <input
              id="lt-rate"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              required
              value={draft.rate}
              onChange={(e) => set("rate", e.target.value)}
              className={cx(inputCls, "tabular")}
              placeholder="1200"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3.5">
          <span className="text-[13px] text-brand-800">
            Amount · {formatNumber(tons)} t × {formatINR(rate)}
          </span>
          <span className="whitespace-nowrap font-display text-[22px] font-bold tabular text-brand-900">{formatINR(amount)}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="lt-origin" className={labelCls}>
              Origin
            </label>
            <input id="lt-origin" value={draft.origin} onChange={(e) => set("origin", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="lt-destination" className={labelCls}>
              Destination
            </label>
            <input
              id="lt-destination"
              value={draft.destination}
              onChange={(e) => set("destination", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label htmlFor="lt-notes" className={labelCls}>
            Notes
          </label>
          <textarea
            id="lt-notes"
            rows={2}
            value={draft.notes}
            onChange={(e) => set("notes", e.target.value)}
            className={cx(inputCls, "resize-y")}
            placeholder="Optional"
          />
        </div>

        <div className="mt-auto flex gap-2.5 pt-2">
          <button
            type="submit"
            disabled={saving}
            onClick={() => (addAnother.current = true)}
            className={cx(secondaryBtnCls, "flex-1")}
          >
            Save &amp; add another
          </button>
          <button
            type="submit"
            disabled={saving}
            onClick={() => (addAnother.current = false)}
            className={cx(primaryBtnCls, "flex-1")}
          >
            {saving ? "Saving…" : "Save trip"}
          </button>
        </div>
      </form>
    </div>
  );
}
