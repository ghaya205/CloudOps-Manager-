
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  LayoutDashboard,
  Server,
  Activity,
  AlertTriangle,
  Bell,
  Settings,
  Cloud,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  CircleUserRound,
  LogOut,
} from "lucide-react";

import { useTheme } from "@/components/themeProvider";
import { useAuth } from "@/components/auth/auth-provider";
import { hasPermission, getRoleLabel } from "@/lib/auth";

const navigation = [
  { name: "Overview", href: "/", section: "overview", icon: LayoutDashboard },
  { name: "Infrastructure", href: "/infrastructure", section: "infrastructure", icon: Server },
  { name: "Monitoring", href: "/monitoring", section: "monitoring", icon: Activity },
  { name: "Incidents", href: "/incidents", section: "incidents", icon: AlertTriangle },
  { name: "Alerts", href: "/alerts", section: "alerts", icon: Bell },
  { name: "Settings", href: "/settings", section: "settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const visibleNavigation = navigation.filter(
    (item) => user && hasPermission(user.role, item.section)
  );

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-white/10 bg-[var(--sidebar)] text-[var(--sidebar-text)] transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Cloud size={23} />
          </div>

          {!collapsed && (
            <div className="whitespace-nowrap">
              <h1 className="text-sm font-bold text-white">
                CloudOps
              </h1>
              <p className="text-xs text-slate-400">
                Manager Platform
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <div className="px-3 pt-7">
        {!collapsed && (
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>
        )}

        <nav className="space-y-1.5">
          {visibleNavigation.map((item) => {
            const Icon = item.icon;

            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.name}
                href={item.href}
                title={collapsed ? item.name : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />

                {!collapsed && <span>{item.name}</span>}

                {!collapsed && item.name === "Alerts" && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    3
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom actions */}
      <div className="mt-auto space-y-2 border-t border-white/10 p-4">

        {/* Theme */}
        <button
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/10 hover:text-white"
          title={collapsed ? "Change theme" : undefined}
        >
          {theme === "light" ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}

          {!collapsed && (
            <span>
              {theme === "light" ? "Dark mode" : "Light mode"}
            </span>
          )}
        </button>

        {/* User information */}
        <div className="flex items-center gap-3 border-t border-white/10 pt-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
            <CircleUserRound size={21} />
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name ?? "User"}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user ? getRoleLabel(user.role) : ""}
              </p>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={19} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
