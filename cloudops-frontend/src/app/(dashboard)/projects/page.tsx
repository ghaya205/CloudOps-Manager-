"use client";

import { useCallback, useState } from "react";
import { api, fetchAll, useApi } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { card, field, primary, useAction } from "@/lib/ui";
import { Avatar, Modal } from "@/components/ui-kit";

type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  _count: { servers: number; members: number };
};

type Details = {
  environments: { id: string; name: string }[];
  members: {
    id: string;
    role: string;
    user: { name: string };
    team: { name: string } | null;
  }[];
};

type Option = { id: string; name: string };

const statuses = ["PLANNED", "ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"];
const environmentNames = ["DEV", "STAGING", "PRODUCTION"];
const roles = ["MEMBER", "MANAGER", "OWNER"];
const loadProjects = () => fetchAll<Project>("/projects");

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-emerald-500/10 text-emerald-600",
  PLANNED: "bg-blue-500/10 text-blue-600",
  ON_HOLD: "bg-amber-500/10 text-amber-600",
  COMPLETED: "bg-violet-500/10 text-violet-600",
  ARCHIVED: "bg-slate-500/10 text-slate-500",
};

function Status({ value }: { value: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[value]}`}>
      {value.replace("_", " ")}
    </span>
  );
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadProjects);
  const { message, run } = useAction(reload);
  const [form, setForm] = useState<Project | "new" | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  const visible = (data ?? []).filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) && (!filter || p.status === filter),
  );
  const selected = visible.find((p) => p.id === selectedId) ?? visible[0];
  const editing = form === "new" ? null : form;

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const ok = await run(() =>
      editing ? api(`/projects/${editing.id}`, "PATCH", body) : api("/projects", "POST", body),
    );
    if (ok) setForm(null);
  };

  const remove = (project: Project) => {
    const warning = project._count.servers
      ? ` Its ${project._count.servers} server(s), their metrics and alerts will also be deleted.`
      : "";
    if (window.confirm(`Delete ${project.name}?${warning}`)) {
      run(() => api(`/projects/${project.id}`, "DELETE"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">Projects</h1>
        {canWrite && <button onClick={() => setForm("new")} className={primary}>New project</button>}
      </div>

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects" className={`${field} w-full`} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status" className={`${field} w-full`}>
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status.replace("_", " ")}</option>
            ))}
          </select>
          <div className="max-h-[60vh] space-y-2 overflow-y-auto">
            {visible.map((project) => (
              <button
                key={project.id}
                data-testid="project"
                onClick={() => setSelectedId(project.id)}
                className={`${card} block w-full text-left ${selected?.id === project.id ? "ring-2 ring-blue-600" : ""}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{project.name}</span>
                  <Status value={project.status} />
                </span>
                <span className="mt-2 block text-xs text-[var(--text-secondary)]">
                  {project._count.servers} server(s) · {project._count.members} member(s)
                </span>
              </button>
            ))}
            {data && visible.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No projects found.</p>}
          </div>
        </aside>

        {selected && (
          <section data-testid="detail" className={`${card} min-w-0`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">{selected.name}</h2>
                <p className="text-sm text-[var(--text-secondary)]">{selected.description || "No description"}</p>
              </div>
              {canWrite && (
                <div className="space-x-2">
                  <button onClick={() => setForm(selected)} className={field}>Edit</button>
                  <button onClick={() => remove(selected)} className={`${field} !text-red-500`}>Delete</button>
                </div>
              )}
            </div>
            <ProjectDetails key={selected.id} id={selected.id} canWrite={canWrite} onChange={reload} />
          </section>
        )}
      </div>

      {form && (
        <Modal title={editing ? "Edit project" : "New project"} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <input name="name" required placeholder="Project name" defaultValue={editing?.name} className={`${field} w-full`} />
            <textarea name="description" placeholder="Description" defaultValue={editing?.description ?? ""} className={`${field} w-full`} />
            <select name="status" aria-label="Status" defaultValue={editing?.status ?? "ACTIVE"} className={`${field} w-full`}>
              {statuses.map((status) => (
                <option key={status} value={status}>{status.replace("_", " ")}</option>
              ))}
            </select>
            {message && <p className="text-sm text-red-500">{message}</p>}
            <button type="submit" className={`${primary} w-full`}>{editing ? "Save changes" : "Create project"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function ProjectDetails({ id, canWrite, onChange }: { id: string; canWrite: boolean; onChange: () => void }) {
  const load = useCallback(async () => {
    const [project, users, teams] = await Promise.all([
      api<Details>(`/projects/${id}`),
      canWrite ? api<Option[]>("/projects/assignable-users") : Promise.resolve([]),
      canWrite ? fetchAll<Option>("/teams") : Promise.resolve([]),
    ]);
    return { project, users, teams };
  }, [id, canWrite]);
  const { data, error, reload } = useApi(load);
  const { message, run } = useAction(() => {
    reload();
    onChange();
  });
  const [adding, setAdding] = useState(false);

  const members = data?.project.members ?? [];
  const groups = [...new Set(members.map((m) => m.team?.name ?? "No team"))].sort();
  const used = data?.project.environments.map((env) => env.name) ?? [];
  const free = environmentNames.filter((name) => !used.includes(name));

  const addMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = Object.fromEntries([...new FormData(e.currentTarget)].filter(([, value]) => value !== ""));
    if (await run(() => api(`/projects/${id}/members`, "POST", body))) setAdding(false);
  };

  const remove = (path: string, label: string) => {
    if (window.confirm(`Remove ${label}? Anything that depends on it is deleted too.`)) {
      run(() => api(`/projects/${id}/${path}`, "DELETE"));
    }
  };

  return (
    <div className="mt-5 space-y-6 border-t border-[var(--border)] pt-5 text-sm">
      {(message || error) && <p className="text-red-500">{message || error}</p>}

      <div>
        <h3 className="mb-3 font-semibold">Environments</h3>
        <div className="flex flex-wrap items-center gap-2">
          {data?.project.environments.map((env) => (
            <span key={env.id} data-testid="environment" className="flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5">
              {env.name}
              {canWrite && <button onClick={() => remove(`environments/${env.id}`, env.name)} aria-label={`Remove ${env.name}`} className="text-red-500">×</button>}
            </span>
          ))}
          {canWrite && free.map((name) => (
            <button key={name} onClick={() => run(() => api(`/projects/${id}/environments`, "POST", { name }))} className="rounded-full border border-dashed border-blue-500 px-3 py-1.5 text-blue-600">
              + {name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Members by team</h3>
          {canWrite && <button onClick={() => setAdding(true)} className={primary}>Add member</button>}
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {groups.map((group) => {
            const list = members.filter((m) => (m.team?.name ?? "No team") === group);
            return (
              <div key={group} data-testid="group" className="rounded-xl border border-[var(--border)]">
                <p className="flex justify-between border-b border-[var(--border)] px-4 py-2 font-semibold">
                  {group}
                  <span className="text-[var(--text-secondary)]">{list.length}</span>
                </p>
                {list.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 px-4 py-2">
                    <Avatar name={member.user.name} />
                    <span className="min-w-0 flex-1 truncate">{member.user.name}</span>
                    {canWrite ? (
                      <>
                        <select value={member.role} aria-label={`Role of ${member.user.name}`} onChange={(e) => run(() => api(`/projects/${id}/members/${member.id}`, "PATCH", { role: e.target.value }))} className={field}>
                          {roles.map((role) => <option key={role}>{role}</option>)}
                        </select>
                        <button onClick={() => remove(`members/${member.id}`, member.user.name)} aria-label={`Remove ${member.user.name}`} className="text-red-500">×</button>
                      </>
                    ) : (
                      <span className="text-[var(--text-secondary)]">{member.role}</span>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {adding && (
        <Modal title="Add member" onClose={() => setAdding(false)}>
          <form onSubmit={addMember} className="space-y-3">
            <select name="userId" aria-label="User" required className={`${field} w-full`}>
              <option value="">User</option>
              {data?.users.filter((u) => !members.some((m) => m.user.name === u.name)).map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            <select name="role" aria-label="Project role" className={`${field} w-full`}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>
            <select name="teamId" aria-label="Team" className={`${field} w-full`}>
              <option value="">No team</option>
              {data?.teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
            {message && <p className="text-red-500">{message}</p>}
            <button type="submit" className={`${primary} w-full`}>Add to project</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
