"use client";

import { useState } from "react";
import { api, fetchAll, useApi } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { card, field, primary, useAction } from "@/lib/ui";
import { Avatar, Modal } from "@/components/ui-kit";

type Team = {
  id: string;
  name: string;
  description: string | null;
  _count: { members: number };
};

type Member = { user: { name: string }; team: { id: string } | null };

const loadTeams = async () => {
  const [teams, projects] = await Promise.all([
    fetchAll<Team>("/teams"),
    fetchAll<{ id: string; name: string }>("/projects"),
  ]);
  const assignments = await Promise.all(
    projects.map(async (project) => ({
      project: project.name,
      members: await api<Member[]>(`/projects/${project.id}/members`),
    })),
  );
  return teams.map((team) => {
    const own = assignments.flatMap(({ project, members }) =>
      members.filter((m) => m.team?.id === team.id).map((m) => ({ project, name: m.user.name })),
    );
    return {
      ...team,
      people: [...new Set(own.map((a) => a.name))],
      projects: [...new Set(own.map((a) => a.project))],
    };
  });
};

export default function TeamsPage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadTeams);
  const { message, run } = useAction(reload);
  const [form, setForm] = useState<Team | "new" | null>(null);
  const [search, setSearch] = useState("");
  const editing = form === "new" ? null : form;
  const visible = (data ?? []).filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await run(() =>
      editing ? api(`/teams/${editing.id}`, "PATCH", body) : api("/teams", "POST", body),
    );
    if (ok) setForm(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">Teams</h1>
        <div className="flex gap-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search teams" className={field} />
          {canWrite && <button onClick={() => setForm("new")} className={primary}>New team</button>}
        </div>
      </div>

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((team) => (
          <div key={team.id} data-testid="team" className={`${card} flex flex-col gap-4`}>
            <div className="flex items-center gap-3">
              <Avatar name={team.name} />
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold">{team.name}</h2>
                <p className="text-sm text-[var(--text-secondary)]">{team.description || "No description"}</p>
              </div>
            </div>
            <div className="text-sm">
              <p className="mb-2 font-semibold">Members ({team.people.length})</p>
              <div className="flex flex-wrap gap-2">
                {team.people.map((name) => <Avatar key={name} name={name} />)}
                {team.people.length === 0 && <span className="text-[var(--text-secondary)]">Assign members from a project</span>}
              </div>
            </div>
            <div className="flex-1 text-sm">
              <p className="mb-2 font-semibold">Projects ({team.projects.length})</p>
              <div className="flex flex-wrap gap-2">
                {team.projects.map((name) => (
                  <span key={name} className="rounded-full bg-blue-500/10 px-3 py-1 text-blue-600">{name}</span>
                ))}
              </div>
            </div>
            {canWrite && (
              <div className="space-x-3 border-t border-[var(--border)] pt-3 text-sm">
                <button onClick={() => setForm(team)} className="text-blue-600">Edit</button>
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

      {form && (
        <Modal title={editing ? "Edit team" : "New team"} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <input name="name" required placeholder="Team name" defaultValue={editing?.name} className={`${field} w-full`} />
            <textarea name="description" placeholder="Description" defaultValue={editing?.description ?? ""} className={`${field} w-full`} />
            {message && <p className="text-sm text-red-500">{message}</p>}
            <button type="submit" className={`${primary} w-full`}>{editing ? "Save changes" : "Create team"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
