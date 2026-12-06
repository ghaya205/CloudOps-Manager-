
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  RefreshCw,
  Server,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Period = "1h" | "6h" | "24h" | "7d";

const monitoringData = {
  "1h": [
    { time: "18:00", cpu: 32, memory: 55, network: 40 },
    { time: "18:10", cpu: 38, memory: 58, network: 48 },
    { time: "18:20", cpu: 35, memory: 61, network: 42 },
    { time: "18:30", cpu: 48, memory: 64, network: 58 },
    { time: "18:40", cpu: 42, memory: 62, network: 51 },
    { time: "18:50", cpu: 55, memory: 68, network: 65 },
    { time: "19:00", cpu: 43, memory: 66, network: 55 },
  ],
  "6h": [
    { time: "14:00", cpu: 25, memory: 52, network: 35 },
    { time: "15:00", cpu: 35, memory: 56, network: 45 },
    { time: "16:00", cpu: 42, memory: 60, network: 48 },
    { time: "17:00", cpu: 38, memory: 63, network: 52 },
    { time: "18:00", cpu: 55, memory: 68, network: 65 },
    { time: "19:00", cpu: 43, memory: 66, network: 55 },
  ],
  "24h": [
    { time: "00:00", cpu: 20, memory: 48, network: 25 },
    { time: "04:00", cpu: 18, memory: 45, network: 20 },
    { time: "08:00", cpu: 32, memory: 55, network: 40 },
    { time: "12:00", cpu: 48, memory: 62, network: 58 },
    { time: "16:00", cpu: 42, memory: 60, network: 48 },
    { time: "20:00", cpu: 55, memory: 68, network: 65 },
  ],
  "7d": [
    { time: "Mon", cpu: 35, memory: 52, network: 35 },
    { time: "Tue", cpu: 42, memory: 58, network: 45 },
    { time: "Wed", cpu: 38, memory: 55, network: 40 },
    { time: "Thu", cpu: 48, memory: 62, network: 58 },
    { time: "Fri", cpu: 55, memory: 68, network: 65 },
    { time: "Sat", cpu: 30, memory: 50, network: 32 },
    { time: "Sun", cpu: 43, memory: 66, network: 55 },
  ],
};

const servers = [
  {
    name: "PROD-WEB-01",
    ip: "192.168.1.10",
    cpu: 42,
    memory: 68,
    storage: 54,
    status: "Online",
  },
  {
    name: "PROD-DB-01",
    ip: "192.168.1.20",
    cpu: 78,
    memory: 85,
    storage: 72,
    status: "Online",
  },
  {
    name: "DEV-APP-01",
    ip: "192.168.1.30",
    cpu: 25,
    memory: 40,
    storage: 35,
    status: "Online",
  },
  {
    name: "BACKUP-01",
    ip: "192.168.1.40",
    cpu: 0,
    memory: 0,
    storage: 88,
    status: "Offline",
  },
];

function getMetricStatus(value: number, warning: number, critical: number) {
  if (value >= critical) return "Critical";
  if (value >= warning) return "Warning";
  return "Normal";
}

