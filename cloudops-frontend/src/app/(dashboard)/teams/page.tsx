"use client";

import { useState } from "react";
import { api, fetchAll, useApi } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { card, field, primary, useAction } from "@/lib/ui";

type Team = {
  id: string;
  name: string;
  description: string | null;
  _count: { members: number };
};

const loadTeams = () => fetchAll<Team>("/teams");

export default function TeamsPage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadTeams);
  const { message, run } = useAction(reload);
  const [editing, setEditing] = useState<Team | null>(null);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const ok = await run(() =>
      editing ? api(`/teams/${editing.id}`, "PATCH", body) : api("/teams", "POST", body),
    );
    if (ok) {
      setEditing(null);
      form.reset();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-[var(--foreground)]">Teams</h1>

      {canWrite && (
        <form key={editing?.id ?? "new"} onSubmit={save} className="flex flex-wrap gap-3">
          <input name="name" required placeholder="Team name" defaultValue={editing?.name} className={field} />
          <input name="description" placeholder="Description" defaultValue={editing?.description ?? ""} className={field} />
          <button type="submit" className={primary}>{editing ? "Save changes" : "Create team"}</button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)} className={field}>Cancel</button>
          )}
        </form>
      )}

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {(data ?? []).map((team) => (
          <div key={team.id} data-testid="team" className={card}>
            <h2 className="text-lg font-semibold">{team.name}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{team.description}</p>
            <p className="mt-2 text-sm">{team._count.members} project assignment(s)</p>
            {canWrite && (
              <div className="mt-3 space-x-3 text-sm">
                <button onClick={() => setEditing(team)} className="text-blue-600">Edit</button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete ${team.name}?`)) {
                      run(() => api(`/teams/${team.id}`, "DELETE"));
                    }
                  }}
                  className="text-red-500"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
