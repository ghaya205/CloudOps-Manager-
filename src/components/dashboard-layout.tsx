
"use client";

import { useState } from "react";
import Link from "next/link";
import { Chatbot } from "@/components/chatbot/chatbot";

import {
  Search,
  Bell,
  HelpCircle,
  ChevronDown,
  Sun,
  Moon,
  X,
  CheckCheck,
  AlertTriangle,
  Info,
  AlertCircle,
  Server,
  Activity,
  BookOpen,
  Keyboard,
} from "lucide-react";

import { Sidebar } from "@/components/sidebar";
import { useTheme } from "@/components/themeProvider";
import { useAuth } from "@/components/auth/auth-provider";

type Notification = {
  id: number;
  title: string;
  message: string;
  time: string;
  severity: "critical" | "warning" | "info";
  read: boolean;
  href: string;
};

const searchItems = [
  {
    title: "Overview",
    description: "Dashboard overview",
    href: "/",
  },
  {
    title: "Infrastructure",
    description: "Manage infrastructure",
    href: "/infrastructure",
  },
  {
    title: "Monitoring",
    description: "Monitor resources and performance",
    href: "/monitoring",
  },
  {
    title: "Incidents",
    description: "Manage infrastructure incidents",
    href: "/incidents",
  },
  {
    title: "Alerts",
    description: "View and manage alerts",
    href: "/alerts",
  },
  {
    title: "Settings",
    description: "Application settings",
    href: "/settings",
  },
];

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "High CPU Usage",
    message: "A monitored resource has exceeded its CPU threshold.",
    time: "5 minutes ago",
    severity: "critical",
    read: false,
    href: "/alerts",
  },
  {
    id: 2,
    title: "Infrastructure Warning",
    message: "A server requires attention.",
    time: "20 minutes ago",
    severity: "warning",
    read: false,
    href: "/infrastructure",
  },
  {
    id: 3,
    title: "Monitoring Update",
    message: "Monitoring data has been refreshed.",
    time: "1 hour ago",
    severity: "info",
    read: true,
    href: "/monitoring",
  },
];

