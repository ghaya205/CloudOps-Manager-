"use client";

import { useCallback, useState } from "react";
import { api, fetchAll, useApi } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { card, field, primary, useAction } from "@/lib/ui";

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

export default function ProjectsPage() {
  const { user } = useAuth();
  const canWrite = user?.role !== "viewer";
  const { data, error, reload } = useApi(loadProjects);
  const { message, run } = useAction(reload);
  const [editing, setEditing] = useState<Project | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    const ok = await run(() =>
      editing ? api(`/projects/${editing.id}`, "PATCH", body) : api("/projects", "POST", body),
    );
    if (ok) {
      setEditing(null);
      form.reset();
    }
  };

  const remove = (project: Project) => {
    const warning = project._count.servers
      ? ` Its ${project._count.servers} server(s), their metrics and alerts will also be deleted.`
      : "";
    if (window.confirm(`Delete ${project.name}?${warning}`)) {
      run(() => api(`/projects/${project.id}`, "DELETE"));
    }
  };

  const visible = (data ?? []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-[var(--foreground)]">Projects</h1>

      {canWrite && (
        <form key={editing?.id ?? "new"} onSubmit={save} className="flex flex-wrap gap-3">
          <input name="name" required placeholder="Project name" defaultValue={editing?.name} className={field} />
          <input name="description" placeholder="Description" defaultValue={editing?.description ?? ""} className={field} />
          <select name="status" aria-label="Status" defaultValue={editing?.status ?? "ACTIVE"} className={field}>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <button type="submit" className={primary}>{editing ? "Save changes" : "Create project"}</button>
          {editing && (
            <button type="button" onClick={() => setEditing(null)} className={field}>Cancel</button>
          )}
        </form>
      )}

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects" className={field} />

      {(message || error) && <p className="text-sm text-red-500">{message || error}</p>}

      <div className="space-y-4">
        {visible.map((project) => (
          <div key={project.id} data-testid="project" className={card}>
            <h2 className="text-lg font-semibold">{project.name}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{project.description}</p>
            <p className="mt-2 text-sm">
              {project.status} · {project._count.servers} server(s) · {project._count.members} member(s)
            </p>
            <div className="mt-3 space-x-3 text-sm">
              <button onClick={() => setOpenId(openId === project.id ? null : project.id)} className="text-blue-600">
                {openId === project.id ? "Hide details" : "Details"}
              </button>
              {canWrite && (
                <>
                  <button onClick={() => setEditing(project)} className="text-amber-600">Edit</button>
                  <button onClick={() => remove(project)} className="text-red-500">Delete</button>
                </>
              )}
            </div>
            {openId === project.id && (
              <ProjectDetails id={project.id} canWrite={canWrite} onChange={reload} />
            )}
          </div>
        ))}
      </div>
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

  const submit = (path: string) => async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(
      [...new FormData(form)].filter(([, value]) => value !== ""),
    );
    if (await run(() => api(`/projects/${id}/${path}`, "POST", body))) form.reset();
  };

  const remove = (path: string, label: string) => {
    if (window.confirm(`Remove ${label}? Anything that depends on it is deleted too.`)) {
      run(() => api(`/projects/${id}/${path}`, "DELETE"));
    }
  };

  return (
    <div className="mt-4 grid gap-6 border-t border-[var(--border)] pt-4 text-sm md:grid-cols-2">
      <div className="space-y-2">
        <h3 className="font-semibold">Environments</h3>
        {data?.project.environments.map((env) => (
          <p key={env.id}>
            {env.name}
            {canWrite && (
              <button onClick={() => remove(`environments/${env.id}`, env.name)} className="ml-3 text-red-500">Remove</button>
            )}
          </p>
        ))}
        {canWrite && (
          <form onSubmit={submit("environments")} className="flex gap-2">
            <select name="name" aria-label="Environment" className={field}>
              {environmentNames.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <button type="submit" className={primary}>Add environment</button>
          </form>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold">Members</h3>
        {data?.project.members.map((member) => (
          <p key={member.id}>
            {member.user.name} · {member.role}
            {member.team && ` · ${member.team.name}`}
            {canWrite && (
              <button onClick={() => remove(`members/${member.id}`, member.user.name)} className="ml-3 text-red-500">Remove</button>
            )}
          </p>
        ))}
        {canWrite && (
          <form onSubmit={submit("members")} className="flex flex-wrap gap-2">
            <select name="userId" aria-label="User" required className={field}>
              <option value="">User</option>
              {data?.users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            <select name="role" aria-label="Project role" className={field}>
              {roles.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
            <select name="teamId" aria-label="Team" className={field}>
              <option value="">No team</option>
              {data?.teams.map((team) => (
                <option key={team.id} value={team.id}>{team.name}</option>
              ))}
            </select>
            <button type="submit" className={primary}>Add member</button>
          </form>
        )}
      </div>

      {(message || error) && <p className="text-red-500">{message || error}</p>}
    </div>
  );
}
