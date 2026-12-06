
"use client";

import { useMemo, useState } from "react";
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

type ServerItem = {
  id: number;
  name: string;
  ip: string;
  environment: string;
  os: string;
  cpu: number;
  memory: number;
  storage: number;
  status: ServerStatus;
};

const initialServers: ServerItem[] = [
  {
    id: 1,
    name: "PROD-WEB-01",
    ip: "192.168.1.10",
    environment: "Production",
    os: "Ubuntu 24.04",
    cpu: 42,
    memory: 68,
    storage: 54,
    status: "Online",
  },
  {
    id: 2,
    name: "PROD-DB-01",
    ip: "192.168.1.20",
    environment: "Production",
    os: "Ubuntu 22.04",
    cpu: 78,
    memory: 85,
    storage: 72,
    status: "Online",
  },
  {
    id: 3,
    name: "DEV-APP-01",
    ip: "192.168.1.30",
    environment: "Development",
    os: "Debian 12",
    cpu: 25,
    memory: 40,
    storage: 35,
    status: "Online",
  },
  {
    id: 4,
    name: "BACKUP-01",
    ip: "192.168.1.40",
    environment: "Backup",
    os: "Ubuntu 22.04",
    cpu: 0,
    memory: 0,
    storage: 88,
    status: "Offline",
  },
  {
    id: 5,
    name: "STAGING-01",
    ip: "192.168.1.50",
    environment: "Staging",
    os: "Rocky Linux 9",
    cpu: 12,
    memory: 32,
    storage: 45,
    status: "Maintenance",
  },
];

const statusStyles: Record<ServerStatus, string> = {
  Online: "bg-green-500/10 text-green-600",
  Offline: "bg-red-500/10 text-red-500",
  Maintenance: "bg-amber-500/10 text-amber-600",
};

export default function InfrastructurePage() {
  const [servers, setServers] = useState(initialServers);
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

  const deleteServer = (id: number) => {
    if (window.confirm("Are you sure you want to delete this server?")) {
      setServers((current) =>
        current.filter((server) => server.id !== id)
      );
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

      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
      >
        <Plus size={18} />
        Add Server
      </button>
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
                      {server.ip} · {server.os}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-500">
                      {server.environment}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        <Cpu size={14} />
                        {server.cpu}%
                      </span>
                      <span className="flex items-center gap-1">
                        <MemoryStick size={14} />
                        {server.memory}%
                      </span>
                      <span className="flex items-center gap-1">
                        <HardDrive size={14} />
                        {server.storage}%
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
                    <button
                      onClick={() => deleteServer(server.id)}
                      title="Delete server"
                      className="rounded-lg p-2 text-[var(--text-secondary)] transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredServers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-[var(--text-secondary)]"
                  >
                    No servers found.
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

            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              The server creation form will be implemented in the next step,
              together with validation and API integration.
            </p>

            <button
              onClick={() => setShowModal(false)}
              className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}