export function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const isAdmin = user?.role === "admin";
  const canUseChatbot =
    user?.role === "devops" || user?.role === "viewer";

  const initials = (user?.name || "User")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredResults = searchItems.filter((item) => {
    const query = search.toLowerCase().trim();

    return (
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query)
    );
  });

  const markAsRead = (id: number) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const getSeverityIcon = (severity: Notification["severity"]) => {
    switch (severity) {
      case "critical":
        return <AlertCircle size={19} className="text-red-500" />;

      case "warning":
        return <AlertTriangle size={19} className="text-amber-500" />;

      default:
        return <Info size={19} className="text-blue-500" />;
    }
  };

  const closeMenus = () => {
    setProfileOpen(false);
    setNotificationsOpen(false);
    setHelpOpen(false);
    setSearchOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* SIDEBAR */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* MAIN CONTENT */}
      <main
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-8">
          {/* DASHBOARD TITLE */}
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)]">
              Cloud Operations Center
            </h2>

            <p className="text-xs text-[var(--text-secondary)]">
              Infrastructure management and monitoring
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* SEARCH */}
            <div className="relative hidden md:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                  setNotificationsOpen(false);
                  setHelpOpen(false);
                  setProfileOpen(false);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchOpen(false);
                    setSearch("");
                  }

                  if (e.key === "Enter" && filteredResults.length > 0) {
                    window.location.href = filteredResults[0].href;
                  }
                }}
                placeholder="Search pages..."
                className="w-64 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-10 pr-9 text-sm text-[var(--foreground)] outline-none transition focus:border-blue-500"
              />

              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setSearchOpen(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--foreground)]"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}

              {searchOpen && search.trim() && (
                <div className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
                  <div className="border-b border-[var(--border)] px-4 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Search results
                    </p>
                  </div>

                  {filteredResults.length > 0 ? (
                    <div className="p-2">
                      {filteredResults.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeMenus}
                          className="block rounded-lg px-3 py-3 transition hover:bg-[var(--surface-secondary)]"
                        >
                          <p className="text-sm font-semibold text-[var(--foreground)]">
                            {item.title}
                          </p>

                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {item.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-5 text-center">
                      <Search
                        size={24}
                        className="mx-auto mb-2 text-[var(--text-muted)]"
                      />

                      <p className="text-sm font-medium text-[var(--foreground)]">
                        No results found
                      </p>

                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Try another keyword.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* THEME TOGGLE */}
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-[var(--border)] p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-secondary)] hover:text-blue-500"
              aria-label="Toggle theme"
              title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            >
              {theme === "dark" ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )}
            </button>

            {/* NOTIFICATIONS */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setProfileOpen(false);
                  setHelpOpen(false);
                  setSearchOpen(false);
                }}
                className="relative rounded-xl p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-secondary)]"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-96 max-w-[90vw] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
                  <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
                    <div>
                      <h3 className="font-semibold text-[var(--foreground)]">
                        Notifications
                      </h3>

                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {unreadCount} unread notification(s)
                      </p>
                    </div>

                    <button
                      onClick={markAllAsRead}
                      disabled={unreadCount === 0}
                      className="flex items-center gap-1 text-xs font-semibold text-blue-500 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CheckCheck size={15} />
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`border-b border-[var(--border)] p-4 transition hover:bg-[var(--surface-secondary)] ${
                            !notification.read ? "bg-blue-500/[0.04]" : ""
                          }`}
                        >
                          <div className="flex gap-3">
                            <div className="mt-1">
                              {getSeverityIcon(notification.severity)}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-semibold text-[var(--foreground)]">
                                  {notification.title}
                                </p>

                                {!notification.read && (
                                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                                )}
                              </div>

                              <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                                {notification.message}
                              </p>

                              <div className="mt-3 flex items-center justify-between">
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  {notification.time}
                                </span>

                                <div className="flex items-center gap-3">
                                  {!notification.read && (
                                    <button
                                      onClick={() =>
                                        markAsRead(notification.id)
                                      }
                                      className="text-xs font-medium text-blue-500 hover:underline"
                                    >
                                      Mark read
                                    </button>
                                  )}

                                  <Link
                                    href={notification.href}
                                    onClick={() => {
                                      markAsRead(notification.id);
                                      closeMenus();
                                    }}
                                    className="text-xs font-medium text-[var(--foreground)] hover:text-blue-500"
                                  >
                                    View
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="p-8 text-center text-sm text-[var(--text-secondary)]">
                        No notifications available.
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--border)] p-3 text-center">
                    <Link
                      href="/alerts"
                      onClick={closeMenus}
                      className="text-xs font-semibold text-blue-500 hover:underline"
                    >
                      View all alerts
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* HELP CENTER */}
            <div className="relative">
              <button
                onClick={() => {
                  setHelpOpen((prev) => !prev);
                  setNotificationsOpen(false);
                  setProfileOpen(false);
                  setSearchOpen(false);
                }}
                className="rounded-xl p-2.5 text-[var(--text-secondary)] transition hover:bg-[var(--surface-secondary)]"
                aria-label="Help"
                aria-expanded={helpOpen}
                title="Help Center"
              >
                <HelpCircle size={20} />
              </button>

              {helpOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
                  <div className="border-b border-[var(--border)] p-4">
                    <h3 className="font-semibold text-[var(--foreground)]">
                      Help Center
                    </h3>

                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Quick access to CloudOps tools
                    </p>
                  </div>

                  <div className="space-y-1 p-2">
                    <Link
                      href="/"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--foreground)] hover:bg-[var(--surface-secondary)]"
                    >
                      <BookOpen size={17} className="text-blue-500" />
                      Dashboard overview
                    </Link>

                    <Link
                      href="/infrastructure"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--foreground)] hover:bg-[var(--surface-secondary)]"
                    >
                      <Server size={17} className="text-blue-500" />
                      Infrastructure guide
                    </Link>

                    <Link
                      href="/monitoring"
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--foreground)] hover:bg-[var(--surface-secondary)]"
                    >
                      <Activity size={17} className="text-blue-500" />
                      Monitoring guide
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/settings"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[var(--foreground)] hover:bg-[var(--surface-secondary)]"
                      >
                        <BookOpen size={17} className="text-blue-500" />
                        Settings
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-[var(--border)] p-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <Keyboard size={15} />
                      <span>Keyboard: Esc to close search</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* USER PROFILE */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotificationsOpen(false);
                  setHelpOpen(false);
                  setSearchOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl p-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
                aria-label="User profile"
                aria-expanded={profileOpen}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  {initials}
                </span>

                <span className="hidden lg:block">
                  {user?.name || "User"}
                </span>

                <ChevronDown
                  size={15}
                  className={`transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
                  <div className="border-b border-[var(--border)] p-4">
                    <p className="font-semibold text-[var(--foreground)]">
                      {user?.name || "User"}
                    </p>

                    <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                      {user?.email || "No email available"}
                    </p>

                    <span className="mt-3 inline-flex rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold capitalize text-blue-500">
                      {user?.role || "viewer"}
                    </span>
                  </div>

                  <div className="p-2">
                    {/* ACCOUNT SETTINGS: ADMIN ONLY */}
                    {isAdmin && (
                      <Link
                        href="/settings"
                        onClick={closeMenus}
                        className="block rounded-lg px-3 py-2.5 text-sm text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)]"
                      >
                        Account Settings
                      </Link>
                    )}

                    {/* SIGN OUT */}
                    <button
                      onClick={() => {
                        closeMenus();
                        logout();
                      }}
                      className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-500 transition hover:bg-red-500/10"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <section className="p-8">
          {children}
        </section>
      </main>

      {/* AI CHATBOT: DEVOPS AND VIEWER ONLY */}
      {canUseChatbot && <Chatbot />}
    </div>
  );
}
