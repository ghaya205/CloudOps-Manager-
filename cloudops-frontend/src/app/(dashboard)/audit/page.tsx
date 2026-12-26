"use client";

import { useCallback, useState } from "react";
import { api, useApi, type Page } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { card, field } from "@/lib/ui";

type Entry = {
  id: string;
  userName: string;
  userEmail: string;
  action: string;
  resource: string;
  label: string | null;
  resourceId: string | null;
  createdAt: string;
};

const actions = ["create", "update", "delete", "acknowledge", "resolve", "comment", "start", "pause"];
const resources = ["users", "profile", "projects", "members", "environments", "teams", "servers", "applications", "alert-rules", "alerts", "simulation"];

export default function AuditPage() {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return <p className="text-[var(--text-secondary)]">Only administrators can review the audit trail.</p>;
  }
  return <AuditTable />;
}

function AuditTable() {
  const [filters, setFilters] = useState({ search: "", action: "", resource: "", from: "", to: "" });
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const query = new URLSearchParams({ page: String(page), limit: "20" });
    if (filters.search) query.set("search", filters.search);
    if (filters.action) query.set("action", filters.action);
    if (filters.resource) query.set("resource", filters.resource);
    if (filters.from) query.set("from", new Date(`${filters.from}T00:00:00`).toISOString());
    if (filters.to) query.set("to", new Date(`${filters.to}T23:59:59.999`).toISOString());
    return api<Page<Entry>>(`/audit-logs?${query}`);
  }, [filters, page]);
  const { data, error } = useApi(load);

  const change = (key: keyof typeof filters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-[var(--foreground)]">Audit trail</h1>

      <div className="flex flex-wrap gap-3">
        <input value={filters.search} onChange={(e) => change("search", e.target.value)} placeholder="Search user" className={field} />
        <select value={filters.action} onChange={(e) => change("action", e.target.value)} aria-label="Action" className={field}>
          <option value="">All actions</option>
          {actions.map((action) => <option key={action}>{action}</option>)}
        </select>
        <select value={filters.resource} onChange={(e) => change("resource", e.target.value)} aria-label="Resource" className={field}>
          <option value="">All resources</option>
          {resources.map((resource) => <option key={resource}>{resource}</option>)}
        </select>
        <input type="date" aria-label="From" value={filters.from} onChange={(e) => change("from", e.target.value)} className={field} />
        <input type="date" aria-label="To" value={filters.to} onChange={(e) => change("to", e.target.value)} className={field} />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead className="text-[var(--text-secondary)]">
            <tr>
              {["Date", "User", "Action", "Resource", "Item"].map((title) => (
                <th key={title} className="px-3 py-2">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.data.map((entry) => (
              <tr key={entry.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-3">{new Date(entry.createdAt).toLocaleString()}</td>
                <td className="px-3 py-3" title={entry.userEmail}>{entry.userName}</td>
                <td className="px-3 py-3 font-semibold">{entry.action}</td>
                <td className="px-3 py-3">{entry.resource}</td>
                <td className="px-3 py-3">{entry.label ?? entry.resourceId?.slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && data.data.length === 0 && <p className="p-3 text-sm text-[var(--text-secondary)]">No entries found.</p>}
      </div>

      <div className="flex items-center gap-3 text-sm text-[var(--foreground)]">
        <button onClick={() => setPage(page - 1)} disabled={page <= 1} className={`${field} disabled:opacity-40`}>Previous</button>
        <span>Page {page} of {data?.meta.totalPages ?? 1}</span>
        <button onClick={() => setPage(page + 1)} disabled={page >= (data?.meta.totalPages ?? 1)} className={`${field} disabled:opacity-40`}>Next</button>
      </div>
    </div>
  );
}
