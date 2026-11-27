"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Truck,
  Weight,
  Fuel,
  Wallet,
  FileText,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { useUser, type ILoggedinUser } from "@/shared/context/UserContext";
import { cx } from "@/shared/lib/utils";
import { initials } from "@/shared/lib/format";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  { label: "Overview", items: [{ href: "/", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Operations",
    items: [
      { href: "/vehicles", label: "Vehicles", icon: Truck },
      { href: "/tonnage", label: "Tonnage", icon: Weight },
      { href: "/diesel", label: "Diesel", icon: Fuel },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/payments", label: "Payments", icon: Wallet },
      { href: "/records", label: "Records", icon: FileText },
    ],
  },
  {
    label: "Admin",
    items: [{ href: "/admin/users", label: "Manage users", icon: Users, adminOnly: true }],
  },
];

const BOTTOM_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/vehicles", label: "Vehicles", icon: Truck },
  { href: "/tonnage", label: "Tonnage", icon: Weight },
  { href: "/payments", label: "Payments", icon: Wallet },
];

const QUICK_ADD = [
  { href: "/tonnage?log=1", label: "Log a trip", icon: Weight },
  { href: "/diesel/new", label: "Add diesel", icon: Fuel },
  { href: "/payments/new", label: "Record payment", icon: Wallet, adminOnly: true },
  { href: "/vehicles/new", label: "Add vehicle", icon: Truck },
  { href: "/records/new", label: "New record", icon: FileText },
];

/** Fired to open the Log trip panel on the Tonnage page. */
export const OPEN_LOG_TRIP_EVENT = "seaway:open-log-trip";

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(href));
}

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    setMobileOpen(false);
    setQuickOpen(false);
  }, [pathname]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  // Guard against SSR/CSR hydration mismatch: render the logged-out shape
  // until mounted, then swap in role-conditional nav + user info.
  const visibleUser = mounted ? user : null;
  const isAdmin = visibleUser?.role === "Admin";
  const groups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => !item.adminOnly || isAdmin),
  })).filter((g) => g.items.length > 0);
  const quickItems = QUICK_ADD.filter((q) => !q.adminOnly || isAdmin);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const appName = process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logistics";

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen lg:flex lg:w-64 lg:shrink-0 lg:flex-col">
        <SidebarContent groups={groups} pathname={pathname} user={visibleUser} onLogout={handleLogout} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw]">
            <SidebarContent
              groups={groups}
              pathname={pathname}
              user={visibleUser}
              onLogout={handleLogout}
              onClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-sidebar px-4 py-3 text-white lg:hidden">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-bold">{appName}</span>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] text-sidebar-foreground transition hover:bg-sidebar-raised"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
          <div className="mx-auto w-full max-w-[1240px]">{children}</div>
        </main>
      </div>

      {/* Mobile bottom navigation with a central quick-add button */}
      <nav
        aria-label="Primary"
        className="mobile-bottom-nav safe-area-bottom fixed inset-x-0 bottom-0 z-[100] grid grid-cols-5 items-stretch border-t border-border bg-surface-card px-1.5 lg:hidden"
      >
        {BOTTOM_NAV.slice(0, 2).map((item) => (
          <BottomNavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
        <div className="flex w-full justify-center">
          <button
            type="button"
            onClick={() => setQuickOpen((v) => !v)}
            aria-label={quickOpen ? "Close quick add" : "Quick add"}
            aria-expanded={quickOpen}
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-background bg-primary text-white shadow-[0_8px_20px_rgba(194,65,12,0.35)] transition hover:bg-primary-hover"
          >
            {quickOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
          </button>
        </div>
        {BOTTOM_NAV.slice(2).map((item) => (
          <BottomNavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </nav>

      {quickOpen && (
        <div className="fixed inset-0 z-30 lg:hidden" onClick={() => setQuickOpen(false)}>
          <div className="absolute inset-0 bg-black/30" />
          <div
            className="absolute inset-x-4 bottom-24 rounded-2xl border border-border bg-surface-card p-2 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-foreground-muted">
              Quick add
            </p>
            {quickItems.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.href}
                  href={q.href}
                  onClick={(e) => {
                    // Already on Tonnage: open the panel in place instead of a same-page navigation.
                    if (q.href === "/tonnage?log=1" && pathname === "/tonnage") {
                      e.preventDefault();
                      setQuickOpen(false);
                      window.dispatchEvent(new Event(OPEN_LOG_TRIP_EVENT));
                    }
                  }}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-foreground-heading hover:bg-surface"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-brand-50 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  {q.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function BottomNavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[11px]",
        active ? "font-bold text-primary" : "font-medium text-foreground-muted",
      )}
    >
      <Icon className="h-[22px] w-[22px]" />
      {item.label}
    </Link>
  );
}

export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-11 w-11 rounded-xl" : size === "sm" ? "h-8 w-8 rounded-[9px]" : "h-[38px] w-[38px] rounded-[10px]";
  const icon = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]";
  return (
    <div className={cx("flex shrink-0 items-center justify-center bg-brand-600 text-white", box)}>
      <Truck className={icon} />
    </div>
  );
}

function SidebarContent({
  groups,
  pathname,
  user,
  onLogout,
  onClose,
}: {
  groups: NavGroup[];
  pathname: string;
  user: ILoggedinUser | null;
  onLogout: () => void;
  onClose?: () => void;
}) {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logistics";
  return (
    <nav aria-label="Main" className="flex h-full flex-col gap-5 bg-sidebar px-3.5 py-5 text-sidebar-foreground">
      <div className="flex items-center gap-3 px-2">
        <BrandMark />
        <div className="min-w-0 flex-1">
          <div className="truncate font-display text-base font-bold text-white">{appName}</div>
          <div className="text-xs text-sidebar-muted">Logistics ops</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-sidebar-muted hover:bg-sidebar-raised"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-muted">
              {group.label}
            </div>
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-sm transition",
                    active
                      ? "bg-brand-500 font-semibold text-sidebar"
                      : "font-medium text-sidebar-foreground hover:bg-sidebar-raised hover:text-white",
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2.5 border-t border-sidebar-raised pl-1.5 pt-3.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-700 text-[13px] font-semibold text-brand-300">
          {initials(user?.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user?.name ?? "Signed in"}</p>
          <p className="text-xs text-sidebar-muted">{user?.role ?? ""}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-sidebar-muted transition hover:bg-sidebar-raised hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px]" />
        </button>
      </div>
    </nav>
  );
}
