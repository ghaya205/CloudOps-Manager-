"use client";

import { useState } from "react";
import { api, fetchAll, useApi, type ApiServer } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { Modal } from "@/components/ui-kit";
import { card, field, primary, useAction } from "@/lib/ui";

type Application = {
  id: string;
  name: string;
  version: string;
  status: "RUNNING" | "STOPPED" | "DEPLOYING" | "FAILED";
  server: { id: string; name: string };
  environment: { name: string };
};

const statuses = ["RUNNING", "STOPPED", "DEPLOYING", "FAILED"] as const;
const statusStyles = {
  RUNNING: "bg-emerald-500/10 text-emerald-600",
  STOPPED: "bg-slate-500/10 text-slate-500",
  DEPLOYING: "bg-blue-500/10 text-blue-600",
  FAILED: "bg-red-500/10 text-red-600",
};
const loadApplications = () => fetchAll<Application>("/applications");
const loadServers = () => fetchAll<ApiServer>("/servers");

export default function ApplicationsPage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadApplications);
  const servers = useApi(loadServers).data ?? [];
  const { message, run } = useAction(reload);
  const [form, setForm] = useState<Application | "new" | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const editing = form === "new" ? null : form;

  const visible = (data ?? []).filter(
    (app) =>
      `${app.name} ${app.server.name}`.toLowerCase().includes(search.toLowerCase()) &&
      (!filter || app.status === filter),
  );

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await run(() =>
      editing ? api(`/applications/${editing.id}`, "PATCH", body) : api("/applications", "POST", body),
    );
    if (ok) setForm(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">Applications</h1>
        {canWrite && <button onClick={() => setForm("new")} className={primary}>New application</button>}
      </div>

      <div className="flex flex-wrap gap-3">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by application or server" className={field} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className={field}>
          <option value="">All statuses</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
      </div>

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-left text-sm">
          <thead className="text-[var(--text-secondary)]">
            <tr>
              {["Application", "Version", "Server", "Environment", "Status", ...(canWrite ? ["Actions"] : [])].map((title) => (
                <th key={title} className="px-3 py-2">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((app) => (
              <tr key={app.id} className="border-t border-[var(--border)]">
                <td className="px-3 py-3 font-semibold">{app.name}</td>
                <td className="px-3 py-3">{app.version}</td>
                <td className="px-3 py-3">{app.server.name}</td>
                <td className="px-3 py-3">{app.environment.name}</td>
                <td className="px-3 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[app.status]}`}>{app.status}</span>
                </td>
                {canWrite && (
                  <td className="space-x-3 px-3 py-3">
                    <button onClick={() => setForm(app)} className="text-blue-600">Edit</button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete ${app.name}?`)) {
                          run(() => api(`/applications/${app.id}`, "DELETE"));
                        }
                      }}
                      className="text-red-500"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {data && visible.length === 0 && <p className="p-3 text-sm text-[var(--text-secondary)]">No applications found.</p>}
      </div>

      {form && (
        <Modal title={editing ? "Edit application" : "New application"} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <input name="name" required placeholder="Application name" defaultValue={editing?.name} className={`${field} w-full`} />
            <input name="version" required placeholder="Version" defaultValue={editing?.version} className={`${field} w-full`} />
            {!editing && (
              <select name="serverId" aria-label="Server" required className={`${field} w-full`}>
                <option value="">Server</option>
                {servers.map((server) => (
                  <option key={server.id} value={server.id}>{server.name} ({server.environment.name})</option>
                ))}
              </select>
            )}
            <select name="status" aria-label="Status" defaultValue={editing?.status ?? "RUNNING"} className={`${field} w-full`}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
            {message && <p className="text-sm text-red-500">{message}</p>}
            <button type="submit" className={`${primary} w-full`}>{editing ? "Save changes" : "Create application"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
