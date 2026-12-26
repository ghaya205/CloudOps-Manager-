
export type UserRole = "admin" | "devops" | "viewer";

export type User = {
  name: string;
  email: string;
  role: UserRole;
};

export const DEMO_USERS: User[] = [
  {
    name: "Administrator",
    email: "admin@cloudops.com",
    role: "admin",
  },
  {
    name: "DevOps Engineer",
    email: "devops@cloudops.com",
    role: "devops",
  },
  {
    name: "Viewer",
    email: "viewer@cloudops.com",
    role: "viewer",
  },
];

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    admin: "Administrator",
    devops: "DevOps Engineer",
    viewer: "Viewer",
  };

  return labels[role];
}

export function hasPermission(
  role: UserRole,
  section: string
): boolean {
  const permissions: Record<UserRole, string[]> = {
    admin: [
      "overview",
      "infrastructure",
      "monitoring",
      "incidents",
      "alerts",
      "audit",
      "alert-rules",
      "users",
      "projects",
      "teams",
      "applications",
      "settings",
    ],
    devops: [
      "overview",
      "infrastructure",
      "monitoring",
      "incidents",
      "alerts",
      "alert-rules",
      "projects",
      "teams",
      "applications",
      "settings",
    ],
    viewer: [
      "overview",
      "infrastructure",
      "monitoring",
      "incidents",
      "alerts",
      "projects",
      "teams",
      "applications",
      "settings",
    ],
  };

  return permissions[role]?.includes(section) ?? false;
}