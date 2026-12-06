
"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  Search,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Clock,
  Server,
  Check,
  Eye,
  Filter,
} from "lucide-react";

type Severity = "Critical" | "Warning" | "Info";
type AlertStatus = "Active" | "Acknowledged" | "Resolved";

type AlertItem = {
  id: string;
  title: string;
  message: string;
  source: string;
  severity: Severity;
  status: AlertStatus;
  time: string;
};

const initialAlerts: AlertItem[] = [
  {
    id: "ALT-001",
    title: "Critical CPU Usage",
    message: "CPU utilization exceeded 90% on production database.",
    source: "PROD-DB-01",
    severity: "Critical",
    status: "Active",
    time: "10:42 AM",
  },
  {
    id: "ALT-002",
    title: "High Memory Usage",
    message: "Memory utilization reached 82% of available capacity.",
    source: "PROD-WEB-01",
    severity: "Warning",
    status: "Active",
    time: "10:28 AM",
  },
  {
    id: "ALT-003",
    title: "Server Offline",
    message: "No heartbeat received from the staging server.",
    source: "STAGING-01",
    severity: "Critical",
    status: "Acknowledged",
    time: "09:55 AM",
  },
  {
    id: "ALT-004",
    title: "Disk Space Warning",
    message: "Disk usage has reached 85% on the backup server.",
    source: "BACKUP-01",
    severity: "Warning",
    status: "Resolved",
    time: "Yesterday",
  },
  {
    id: "ALT-005",
    title: "Scheduled Backup Completed",
    message: "The scheduled backup operation completed successfully.",
    source: "BACKUP-01",
    severity: "Info",
    status: "Resolved",
    time: "Yesterday",
  },
];

const severityStyles: Record<Severity, string> = {
  Critical: "bg-red-500/10 text-red-500",
  Warning: "bg-amber-500/10 text-amber-500",
  Info: "bg-blue-500/10 text-blue-500",
};

const statusStyles: Record<AlertStatus, string> = {
  Active: "bg-red-500/10 text-red-500",
  Acknowledged: "bg-blue-500/10 text-blue-500",
  Resolved: "bg-green-500/10 text-green-500",
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSearch =
        alert.title.toLowerCase().includes(search.toLowerCase()) ||
        alert.source.toLowerCase().includes(search.toLowerCase()) ||
        alert.id.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity =
        severityFilter === "All" || alert.severity === severityFilter;

      const matchesStatus =
        statusFilter === "All" || alert.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [alerts, search, severityFilter, statusFilter]);

  const activeCount = alerts.filter((a) => a.status === "Active").length;
  const acknowledgedCount = alerts.filter(
    (a) => a.status === "Acknowledged"
  ).length;
  const resolvedCount = alerts.filter((a) => a.status === "Resolved").length;
  const criticalCount = alerts.filter(
    (a) => a.severity === "Critical" && a.status !== "Resolved"
  ).length;

  const updateStatus = (id: string, status: AlertStatus) => {
    setAlerts((current) =>
      current.map((alert) =>
        alert.id === id ? { ...alert, status } : alert
      )
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              Workspace / <span className="text-blue-500">Alerts</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Bell size={25} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
                  Alert Management
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Monitor, acknowledge and resolve infrastructure alerts
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
            <p className="text-xs text-[var(--text-secondary)]">Active alerts</p>
            <p className="mt-1 text-2xl font-bold text-[var(--foreground)]">
              {activeCount}
            </p>
          </div>
        </div>
      </div>

      {/* Critical alert banner */}
      {criticalCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <AlertTriangle className="shrink-0 text-red-500" size={22} />
          <div>
            <p className="text-sm font-semibold text-red-500">
              {criticalCount} unresolved critical alert
              {criticalCount > 1 ? "s" : ""}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Immediate attention may be required.
            </p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Alerts",
            value: alerts.length,
            icon: Bell,
            color: "text-blue-500",
          },
          {
            label: "Active",
            value: activeCount,
            icon: AlertCircle,
            color: "text-red-500",
          },
          {
            label: "Acknowledged",
            value: acknowledgedCount,
            icon: Clock,
            color: "text-amber-500",
          },
          {
            label: "Resolved",
            value: resolvedCount,
            icon: CheckCircle2,
            color: "text-green-500",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--text-secondary)]">
                  {item.label}
                </p>
                <Icon size={21} className={item.color} />
              </div>
              <p className="mt-3 text-3xl font-bold text-[var(--foreground)]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Alerts register */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-[var(--foreground)]">
              Alert Register
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Review and manage system notifications
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alerts..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-9 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500 sm:w-52"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)]"
            >
              <option value="All">All severities</option>
              <option value="Critical">Critical</option>
              <option value="Warning">Warning</option>
              <option value="Info">Info</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)]"
            >
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-4">Alert</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Time</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)]">
              {filteredAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  className="transition hover:bg-[var(--surface-secondary)]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[var(--foreground)]">
                      {alert.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {alert.id} · {alert.message}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2 text-[var(--foreground)]">
                      <Server size={15} className="text-[var(--text-muted)]" />
                      {alert.source}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${severityStyles[alert.severity]}`}
                    >
                      {alert.severity}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[alert.status]}`}
                    >
                      {alert.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-xs text-[var(--text-secondary)]">
                    {alert.time}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      {alert.status === "Active" && (
                        <button
                          onClick={() =>
                            updateStatus(alert.id, "Acknowledged")
                          }
                          title="Acknowledge"
                          className="rounded-lg p-2 text-blue-500 hover:bg-blue-500/10"
                        >
                          <Eye size={17} />
                        </button>
                      )}

                      {alert.status !== "Resolved" && (
                        <button
                          onClick={() => updateStatus(alert.id, "Resolved")}
                          title="Resolve alert"
                          className="rounded-lg p-2 text-green-500 hover:bg-green-500/10"
                        >
                          <Check size={17} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredAlerts.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-[var(--text-secondary)]"
                  >
                    No alerts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--text-secondary)]">
          Showing {filteredAlerts.length} of {alerts.length} alerts
        </div>
      </div>
    </div>
  );
}
