
"use client";

import { useState } from "react";
import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
} from "lucide-react";
import { Sidebar } from "@/components/sidebar";

export function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />

      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* Top navigation */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-8">
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Cloud Operations Center
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Infrastructure management and monitoring
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="relative hidden md:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search anything..."
                className="w-64 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-4 text-sm text-[var(--foreground)] outline-none transition focus:border-blue-500"
              />
            </div>

            <button
              className="relative rounded-xl p-2.5 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <button
              className="rounded-xl p-2.5 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
              aria-label="Help"
            >
              <HelpCircle size={20} />
            </button>

            <button className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                AD
              </span>
              <span className="hidden lg:block">Admin</span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <section className="p-8">
          {children}
        </section>
      </main>
    </div>
  );
}
