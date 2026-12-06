
"use client";

import {
  Server,
  Activity,
  AlertTriangle,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Cpu,
  HardDrive,
  MemoryStick,
  Clock,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { DashboardLayout } from "@/components/dashboard-layout";

const metrics = [
  {
    title: "Total Servers",
    value: "128",
    change: "+12.5%",
    positive: true,
    description: "vs last month",
    icon: Server,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Availability",
    value: "99.98%",
    change: "+0.4%",
    positive: true,
    description: "vs last month",
    icon: Activity,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Active Incidents",
    value: "08",
    change: "-15.2%",
    positive: true,
    description: "vs last month",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Critical Alerts",
    value: "03",
    change: "+2",
    positive: false,
    description: "vs last month",
    icon: Bell,
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

const cpuData = [
  { time: "08:00", cpu: 35, memory: 42 },
  { time: "09:00", cpu: 42, memory: 48 },
  { time: "10:00", cpu: 38, memory: 45 },
  { time: "11:00", cpu: 55, memory: 52 },
  { time: "12:00", cpu: 48, memory: 58 },
  { time: "13:00", cpu: 65, memory: 60 },
  { time: "14:00", cpu: 58, memory: 55 },
  { time: "15:00", cpu: 72, memory: 68 },
  { time: "16:00", cpu: 62, memory: 64 },
  { time: "17:00", cpu: 54, memory: 59 },
];

const servers = [
  {
    name: "PROD-WEB-01",
    ip: "10.0.1.10",
    type: "Web Server",
    cpu: 42,
    memory: 65,
    status: "Online",
  },
  {
    name: "PROD-DB-01",
    ip: "10.0.1.20",
    type: "Database",
    cpu: 78,
    memory: 82,
    status: "Warning",
  },
  {
    name: "API-SERVER-01",
    ip: "10.0.2.10",
    type: "Application",
    cpu: 28,
    memory: 45,
    status: "Online",
  },
  {
    name: "BACKUP-SRV-01",
    ip: "10.0.2.20",
    type: "Backup",
    cpu: 0,
    memory: 0,
    status: "Offline",
  },
];

const incidents = [
  {
    title: "High CPU Usage",
    server: "PROD-DB-01",
    severity: "Critical",
    time: "5 min ago",
  },
  {
    title: "Memory Threshold Exceeded",
    server: "PROD-WEB-02",
    severity: "Warning",
    time: "18 min ago",
  },
  {
    title: "Server Connection Lost",
    server: "BACKUP-SRV-01",
    severity: "Critical",
    time: "32 min ago",
  },
];

export default function Home() {
  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Monitor your cloud infrastructure in real time.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text-secondary)]">
            <Clock size={16} />
            Last 24 hours
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div key={metric.title} className="dashboard-card p-5">
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${metric.bg} ${metric.color}`}>
                    <Icon size={21} />
                  </div>
                  <button
                    className="text-[var(--text-muted)] hover:text-[var(--foreground)]"
                    aria-label={`More options for ${metric.title}`}
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <p className="mt-5 text-sm text-[var(--text-secondary)]">
                  {metric.title}
                </p>

                <div className="mt-1 flex items-end justify-between">
                  <h2 className="text-3xl font-bold text-[var(--foreground)]">
                    {metric.value}
                  </h2>

                  <span
                    className={`flex items-center gap-1 text-xs font-semibold ${
                      metric.positive ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {metric.positive ? (
                      <ArrowUpRight size={15} />
                    ) : (
                      <ArrowDownRight size={15} />
                    )}
                    {metric.change}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {metric.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

          <div className="dashboard-card p-6 xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-[var(--foreground)]">
                  Infrastructure Performance
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  CPU and memory utilization
                </p>
              </div>
              <button className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                Today
              </button>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cpuData}>
                  <defs>
                    <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="memoryGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="cpu"
                    stroke="#2563eb"
                    fill="url(#cpuGradient)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="memory"
                    stroke="#06b6d4"
                    fill="url(#memoryGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex gap-6 text-xs text-[var(--text-secondary)]">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                CPU Usage
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                Memory Usage
              </span>
            </div>
          </div>

          {/* Resource summary */}
          <div className="dashboard-card p-6">
            <h2 className="font-bold text-[var(--foreground)]">
              Resource Summary
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Overall infrastructure usage
            </p>

            <div className="mt-8 space-y-7">
              {[
                { name: "CPU Usage", value: 64, icon: Cpu, color: "bg-blue-600" },
                { name: "Memory Usage", value: 72, icon: MemoryStick, color: "bg-cyan-500" },
                { name: "Storage Usage", value: 48, icon: HardDrive, color: "bg-violet-500" },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.name}>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Icon size={17} />
                        {item.name}
                      </span>
                      <span className="text-sm font-bold text-[var(--foreground)]">
                        {item.value}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 rounded-xl bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-900">
                Infrastructure Health
              </p>
              <p className="mt-1 text-xs text-blue-700">
                Overall resource utilization is within expected limits.
              </p>
            </div>
          </div>
        </div>

        {/* Server table */}
        <div className="dashboard-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] p-6">
            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Server Infrastructure
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Overview of registered servers
              </p>
            </div>
            <button className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              View all
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--surface-secondary)] text-xs text-[var(--text-secondary)]">
                <tr>
                  <th className="px-6 py-4">SERVER</th>
                  <th className="px-6 py-4">TYPE</th>
                  <th className="px-6 py-4">CPU</th>
                  <th className="px-6 py-4">MEMORY</th>
                  <th className="px-6 py-4">STATUS</th>
                </tr>
              </thead>

              <tbody>
                {servers.map((server) => (
                  <tr
                    key={server.name}
                    className="border-t border-[var(--border)] transition hover:bg-[var(--surface-secondary)]"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[var(--foreground)]">
                        {server.name}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {server.ip}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-[var(--text-secondary)]">
                      {server.type}
                    </td>
                    <td className="px-6 py-4 text-[var(--foreground)]">
                      {server.cpu}%
                    </td>
                    <td className="px-6 py-4 text-[var(--foreground)]">
                      {server.memory}%
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          server.status === "Online"
                            ? "bg-emerald-100 text-emerald-700"
                            : server.status === "Warning"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {server.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent incidents */}
        <div className="dashboard-card p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[var(--foreground)]">
                Recent Incidents
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Latest infrastructure events
              </p>
            </div>
            <button className="text-sm font-semibold text-blue-600">
              View all
            </button>
          </div>

          <div className="space-y-5">
            {incidents.map((incident) => (
              <div
                key={incident.title}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4 last:border-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                    <AlertTriangle size={19} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {incident.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {incident.server} · {incident.time}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    incident.severity === "Critical"
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {incident.severity}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
