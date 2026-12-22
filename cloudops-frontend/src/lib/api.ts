import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
export const TOKEN_KEY = "cloudops-token";
export const UNAUTHORIZED_EVENT = "cloudops-unauthorized";
export const ALERTS_EVENT = "cloudops-alerts-changed";

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the API server.");
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const error = await response.json().catch(() => null);
    const message = error?.message ?? response.statusText;
    throw new Error(Array.isArray(message) ? message.join(", ") : message);
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}

export type Page<T> = { data: T[]; meta: { total: number; totalPages: number } };

export async function fetchAll<T>(path: string): Promise<T[]> {
  const join = path.includes("?") ? "&" : "?";
  const items: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await api<Page<T>>(`${path}${join}limit=100&page=${page}`);
    items.push(...result.data);
    totalPages = result.meta.totalPages;
    page++;
  } while (page <= totalPages);

  return items;
}

export function useApi<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (!active) return;
        setData(result);
        setError("");
      })
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [load, version]);

  return { data, error, reload };
}

export type ApiServer = {
  id: string;
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ramGb: number;
  storageGb: number;
  ipAddress: string;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "UNAVAILABLE";
  environment: { name: string };
  latestMetric: { cpuPercent: number; ramPercent: number } | null;
};

export type ApiAlert = {
  id: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  status: "OPEN" | "ACKNOWLEDGED" | "RESOLVED";
  message: string;
  comment: string | null;
  openedAt: string;
  server: { name: string };
  rule: { metric: string } | null;
};

export type Summary = {
  counters: {
    servers: { total: number };
    openAlerts: { total: number; bySeverity: { CRITICAL: number } };
  };
  indicators: {
    averageCpuPercent: number | null;
    averageRamPercent: number | null;
    overallAvailabilityPercent: number | null;
  };
};

export type Trends = {
  usageTrend: { time: string; cpuPercent: number; ramPercent: number }[];
};

export const serverStatusLabel = {
  ACTIVE: "Online",
  INACTIVE: "Offline",
  UNAVAILABLE: "Offline",
  MAINTENANCE: "Maintenance",
} as const;

export const percent = (value: number | null | undefined) =>
  value == null ? "N/A" : `${Math.round(value * 10) / 10}%`;
