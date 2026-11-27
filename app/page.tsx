"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Truck, Weight, Fuel, Wallet, ArrowRight, FileText } from "lucide-react";
import StatCard from "@/shared/components/molecules/StatCard";
import VehicleStatusChart from "@/shared/components/molecules/charts/VehicleStatusChart";
import TrendChart, { type TrendPoint } from "@/shared/components/molecules/charts/TrendChart";
import { EmptyState, Plate } from "@/shared/components/molecules/ui";
import { cardCls, inputCls, primaryBtnCls, secondaryBtnCls, sectionTitleCls, smallBtnCls, pageTitleCls } from "@/shared/lib/styles";
import { startOfMonth, toDateOnly, type PeriodKey } from "@/shared/lib/period";
import { formatDate, formatINR, formatNumber, formatShortDate } from "@/shared/lib/format";
import { useUser } from "@/shared/context/UserContext";
import { cx } from "@/shared/lib/utils";
interface PendingOwnerBalance {
  vehicleId: string;
  registrationNumber: string;
  ownerName: string;
  amount: number;
  date?: string;
}

interface DashboardStats {
  vehicles: {
    total: number;
    active: number;
    maintenance: number;
    inactive: number;
  };
  staffCount: number;
  tonnage: { totalThisMonth: number; amountThisMonth: number; trips?: number };
  diesel: { totalLitresThisMonth: number; totalCostThisMonth: number };
  payments: { paidAmount: number; pendingAmount: number };
  pendingOwnerBalances?: PendingOwnerBalance[];
  period?: { key: PeriodKey; from: string; to: string };
  trend?: TrendPoint[];
}

const QUICK_ACTIONS = [
  { href: "/tonnage?log=1", label: "Log a trip", icon: Weight },
  { href: "/diesel/new", label: "Add diesel", icon: Fuel },
  { href: "/payments/new", label: "Record payment", icon: Wallet, adminOnly: true },
  { href: "/vehicles/new", label: "Add vehicle", icon: Truck },
  { href: "/records/new", label: "New record", icon: FileText },
];

