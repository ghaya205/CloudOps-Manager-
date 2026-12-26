
"use client";

import { useMemo, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { Check, UserCheck } from "lucide-react";
import { useAlerts, severityLabel } from "@/lib/alerts";
import {
  AlertTriangle,
  Search,
  X,
  Clock,
  CheckCircle2,
  CircleAlert,
  Activity,
  Server,
  CalendarDays,
  Eye,
} from "lucide-react";

type Priority = "Critical" | "Warning" | "Info";
type IncidentStatus = "Open" | "In Progress" | "Resolved";

type Incident = {
  id: string;
  title: string;
  description: string;
  server: string;
  category: string;
  priority: Priority;
  status: IncidentStatus;
  date: string;
  assignee: string;
  comment: string;
};

const incidentStatus = {
  OPEN: "Open",
  ACKNOWLEDGED: "In Progress",
  RESOLVED: "Resolved",
} as const;

const priorityStyles: Record<Priority, string> = {
  Critical: "bg-red-500/10 text-red-500",
  Warning: "bg-amber-500/10 text-amber-600",
  Info: "bg-blue-500/10 text-blue-500",
};

const statusStyles: Record<IncidentStatus, string> = {
  Open: "bg-red-500/10 text-red-500",
  "In Progress": "bg-blue-500/10 text-blue-500",
  Resolved: "bg-green-500/10 text-green-600",
};

export default function IncidentsPage() {
  const { user } = useAuth();
  const canHandle = user?.role !== "viewer";
  const { data, error, act, comment } = useAlerts();
  const incidents = useMemo<Incident[]>(
    () =>
      (data ?? []).map((a) => ({
        id: a.id,
        title: a.message,
        description: a.message,
        comment: a.comment ?? "",
        server: a.server.name,
        category: a.rule?.metric ?? "Other",
        priority: severityLabel[a.severity],
        status: incidentStatus[a.status],
        date: new Date(a.openedAt).toLocaleString(),
        assignee: "Unassigned",
      })),
    [data],
  );
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedIncident] = useState<string | null>(null);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const query = search.toLowerCase();

      const matchesSearch =
        incident.id.toLowerCase().includes(query) ||
        incident.title.toLowerCase().includes(query) ||
        incident.server.toLowerCase().includes(query);

      const matchesPriority =
        priorityFilter === "All" || incident.priority === priorityFilter;

      const matchesStatus =
        statusFilter === "All" || incident.status === statusFilter;

      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [incidents, search, priorityFilter, statusFilter]);

  const openCount = incidents.filter((i) => i.status === "Open").length;
  const progressCount = incidents.filter((i) => i.status === "In Progress").length;
  const resolvedCount = incidents.filter((i) => i.status === "Resolved").length;
  const criticalCount = incidents.filter((i) => i.priority === "Critical" && i.status !== "Resolved").length;

  const selectedIncident = incidents.find((i) => i.id === selectedId);

  return (
    <div className="space-y-8">
      {/* Professional Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-red-500/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-blue-500">Incidents</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                <AlertTriangle size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
                  Incident Management
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Detection, tracking & resolution
                </p>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
              Track infrastructure incidents, prioritize issues and coordinate
              resolution to maintain service reliability.
            </p>
          </div>

        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Incidents",
            value: incidents.length,
            icon: Activity,
            color: "text-blue-500",
          },
          {
            label: "Open",
            value: openCount,
            icon: CircleAlert,
            color: "text-red-500",
          },
          {
            label: "In Progress",
            value: progressCount,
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
                <p className="text-sm text-[var(--text-secondary)]">{item.label}</p>
                <Icon size={20} className={item.color} />
              </div>
              <p className="mt-3 text-3xl font-bold text-[var(--foreground)]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Critical incidents banner */}
      {criticalCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <AlertTriangle className="shrink-0 text-red-500" size={21} />
          <div>
            <p className="text-sm font-semibold text-red-500">
              {criticalCount} active critical incident{criticalCount > 1 ? "s" : ""}
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Immediate investigation and resolution may be required.
            </p>
          </div>
        </div>
      )}

      {/* Incidents table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-[var(--foreground)]">
              Incident Register
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Review and manage reported incidents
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
                placeholder="Search incidents..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2.5 pl-9 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500 sm:w-56"
              />
            </div>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none"
            >
              <option value="All">All priorities</option>
              <option value="Critical">Critical</option>
              <option value="Warning">Warning</option>
              <option value="Info">Info</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5 text-sm text-[var(--foreground)] outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-4">Incident</th>
                <th className="px-5 py-4">Server</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Reported</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)]">
              {filteredIncidents.map((incident) => (
                <tr
                  key={incident.id.slice(0, 8)}
                  className="transition hover:bg-[var(--surface-secondary)]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[var(--foreground)]">
                      {incident.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {incident.id}
                    </p>
                    {incident.comment && (
                      <p className="mt-1 max-w-xs truncate text-xs text-blue-600">Comment: {incident.comment}</p>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2 text-[var(--foreground)]">
                      <Server size={15} className="text-[var(--text-muted)]" />
                      {incident.server}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-[var(--text-secondary)]">
                    {incident.category}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[incident.priority]}`}>
                      {incident.priority}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[incident.status]}`}>
                      {incident.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <CalendarDays size={14} />
                      {incident.date}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setSelectedIncident(incident.id)}
                        title="View incident"
                        className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-blue-500/10 hover:text-blue-500"
                      >
                        <Eye size={17} />
                      </button>
                      {canHandle && incident.status === "Open" && (
                        <button onClick={() => act(incident.id, "acknowledge")} title="Acknowledge" className="rounded-lg p-2 text-amber-600 hover:bg-amber-500/10">
                          <UserCheck size={17} />
                        </button>
                      )}
                      {canHandle && incident.status !== "Resolved" && (
                        <button onClick={() => act(incident.id, "resolve")} title="Resolve" className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-500/10">
                          <Check size={17} />
                        </button>
                      )}

                    </div>
                  </td>
                </tr>
              ))}

              {filteredIncidents.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-[var(--text-secondary)]">
                    {error || (data ? "No incidents found." : "Loading...")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--text-secondary)]">
          Showing {filteredIncidents.length} of {incidents.length} incidents
        </div>
      </div>

      {/* Incident Details Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-blue-500">
                  {selectedIncident.id.slice(0, 8)}
                </p>
                <h2 className="mt-2 text-lg font-bold text-[var(--foreground)]">
                  {selectedIncident.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedIncident(null)}
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
              {selectedIncident.description}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Server</p>
                <p className="mt-1 font-semibold text-[var(--foreground)]">{selectedIncident.server}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Assigned team</p>
                <p className="mt-1 font-semibold text-[var(--foreground)]">{selectedIncident.assignee}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Priority</p>
                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[selectedIncident.priority]}`}>
                  {selectedIncident.priority}
                </span>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">Status</p>
                <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedIncident.status]}`}>
                  {selectedIncident.status}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                Update incident status
              </label>
              <select
                value={selectedIncident.status}
                disabled={!canHandle || selectedIncident.status === "Resolved"}
                onChange={(e) => act(selectedIncident.id, e.target.value === "Resolved" ? "resolve" : "acknowledge")}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500"
              >
                <option disabled={selectedIncident.status !== "Open"}>Open</option>
                <option disabled={selectedIncident.status !== "Open"}>In Progress</option>
                <option>Resolved</option>
              </select>
            </div>

            <form
              key={selectedIncident.id}
              onSubmit={async (e) => {
                e.preventDefault();
                const text = String(new FormData(e.currentTarget).get("comment")).trim();
                if (text && (await comment(selectedIncident.id, text))) window.alert("Comment saved");
              }}
              className="mt-4 space-y-2"
            >
              <label className="block text-sm font-medium text-[var(--foreground)]">
                Comment
                <textarea
                  name="comment"
                  maxLength={500}
                  readOnly={!canHandle}
                  defaultValue={selectedIncident.comment}
                  placeholder="No comment yet"
                  className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm"
                />
              </label>
              {canHandle && (
                <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                  Save comment
                </button>
              )}
            </form>

            <button
              onClick={() => setSelectedIncident(null)}
              className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
