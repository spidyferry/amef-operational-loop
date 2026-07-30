"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getNavItemsForArea, type NavItem } from "@/lib/navigation";
import { EnvironmentBadge } from "@/components/environment-badge";
import {
  Home,
  Building2,
  LayoutDashboard,
  History,
  Gift,
  User,
  ClipboardList,
  ShieldAlert,
  Users,
  MapPin,
  Cpu,
  Settings,
  Server,
  Brain,
  GitBranch,
  BookOpen,
  Database,
  ClipboardCheck,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Home,
  Building2,
  LayoutDashboard,
  History,
  Gift,
  User,
  ClipboardList,
  ShieldAlert,
  Users,
  MapPin,
  Cpu,
  Settings,
  Server,
  Brain,
  GitBranch,
  BookOpen,
  Database,
  ClipboardCheck,
};

export interface SessionUser {
  authenticated: boolean;
  user?: {
    id: string;
    email: string;
    displayName: string;
    roles: string[];
    permissions: string[];
  };
}

export type ShellArea =
  "public" | "contributor" | "officer" | "administrator" | "research";

export function AppShell({
  area,
  children,
}: {
  area: ShellArea;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      setSession(data);
    } catch {
      setSession({ authenticated: false });
    }
  }, []);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const userPermissions = new Set(session?.user?.permissions ?? []);
  const userRoles = session?.user?.roles ?? [];
  const navItems =
    area === "public"
      ? getNavItemsForArea("public", userPermissions, userRoles)
      : getNavItemsForArea(area, userPermissions, userRoles);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  const areaTitle: Record<ShellArea, string> = {
    public: "ParkEase",
    contributor: "Contributor",
    officer: "Officer Console",
    administrator: "Admin Console",
    research: "Research Console",
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card px-4 safe-top">
        <div className="flex items-center gap-3">
          {area !== "public" && (
            <button
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          )}
          <Link href="/" className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="text-base font-bold text-foreground">
              {areaTitle[area]}
            </span>
          </Link>
          <EnvironmentBadge className="hidden sm:inline-flex" />
        </div>

        <div className="flex items-center gap-2">
          {session?.authenticated && session.user ? (
            <div className="relative">
              <button
                onClick={() => setAccountOpen(!accountOpen)}
                className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted transition-colors"
                aria-label="Account menu"
                aria-expanded={accountOpen}
              >
                <span className="hidden sm:inline text-foreground">
                  {session.user.displayName}
                </span>
                <ChevronDown
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
              {accountOpen && (
                <div className="absolute right-0 top-full mt-1 w-56 rounded-lg border border-border bg-card shadow-lg">
                  <div className="border-b border-border p-3">
                    <p className="text-sm font-medium text-foreground">
                      {session.user.displayName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {session.user.email}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {session.user.roles.map((r) => (
                        <span
                          key={r}
                          className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            area !== "public" && (
              <Link
                href="/login"
                className="text-sm font-medium text-primary hover:underline"
              >
                Login
              </Link>
            )
          )}
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        {area !== "public" && navItems.length > 0 && (
          <aside className="hidden w-60 shrink-0 border-r border-border bg-card md:block">
            <nav
              className="flex flex-col gap-1 p-3"
              aria-label="Main navigation"
            >
              {navItems.map((item) => {
                const Icon = iconMap[item.icon] ?? LayoutDashboard;
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Mobile Nav Drawer */}
        {area !== "public" && mobileOpen && navItems.length > 0 && (
          <div
            className="fixed inset-0 z-30 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <div className="absolute inset-0 bg-black/50" />
            <aside
              className="absolute left-0 top-14 h-[calc(100vh-3.5rem)] w-64 border-r border-border bg-card"
              onClick={(e) => e.stopPropagation()}
            >
              <nav
                className="flex flex-col gap-1 p-3"
                aria-label="Mobile navigation"
              >
                {navItems.map((item) => {
                  const Icon = iconMap[item.icon] ?? LayoutDashboard;
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          <div className="container mx-auto max-w-6xl px-4 py-6 safe-bottom">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