function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  color,
  trend,
  description,
}: {
  title: string;
  value: string;
  unit?: string;
  icon: React.ElementType;
  color: string;
  trend: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          {title}
        </p>
        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-1">
        <span className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          {value}
        </span>
        {unit && (
          <span className="text-sm text-[var(--text-secondary)]">{unit}</span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs font-medium text-green-500">
          <TrendingDown size={14} />
          {trend}
        </span>
        <span className="text-xs text-[var(--text-secondary)]">
          {description}
        </span>
      </div>
    </div>
  );
}

function ResourceBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const status = getMetricStatus(value, 70, 90);

  const barColor =
    status === "Critical"
      ? "bg-red-500"
      : status === "Warning"
        ? "bg-amber-500"
        : "bg-blue-500";

  return (
    <div className="min-w-24 flex-1">
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-[var(--text-secondary)]">{label}</span>
        <span className="font-semibold text-[var(--foreground)]">
          {value}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function MonitoringPage() {
  const [period, setPeriod] = useState<Period>("24h");
  const [selectedMetric, setSelectedMetric] = useState<
    "cpu" | "memory" | "network"
  >("cpu");
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const chartData = useMemo(
    () => monitoringData[period],
    [period]
  );

  const refreshData = () => {
    setRefreshing(true);
    setLastUpdated(new Date());

    setTimeout(() => setRefreshing(false), 600);
  };

  const onlineServers = servers.filter(
    (server) => server.status === "Online"
  ).length;

  return (
    <div className="space-y-8">
      {/* Professional Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-blue-500">Monitoring</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                <Activity size={25} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
                  System Monitoring
                </h1>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Performance & Resource Monitoring
                </p>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
              Monitor CPU, memory, storage and network performance
              across your infrastructure in one centralized dashboard.
            </p>
          </div>

          <div className="relative flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Monitoring Active
              </span>
            </div>

            <button
              onClick={refreshData}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition hover:bg-[var(--surface-secondary)] disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="CPU Usage"
          value="42.8"
          unit="%"
          icon={Cpu}
          color="bg-blue-500/10 text-blue-500"
          trend="2.4%"
          description="vs previous period"
        />

        <MetricCard
          title="Memory Usage"
          value="68.2"
          unit="%"
          icon={MemoryStick}
          color="bg-purple-500/10 text-purple-500"
          trend="1.8%"
          description="vs previous period"
        />

        <MetricCard
          title="Storage Usage"
          value="54.6"
          unit="%"
          icon={HardDrive}
          color="bg-amber-500/10 text-amber-500"
          trend="0.6%"
          description="vs previous period"
        />

        <MetricCard
          title="Availability"
          value="99.98"
          unit="%"
          icon={Wifi}
          color="bg-green-500/10 text-green-500"
          trend="0.02%"
          description="service uptime"
        />
      </div>

      {/* Performance Chart */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[var(--foreground)]">
              Performance Overview
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Resource utilization over time
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["cpu", "memory", "network"] as const).map((metric) => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                  selectedMetric === metric
                    ? "bg-blue-600 text-white"
                    : "bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                }`}
              >
                {metric}
              </button>
            ))}
          </div>

          <div className="flex gap-1 rounded-xl bg-[var(--surface-secondary)] p-1">
            {(["1h", "6h", "24h", "7d"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setPeriod(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  period === item
                    ? "bg-blue-600 text-white shadow"
                    : "text-[var(--text-secondary)] hover:text-[var(--foreground)]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="metricGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "12px",
                  color: "var(--foreground)",
                }}
                formatter={(value) => [`${value}%`, selectedMetric]}
              />

              <Area
                type="monotone"
                dataKey={selectedMetric}
                stroke="#3B82F6"
                strokeWidth={3}
                fill="url(#metricGradient)"
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Clock size={14} />
          Last updated: {lastUpdated.toLocaleTimeString()}
        </div>
      </div>

      {/* Server Monitoring */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[var(--foreground)]">
              Server Resource Monitoring
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Resource utilization by server
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Server size={15} />
            {onlineServers} / {servers.length} servers online
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-4">Server</th>
                <th className="px-5 py-4">CPU</th>
                <th className="px-5 py-4">Memory</th>
                <th className="px-5 py-4">Storage</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)]">
              {servers.map((server) => (
                <tr
                  key={server.name}
                  className="hover:bg-[var(--surface-secondary)]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[var(--foreground)]">
                      {server.name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {server.ip}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <ResourceBar label="CPU" value={server.cpu} />
                  </td>

                  <td className="px-5 py-4">
                    <ResourceBar label="RAM" value={server.memory} />
                  </td>

                  <td className="px-5 py-4">
                    <ResourceBar label="Disk" value={server.storage} />
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        server.status === "Online"
                          ? "bg-green-500/10 text-green-600"
                          : "bg-red-500/10 text-red-500"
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

      {/* Monitoring Legend */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          Resource thresholds:
        </span>

        <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
          Normal: 0–69%
        </span>

        <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          Warning: 70–89%
        </span>

        <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          Critical: 90–100%
        </span>
      </div>
    </div>
  );
}
