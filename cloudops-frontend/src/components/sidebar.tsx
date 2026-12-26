
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
  CircleUserRound,
  LogOut,
  Users,
  History,
  AppWindow,
  FolderKanban,
  UsersRound,
  SlidersHorizontal,
} from "lucide-react";

import { useAlerts } from "@/lib/alerts";
import { useAuth } from "@/components/auth/auth-provider";
import { hasPermission, getRoleLabel } from "@/lib/auth";

const navigation = [
  { name: "Overview", href: "/", section: "overview", icon: LayoutDashboard },
  { name: "Infrastructure", href: "/infrastructure", section: "infrastructure", icon: Server },
  { name: "Monitoring", href: "/monitoring", section: "monitoring", icon: Activity },
  { name: "Incidents", href: "/incidents", section: "incidents", icon: AlertTriangle },
  { name: "Alerts", href: "/alerts", section: "alerts", icon: Bell },
  { name: "Applications", href: "/applications", section: "applications", icon: AppWindow },
  { name: "Projects", href: "/projects", section: "projects", icon: FolderKanban },
  { name: "Teams", href: "/teams", section: "teams", icon: UsersRound },
  { name: "Alert rules", href: "/alert-rules", section: "alert-rules", icon: SlidersHorizontal },
  { name: "Users", href: "/users", section: "users", icon: Users },
  { name: "Audit trail", href: "/audit", section: "audit", icon: History },
  { name: "Settings", href: "/settings", section: "settings", icon: Settings },
];

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { data } = useAlerts();
  const openCount = data?.filter((a) => a.status !== "RESOLVED").length ?? 0;

  const visibleNavigation = navigation.filter(
    (item) => user && hasPermission(user.role, item.section)
  );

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
              <h1 className="text-sm font-bold text-white">CloudOps</h1>
              <p className="text-xs text-slate-400">Manager Platform</p>
            </div>
          )}
        </div>

        <button
          onClick={onToggle}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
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

                {!collapsed && item.name === "Alerts" && openCount > 0 && (
                  <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {openCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom actions */}
      <div className="mt-auto space-y-2 border-t border-white/10 p-4">
        {/* User information */}
        <div className="flex items-center gap-3 px-2 py-2">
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
          onClick={logout}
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
