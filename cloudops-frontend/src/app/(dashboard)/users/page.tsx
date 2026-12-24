"use client";

import { useState } from "react";
import { api, fetchAll, useApi } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";

type Account = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "DEVOPS" | "VIEWER";
  active: boolean;
};

const roles = ["ADMIN", "DEVOPS", "VIEWER"] as const;
const loadUsers = () => fetchAll<Account>("/users");
const field =
  "rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-3 py-2 text-sm text-[var(--foreground)]";

export default function UsersPage() {
  const { user } = useAuth();
  if (user?.role !== "admin") {
    return <p className="text-[var(--text-secondary)]">Only administrators can manage users.</p>;
  }
  return <UserManager currentEmail={user.email} />;
}

function UserManager({ currentEmail }: { currentEmail: string }) {
  const { data, error, reload } = useApi(loadUsers);
  const [editing, setEditing] = useState<Account | null>(null);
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
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const { password, ...rest } = values;
    const body = password ? values : rest;
    const ok = await run(() =>
      editing
        ? api(`/users/${editing.id}`, "PATCH", body)
        : api("/users", "POST", body),
    );
    if (ok) {
      setEditing(null);
      form.reset();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-[var(--foreground)]">Users</h1>

      <form key={editing?.id ?? "new"} onSubmit={save} className="flex flex-wrap gap-3">
        <input name="name" required placeholder="Name" defaultValue={editing?.name} className={field} />
        <input name="email" type="email" required placeholder="Email" defaultValue={editing?.email} className={field} />
        <input name="password" type="password" minLength={8} required={!editing} placeholder={editing ? "New password (optional)" : "Password"} autoComplete="new-password" className={field} />
        <select name="role" aria-label="Role" defaultValue={editing?.role ?? "VIEWER"} className={field}>
          {roles.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </select>
        <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
          {editing ? "Save changes" : "Create user"}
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
              {["Name", "Email", "Role", "Status", "Actions"].map((title) => (
                <th key={title} className="px-4 py-3">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((account) => (
              <tr key={account.id} className="border-t border-[var(--border)]">
                <td className="px-4 py-3">{account.name}</td>
                <td className="px-4 py-3">{account.email}</td>
                <td className="px-4 py-3">{account.role}</td>
                <td className="px-4 py-3">{account.active ? "Active" : "Deactivated"}</td>
                <td className="space-x-3 px-4 py-3">
                  <button onClick={() => setEditing(account)} className="text-blue-600">Edit</button>
                  {account.email !== currentEmail && (
                    <>
                      <button onClick={() => run(() => api(`/users/${account.id}`, "PATCH", { active: !account.active }))} className="text-amber-600">
                        {account.active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete ${account.email}?`)) {
                            run(() => api(`/users/${account.id}`, "DELETE"));
                          }
                        }}
                        className="text-red-500"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
