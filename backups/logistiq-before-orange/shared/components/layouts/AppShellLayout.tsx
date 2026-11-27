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
} from "lucide-react";
import { useUser, type ILoggedinUser } from "@/shared/context/UserContext";
import { cx } from "@/shared/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/vehicles", label: "Vehicles", icon: Truck },
  { href: "/tonnage", label: "Tonnage", icon: Weight },
  { href: "/diesel", label: "Diesel", icon: Fuel },
  { href: "/payments", label: "Payments", icon: Wallet },
  { href: "/records", label: "Records", icon: FileText },
  { href: "/admin/users", label: "Manage Users", icon: Users, adminOnly: true },
];

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  // Guard against SSR/CSR hydration mismatch: render the logged-out shape
  // until mounted, then swap in role-conditional nav + user info.
  const visibleUser = mounted ? user : null;
  const isAdmin = visibleUser?.role === "Admin";
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-border bg-surface-card">
        <SidebarContent
          items={visibleItems}
          pathname={pathname}
          user={visibleUser}
          onLogout={handleLogout}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-surface-card border-r border-border">
            <SidebarContent
              items={visibleItems}
              pathname={pathname}
              user={visibleUser}
              onLogout={handleLogout}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-border bg-surface-card px-4 py-3 lg:hidden">
          <span className="text-lg font-semibold text-foreground-heading">
            {process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logitics"}
          </span>
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 hover:bg-surface transition"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5 text-foreground-body" />
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  items,
  pathname,
  user,
  onLogout,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  user: ILoggedinUser | null;
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
          S
        </div>
        <span className="text-lg font-semibold text-foreground-heading">
          {process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logitics"}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const active =
            pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cx(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground-body hover:bg-surface",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        {user && (
          <div className="mb-3">
            <p className="truncate text-sm font-semibold text-foreground-heading">{user.name}</p>
            <p className="text-xs text-foreground-muted">{user.role}</p>
          </div>
        )}
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-status-danger hover:bg-status-danger-surface transition"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
