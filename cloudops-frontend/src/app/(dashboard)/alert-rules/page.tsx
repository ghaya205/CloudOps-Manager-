"use client";

import { useState } from "react";
import { api, fetchAll, useApi, type ApiServer } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";

type Rule = {
  id: string;
  metric: "CPU" | "RAM" | "AVAILABILITY";
  operator: "GT" | "GTE" | "LT" | "LTE";
  threshold: number;
  severity: "INFO" | "WARNING" | "CRITICAL";
  enabled: boolean;
  server: { id: string; name: string } | null;
};

const symbols = { GT: ">", GTE: ">=", LT: "<", LTE: "<=" } as const;
const loadRules = () => fetchAll<Rule>("/alert-rules");
const loadServers = () => fetchAll<ApiServer>("/servers");
const field =
  "rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--foreground)]";

export default function AlertRulesPage() {
  const { user } = useAuth();
  if (user?.role === "viewer") {
    return <p className="text-[var(--text-secondary)]">You cannot manage alert rules.</p>;
  }
  return <RuleManager />;
}

function RuleManager() {
  const { data, error, reload } = useApi(loadRules);
  const servers = useApi(loadServers).data ?? [];
  const [editing, setEditing] = useState<Rule | null>(null);
  const [message, setMessage] = useState("");

  const run = async (request: () => Promise<unknown>) => {
    setMessage("");
    try {
      await request();
      reload();
      return true;
    } catch (e) {
      setMessage((e as Error).message);
      return false;
    }
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const serverId = String(values.get("serverId") ?? "");
    const body = {
      metric: values.get("metric"),
      operator: values.get("operator"),
      threshold: Number(values.get("threshold")),
      severity: values.get("severity"),
      ...(!editing && serverId && { serverId }),
    };
    const ok = await run(() =>
      editing
        ? api(`/alert-rules/${editing.id}`, "PATCH", body)
        : api("/alert-rules", "POST", body),
    );
    if (ok) {
      setEditing(null);
      form.reset();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-[var(--foreground)]">Alert rules</h1>

      <form key={editing?.id ?? "new"} onSubmit={save} className="flex flex-wrap gap-3">
        <select name="metric" aria-label="Metric" defaultValue={editing?.metric ?? "CPU"} className={field}>
          <option>CPU</option>
          <option>RAM</option>
        </select>
        <select name="operator" aria-label="Operator" defaultValue={editing?.operator ?? "GT"} className={field}>
          {Object.entries(symbols).map(([value, symbol]) => (
            <option key={value} value={value}>{symbol}</option>
          ))}
        </select>
        <input name="threshold" type="number" min={0} max={100} step="any" required placeholder="Threshold %" defaultValue={editing?.threshold} className={field} />
        <select name="severity" aria-label="Severity" defaultValue={editing?.severity ?? "WARNING"} className={field}>
          <option>INFO</option>
          <option>WARNING</option>
          <option>CRITICAL</option>
        </select>
        {!editing && (
          <select name="serverId" aria-label="Server" className={field}>
            <option value="">All servers</option>
            {servers.map((server) => (
              <option key={server.id} value={server.id}>{server.name}</option>
            ))}
          </select>
        )}
        <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
          {editing ? "Save changes" : "Create rule"}
        </button>
        {editing && (
          <button type="button" onClick={() => setEditing(null)} className={field}>
            Cancel
          </button>
        )}
      </form>

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-sm text-[var(--foreground)]">
          <thead className="text-[var(--text-secondary)]">
            <tr>
              {["Condition", "Severity", "Server", "Status", "Actions"].map((title) => (
                <th key={title} className="px-4 py-3">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((rule) => (
              <tr key={rule.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3">{rule.metric} {symbols[rule.operator]} {rule.threshold}%</td>
                <td className="px-4 py-3">{rule.severity}</td>
                <td className="px-4 py-3">{rule.server?.name ?? "All servers"}</td>
                <td className="px-4 py-3">{rule.enabled ? "Enabled" : "Disabled"}</td>
                <td className="space-x-3 px-4 py-3">
                  <button onClick={() => setEditing(rule)} className="text-blue-600">Edit</button>
                  <button onClick={() => run(() => api(`/alert-rules/${rule.id}`, "PATCH", { enabled: !rule.enabled }))} className="text-amber-600">
                    {rule.enabled ? "Disable" : "Enable"}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Delete this rule?")) {
                        run(() => api(`/alert-rules/${rule.id}`, "DELETE"));
                      }
                    }}
                    className="text-red-500"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
