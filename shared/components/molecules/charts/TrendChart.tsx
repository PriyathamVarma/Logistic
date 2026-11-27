"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR, formatNumber } from "@/shared/lib/format";

export interface TrendPoint {
  month: string;
  label: string;
  tonnageAmount: number;
  tons: number;
  dieselCost: number;
  litres: number;
}

const TONNAGE = "#ea580c";
const DIESEL = "#57534e";

function compactINR(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  if (n >= 1e3) return `₹${Math.round(n / 1e3)}k`;
  return `₹${n}`;
}

function TrendTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p: TrendPoint = payload[0].payload;
  return (
    <div className="rounded-xl border border-border bg-surface-card px-3.5 py-2.5 text-xs shadow-md">
      <p className="mb-1.5 font-semibold text-foreground-heading">{p.label}</p>
      <p className="flex items-center gap-2 text-foreground-body">
        <span className="h-2 w-2 rounded-sm" style={{ background: TONNAGE }} />
        Tonnage {formatINR(p.tonnageAmount)} · {formatNumber(p.tons)} t
      </p>
      <p className="mt-1 flex items-center gap-2 text-foreground-body">
        <span className="h-2 w-2 rounded-sm" style={{ background: DIESEL }} />
        Diesel {formatINR(p.dieselCost)} · {formatNumber(p.litres)} L
      </p>
    </div>
  );
}

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  const empty = data.every((d) => d.tonnageAmount === 0 && d.dieselCost === 0);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4 text-xs text-foreground-body">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: TONNAGE }} /> Tonnage revenue
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: DIESEL }} /> Diesel cost
        </span>
      </div>
      <div
        className="relative h-[220px]"
        role="img"
        aria-label={`Monthly tonnage revenue and diesel cost: ${data
          .map((d) => `${d.label} ${formatINR(d.tonnageAmount)} vs ${formatINR(d.dieselCost)}`)
          .join("; ")}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={4} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#f5f5f4" />
            <XAxis dataKey="label" axisLine={{ stroke: "#e7e5e4" }} tickLine={false} tick={{ fill: "#78716c", fontSize: 12 }} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#78716c", fontSize: 11 }}
              tickFormatter={compactINR}
              width={52}
            />
            <Tooltip content={<TrendTooltip />} cursor={{ fill: "#fff7ed" }} />
            <Bar dataKey="tonnageAmount" fill={TONNAGE} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="dieselCost" fill={DIESEL} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
        {empty && (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-foreground-muted">
            No trips or fill-ups in these months yet.
          </p>
        )}
      </div>
    </div>
  );
}
