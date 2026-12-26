
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, fetchAll, useApi, percent, serverStatusLabel, ALERTS_EVENT, type ApiServer } from "@/lib/api";
import { Modal } from "@/components/ui-kit";
import { field, primary, useAction } from "@/lib/ui";
import { useAuth } from "@/components/auth/auth-provider";
import {
  Server,
  Search,
  Plus,
  MoreVertical,
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";

type ServerStatus = "Online" | "Offline" | "Maintenance";

type Project = {
  id: string;
  name: string;
  environments: { id: string; name: string }[];
};

const loadServers = () => fetchAll<ApiServer>("/servers");
const loadProjects = () => fetchAll<Project>("/projects");

const fields = [
  ["name", "Name", "text"],
  ["ipAddress", "IP address", "text"],
  ["provider", "Provider", "text"],
  ["region", "Region", "text"],
  ["cpu", "CPU cores", "number"],
  ["ramGb", "RAM (GB)", "number"],
  ["storageGb", "Storage (GB)", "number"],
] as const;

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--foreground)]";

const statusStyles: Record<ServerStatus, string> = {
  Online: "bg-green-500/10 text-green-600",
  Offline: "bg-red-500/10 text-red-500",
  Maintenance: "bg-amber-500/10 text-amber-600",
};

export default function InfrastructurePage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadServers);
  const loadSimulations = useCallback(
    () =>
      canWrite
        ? api<{ serverIds: string[] }>("/metrics/simulation")
        : Promise.resolve({ serverIds: [] as string[] }),
    [canWrite],
  );
  const simulations = useApi(loadSimulations);
  const simulated = simulations.data?.serverIds ?? [];
  const simulating = simulated.length > 0;

  useEffect(() => {
    if (!simulating) return;
    const timer = window.setInterval(reload, 5000);
    return () => window.clearInterval(timer);
  }, [simulating, reload]);

  const toggleSimulation = async (id: string) => {
    try {
      await api(`/metrics/simulation/${id}`, simulated.includes(id) ? "DELETE" : "POST");
      simulations.reload();
      reload();
    } catch (e) {
      window.alert((e as Error).message);
    }
  };
  const projects = useApi(loadProjects).data ?? [];
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState<ApiServer | null>(null);
  const action = useAction(reload);

  const saveServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries([
      ...fields.map(([key, , type]) => [key, type === "number" ? Number(form.get(key)) : String(form.get(key)).trim()]),
      ["status", form.get("status")],
    ]);
    if (await action.run(() => api(`/servers/${editing?.id}`, "PATCH", body))) setEditing(null);
  };
  const servers = useMemo(
    () =>
      (data ?? []).map((s) => ({
        ...s,
        ip: s.ipAddress,
        status: serverStatusLabel[s.status],
      })),
    [data],
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);

  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const matchesSearch =
        server.name.toLowerCase().includes(search.toLowerCase()) ||
        server.ip.includes(search);

      const matchesFilter =
        filter === "All" || server.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [servers, search, filter]);

  const onlineCount = servers.filter(
    (server) => server.status === "Online"
  ).length;

  const offlineCount = servers.filter(
    (server) => server.status === "Offline"
  ).length;

  const maintenanceCount = servers.filter(
    (server) => server.status === "Maintenance"
  ).length;

  const deleteServer = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this server?")) return;
    try {
      await api(`/servers/${id}`, "DELETE");
      window.dispatchEvent(new Event(ALERTS_EVENT));
      reload();
    } catch (e) {
      window.alert((e as Error).message);
    }
  };

  const createServer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    const form = new FormData(e.currentTarget);
    const [projectId, environmentId] = String(form.get("target")).split("|");
    const values = Object.fromEntries(
      fields.map(([key, , type]) => [
        key,
        type === "number" ? Number(form.get(key)) : String(form.get(key)).trim(),
      ]),
    );
    try {
      await api("/servers", "POST", { ...values, projectId, environmentId });
      setShowModal(false);
      reload();
    } catch (e) {
      setFormError((e as Error).message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page heading */}
<div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
  <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

  <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
    <div className="space-y-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
        <span>Workspace</span>
        <span className="text-[var(--text-muted)]">/</span>
        <span className="text-blue-500">Infrastructure</span>
      </div>

      {/* Title */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Server size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
              Infrastructure
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Infrastructure & Resource Management
            </p>
          </div>
        </div>
      </div>

      <p className="mt-1 text-sm text-[var(--text-secondary)]">
        Monitor your infrastructure, manage server resources and maintain visibility over your IT environment from one centralized workspace.
      </p>
    </div>

    {/* Actions */}
    <div className="relative flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-40" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
        </span>
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Infrastructure Active
        </span>
      </div>

      {canWrite && <button
        onClick={() => { setFormError(""); setShowModal(true); }}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
      >
        <Plus size={18} />
        Add Server
      </button>}
    </div>
  </div>
</div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Servers",
            value: servers.length,
            icon: Server,
            color: "text-blue-500",
          },
          {
            label: "Online",
            value: onlineCount,
            icon: Wifi,
            color: "text-green-500",
          },
          {
            label: "Offline",
            value: offlineCount,
            icon: WifiOff,
            color: "text-red-500",
          },
          {
            label: "Maintenance",
            value: maintenanceCount,
            icon: Wrench,
            color: "text-amber-500",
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
                <Icon size={40} className={item.color} />
              </div>

              <p className="mt-3 text-3xl font-bold text-[var(--foreground)]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Server table */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] p-5 md:flex-row md:items-center">
          <div>
            <h2 className="font-bold text-[var(--foreground)]">
              Server Inventory
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Overview of registered infrastructure servers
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
                placeholder="Search servers..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] py-2 pl-9 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-blue-500"
            >
              <option value="All">All statuses</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-4">Server</th>
                <th className="px-5 py-4">Environment</th>
                <th className="px-5 py-4">Resources</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)]">
              {filteredServers.map((server) => (
                <tr
                  key={server.id}
                  className="transition hover:bg-[var(--surface-secondary)]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[var(--foreground)]">
                      {server.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {server.ip} · {server.provider} · {server.region}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-500">
                      {server.environment.name}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Cpu size={14} />
                        {percent(server.latestMetric?.cpuPercent)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MemoryStick size={14} />
                        {percent(server.latestMetric?.ramPercent)}
                      </span>
                      <span className="flex items-center gap-1">
                        <HardDrive size={14} />
                        {server.storageGb} GB
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[server.status]}`}
                    >
                      {server.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    {canWrite && (
                      <button
                        onClick={() => toggleSimulation(server.id)}
                        className="mr-2 text-xs font-semibold text-blue-600"
                      >
                        {simulated.includes(server.id) ? "Pause simulation" : "Simulate"}
                      </button>
                    )}
                    {canWrite && (
                      <button
                        onClick={() => setEditing(data?.find((s) => s.id === server.id) ?? null)}
                        className="mr-2 text-xs font-semibold text-amber-600"
                      >
                        Edit
                      </button>
                    )}
                    {canWrite && <button
                      onClick={() => deleteServer(server.id)}
                      title="Delete server"
                      className="rounded-lg p-2 text-[var(--text-secondary)] transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <MoreVertical size={18} />
                    </button>}
                  </td>
                </tr>
              ))}

              {filteredServers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-[var(--text-secondary)]"
                  >
                    {error || (data ? "No servers found." : "Loading...")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--text-secondary)]">
          Showing {filteredServers.length} of {servers.length} servers
        </div>
      </div>

      {/* Add server placeholder */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                Add a server
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createServer} className="mt-4 max-h-[70vh] space-y-3 overflow-y-auto">
              {fields.map(([key, label, type]) => (
                <input key={key} name={key} type={type} min={1} required placeholder={label} aria-label={label} className={inputClass} />
              ))}
              <select name="target" required aria-label="Project and environment" className={inputClass}>
                <option value="">Project / environment</option>
                {projects.flatMap((project) =>
                  project.environments.map((env) => (
                    <option key={env.id} value={`${project.id}|${env.id}`}>
                      {project.name} / {env.name}
                    </option>
                  )),
                )}
              </select>
              {formError && <p className="text-sm text-red-500">{formError}</p>}
              <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
                Create server
              </button>
            </form>
          </div>
        </div>
      )}
      {editing && (
        <Modal title="Edit server" onClose={() => setEditing(null)}>
          <form onSubmit={saveServer} className="max-h-[70vh] space-y-3 overflow-y-auto">
            {fields.map(([key, label, type]) => (
              <label key={key} className="block text-sm">
                {label}
                <input name={key} type={type} min={1} required defaultValue={editing[key]} className={`${field} w-full`} />
              </label>
            ))}
            <label className="block text-sm">
              Status
              <select name="status" defaultValue={editing.status} className={`${field} w-full`}>
                {["ACTIVE", "INACTIVE", "MAINTENANCE", "UNAVAILABLE"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            {action.message && <p className="text-sm text-red-500">{action.message}</p>}
            <button type="submit" className={`${primary} w-full`}>Save changes</button>
          </form>
        </Modal>
      )}
    </div>
  );
}