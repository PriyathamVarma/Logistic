"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Truck, Weight, Users, Fuel, Wallet, ArrowRight } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import VehicleStatusChart from "@/shared/components/molecules/charts/VehicleStatusChart";
import { cardCls } from "@/shared/lib/styles";
import { formatCurrency } from "@/shared/lib/utils";

interface DashboardStats {
  vehicles: {
    total: number;
    active: number;
    maintenance: number;
    inactive: number;
  };
  staffCount: number;
  tonnage: { totalThisMonth: number; amountThisMonth: number };
  diesel: { totalLitresThisMonth: number; totalCostThisMonth: number };
  payments: { paidAmount: number; pendingAmount: number };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/v1/dashboard/stats", { credentials: "include" });
        const payload = await res.json();
        if (!res.ok || !payload.success) throw new Error(payload.message);
        setStats(payload.data);
      } catch (err: any) {
        toast.error(err.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground-heading">Dashboard</h1>
        <p className="text-sm text-foreground-muted">
          A quick overview of your fleet and operations.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total Vehicles" value={stats?.vehicles.total ?? 0} icon={Truck} />
            <StatCard label="Staff Accounts" value={stats?.staffCount ?? 0} icon={Users} />
            <StatCard
              label="Payments Paid"
              value={formatCurrency(stats?.payments.paidAmount ?? 0)}
              icon={Wallet}
            />
            <StatCard
              label="Amount Due to Owners"
              value={formatCurrency(stats?.payments.pendingAmount ?? 0)}
              icon={Wallet}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className={`${cardCls} lg:col-span-2`}>
              <h2 className="mb-4 text-sm font-semibold text-foreground-heading">
                Vehicles by Status
              </h2>
              <VehicleStatusChart
                active={stats?.vehicles.active ?? 0}
                maintenance={stats?.vehicles.maintenance ?? 0}
                inactive={stats?.vehicles.inactive ?? 0}
              />
            </div>

            <div className={cardCls}>
              <h2 className="mb-4 text-sm font-semibold text-foreground-heading">This Month</h2>
              <ul className="space-y-4 text-sm">
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-foreground-muted">
                    <Weight className="h-4 w-4" /> Tonnage
                  </span>
                  <span className="font-medium text-foreground-heading">
                    {(stats?.tonnage.totalThisMonth ?? 0).toFixed(1)} t
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-foreground-muted">
                    <Weight className="h-4 w-4" /> Tonnage Amount
                  </span>
                  <span className="font-medium text-foreground-heading">
                    {formatCurrency(stats?.tonnage.amountThisMonth ?? 0)}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-foreground-muted">
                    <Fuel className="h-4 w-4" /> Diesel
                  </span>
                  <span className="font-medium text-foreground-heading">
                    {(stats?.diesel.totalLitresThisMonth ?? 0).toFixed(1)} L
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-foreground-muted">
                    <Fuel className="h-4 w-4" /> Diesel Cost
                  </span>
                  <span className="font-medium text-foreground-heading">
                    {formatCurrency(stats?.diesel.totalCostThisMonth ?? 0)}
                  </span>
                </li>
              </ul>
              <Link
                href="/vehicles"
                className="mt-5 flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover transition"
              >
                View fleet <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
