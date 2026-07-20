"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface VehicleStatusChartProps {
  active: number;
  maintenance: number;
  inactive: number;
}

const STATUS_HEX: Record<string, string> = {
  Active: "#15803d",
  Maintenance: "#b45309",
  Inactive: "#b91c1c",
};

function ChartTooltip({ active: hovering, payload }: any) {
  if (!hovering || !payload?.length) return null;
  const point = payload[0];
  return (
    <div className="rounded-lg border border-border bg-surface-card px-3 py-2 text-xs shadow-sm">
      <p className="font-medium text-foreground-heading">{point.payload.name}</p>
      <p className="text-foreground-muted">{point.value} vehicle{point.value === 1 ? "" : "s"}</p>
    </div>
  );
}

export default function VehicleStatusChart({ active, maintenance, inactive }: VehicleStatusChartProps) {
  const data = [
    { name: "Active", count: active },
    { name: "Maintenance", count: maintenance },
    { name: "Inactive", count: inactive },
  ];

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="30%">
        <XAxis
          dataKey="name"
          axisLine={{ stroke: "#e2e8f0" }}
          tickLine={false}
          tick={{ fill: "#64748b", fontSize: 12 }}
        />
        <YAxis
          allowDecimals={false}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#64748b", fontSize: 12 }}
          width={32}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={56}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={STATUS_HEX[entry.name]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