const PERIODS: { value: PeriodKey; label: string }[] = [
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "custom", label: "Custom" },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pending, setPending] = useState<PendingOwnerBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<PeriodKey>("this-month");
  const [custom, setCustom] = useState(() => ({
    from: toDateOnly(startOfMonth(new Date())),
    to: toDateOnly(new Date()),
  }));
  const [appliedCustom, setAppliedCustom] = useState(custom);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => setMounted(true), []);
  const isAdmin = mounted && user?.role === "Admin";

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const params = new URLSearchParams({ period });
      if (period === "custom") {
        params.set("from", appliedCustom.from);
        params.set("to", appliedCustom.to);
      }
      const [statsRes] = await Promise.all([
        fetch(`/api/v1/dashboard/stats?${params.toString()}`, { credentials: "include" }),
      ]);
      const payload = await statsRes.json();
      if (!statsRes.ok || !payload.success) throw new Error(payload.message);
      setStats(payload.data);
      setPending(payload.data.pendingOwnerBalances || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [period, appliedCustom]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);


  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const firstName = mounted && user?.name ? user.name.split(" ")[0] : "";
  const litres = stats?.diesel.totalLitresThisMonth ?? 0;
  const dieselCost = stats?.diesel.totalCostThisMonth ?? 0;
  const quickActions = QUICK_ACTIONS.filter((q) => !q.adminOnly || isAdmin);
  const latestPending = [...pending]
    .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-foreground-muted" suppressHydrationWarning>
            {today}
          </p>
          <h1 className={cx(pageTitleCls, "mt-1")}>
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div role="radiogroup" aria-label="Period" className="flex gap-1 rounded-[10px] bg-surface p-1">
            {PERIODS.map((p) => {
              const on = period === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPeriod(p.value)}
                  className={cx(
                    "min-h-9 rounded-lg px-3.5 text-[13px] transition",
                    on ? "bg-surface-card font-semibold text-foreground-heading shadow-sm" : "font-medium text-foreground-body hover:text-foreground-heading",
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
          {period === "custom" && (
            <form
              className="flex flex-wrap items-center justify-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedCustom(custom);
              }}
            >
              <label htmlFor="period-from" className="sr-only">From</label>
              <input
                id="period-from"
                type="date"
                value={custom.from}
                max={custom.to}
                onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))}
                className={cx(inputCls, "!min-h-9 w-auto py-1.5")}
              />
              <span className="text-[13px] text-foreground-muted">to</span>
              <label htmlFor="period-to" className="sr-only">To</label>
              <input
                id="period-to"
                type="date"
                value={custom.to}
                min={custom.from}
                onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))}
                className={cx(inputCls, "!min-h-9 w-auto py-1.5")}
              />
              <button type="submit" className={cx(primaryBtnCls, smallBtnCls)}>
                Apply
              </button>
            </form>
          )}
        </div>
      </div>
      {stats?.period && (
        <p className={cx("-mt-3 text-[13px] text-foreground-muted", refreshing && "opacity-60")}>
          Tonnage and diesel for {formatDate(stats.period.from)} – {formatDate(stats.period.to)}. Fleet and payment
          balances are as of today.
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-[132px] animate-pulse rounded-2xl bg-surface" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Tonnage revenue"
              value={formatINR(stats?.tonnage.amountThisMonth)}
              icon={Weight}
              hint={`${formatNumber(stats?.tonnage.totalThisMonth)} t hauled${
                stats?.tonnage.trips !== undefined ? ` · ${stats.tonnage.trips} trips` : ""
              }`}
            />
            <StatCard
              label="Diesel spend"
              value={formatINR(dieselCost)}
              icon={Fuel}
              hint={
                litres > 0
                  ? `${formatNumber(litres)} L · ${formatINR(dieselCost / litres, true)} / L`
                  : "No fill-ups yet"
              }
            />
            <StatCard
              label="Payments pending"
              value={formatINR(stats?.payments.pendingAmount)}
              icon={Wallet}
              tone="accent"
              hint={
                <>
                  {formatINR(stats?.payments.paidAmount)} paid ·{" "}
                  <Link href="/payments" className="font-semibold text-primary hover:text-primary-hover">
                    Review
                  </Link>
                </>
              }
            />
            <StatCard
              label="Fleet on the road"
              value={
                <>
                  {stats?.vehicles.active ?? 0}
                  <span className="text-lg text-foreground-muted"> / {stats?.vehicles.total ?? 0}</span>
                </>
              }
              icon={Truck}
              hint={`${stats?.staffCount ?? 0} staff accounts`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className={cx(cardCls, "flex flex-col gap-5 p-6")}>
              <div className="flex items-center justify-between">
                <h2 className={sectionTitleCls}>Fleet status</h2>
                <Link href="/vehicles" className="flex items-center gap-1 text-[13px] font-semibold text-primary hover:text-primary-hover">
                  View fleet <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <VehicleStatusChart
                active={stats?.vehicles.active ?? 0}
                maintenance={stats?.vehicles.maintenance ?? 0}
                inactive={stats?.vehicles.inactive ?? 0}
              />
            </section>

            <section className={cx(cardCls, "flex flex-col gap-4 p-6")}>
              <h2 className={sectionTitleCls}>Quick actions</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {quickActions.map((q) => {
                  const Icon = q.icon;
                  return (
                    <Link
                      key={q.href}
                      href={q.href}
                      className="flex min-h-14 items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground-heading transition hover:border-brand-300 hover:bg-brand-50"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-brand-50 text-primary">
                        <Icon className="h-[18px] w-[18px]" />
                      </span>
                      {q.label}
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>

          <section className={cx(cardCls, "flex flex-col gap-4 p-6")}>
            <h2 className={sectionTitleCls}>Tonnage vs diesel, last 6 months</h2>
            <TrendChart data={stats?.trend ?? []} />
          </section>

          <section className={cx(cardCls, "p-6")}>
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h2 className={sectionTitleCls}>Pending payments</h2>
                {pending.length > 5 && (
                  <p className="mt-1 text-xs text-foreground-muted">Showing the 5 latest pending payments</p>
                )}
              </div>
              <Link href="/payments" className="flex items-center gap-1 whitespace-nowrap text-[13px] font-semibold text-primary hover:text-primary-hover">
                View all payments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {latestPending.length === 0 ? (
              <EmptyState icon={Wallet} title="All settled" description="No owner payments are pending right now." />
            ) : (
              <ul>
                {latestPending.map((p) => (
                  <li
                    key={p.vehicleId}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-surface py-3 last:border-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground-heading">
                        {p.ownerName}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs text-foreground-muted">
                        <Plate reg={p.registrationNumber} size="sm" />
                        {formatShortDate(p.date)}
                      </div>
                    </div>
                    <span className="whitespace-nowrap text-right font-display text-[15px] font-semibold tabular text-foreground-heading">
                      {formatINR(p.amount, true)}
                    </span>
                    {isAdmin && (
                      <Link
                        href={`/payments/new?vehicleId=${encodeURIComponent(p.vehicleId)}&amount=${encodeURIComponent(p.amount)}&date=${encodeURIComponent(p.date ? new Date(p.date).toISOString().slice(0, 10) : "")}&description=${encodeURIComponent("Tonnage settlement")}`}
                        className={cx(secondaryBtnCls, smallBtnCls, "col-span-2 w-full justify-center sm:col-span-1 sm:w-auto")}
                      >
                        Record payment
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
