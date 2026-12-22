
"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { getRoleLabel } from "@/lib/auth";
import {
  Settings,
  User,
  Bell,
  ShieldCheck,
  Save,
  Monitor,
  Mail,
  Lock,
  Globe,
  Clock,
  CheckCircle2,
} from "lucide-react";

type SettingsTab = "General" | "Profile" | "Notifications" | "Security";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("General");

  const [general, setGeneral] = useState({
    platformName: "CloudOps Manager",
    timezone: "Africa/Tunis",
    refreshInterval: "30",
    dateFormat: "DD/MM/YYYY",
  });

  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user ? getRoleLabel(user.role) : "",
  });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [saveError, setSaveError] = useState("");

  const [notifications, setNotifications] = useState({
    critical: true,
    warning: true,
    info: false,
    email: true,
    dashboard: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: false,
    sessionTimeout: "30",
  });

  const [saved, setSaved] = useState(false);

  const tabs: {
    name: SettingsTab;
    icon: typeof Settings;
    description: string;
  }[] = [
    {
      name: "General",
      icon: Monitor,
      description: "Platform preferences and regional settings",
    },
    {
      name: "Profile",
      icon: User,
      description: "Manage your account information",
    },
    {
      name: "Notifications",
      icon: Bell,
      description: "Configure alerts and notification preferences",
    },
    {
      name: "Security",
      icon: ShieldCheck,
      description: "Manage account security and sessions",
    },
  ];

  const saveSettings = async () => {
    setSaveError("");
    try {
      if (activeTab === "Profile") {
        updateUser(
          await api("/auth/me", "PATCH", { name: profile.name, email: profile.email }),
        );
      }
      if (activeTab === "Security" && passwords.newPassword) {
        await api("/auth/me", "PATCH", passwords);
        setPasswords({ currentPassword: "", newPassword: "" });
      }
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setSaveError((e as Error).message);
    }
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          Workspace / <span className="text-blue-500">Settings</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Settings size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
              Settings
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Manage your CloudOps Manager preferences and configuration
            </p>
          </div>
        </div>
      </div>

      {/* Settings layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[250px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <p className="px-3 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Preferences
          </p>

          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.name;

              return (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)]"
                  }`}
                >
                  <Icon size={18} />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Content */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7">
          <div className="mb-7 border-b border-[var(--border)] pb-5">
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              {activeTab} Settings
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {tabs.find((tab) => tab.name === activeTab)?.description}
            </p>
          </div>

          {/* General */}
          {activeTab === "General" && (
            <div className="max-w-2xl space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Platform name
                </label>
                <input
                  value={general.platformName}
                  onChange={(e) =>
                    setGeneral({ ...general, platformName: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                  <Globe size={16} /> Timezone
                </label>
                <select
                  value={general.timezone}
                  onChange={(e) =>
                    setGeneral({ ...general, timezone: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)]"
                >
                  <option value="Africa/Tunis">Africa/Tunis</option>
                  <option value="Europe/Paris">Europe/Paris</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                  <Clock size={16} /> Dashboard refresh interval
                </label>
                <select
                  value={general.refreshInterval}
                  onChange={(e) =>
                    setGeneral({ ...general, refreshInterval: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)]"
                >
                  <option value="15">15 seconds</option>
                  <option value="30">30 seconds</option>
                  <option value="60">1 minute</option>
                  <option value="300">5 minutes</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Date format
                </label>
                <select
                  value={general.dateFormat}
                  onChange={(e) =>
                    setGeneral({ ...general, dateFormat: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)]"
                >
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                  <option>YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          )}

          {/* Profile */}
          {activeTab === "Profile" && (
            <div className="max-w-2xl space-y-6">
              <div className="flex items-center gap-4 rounded-xl bg-[var(--surface-secondary)] p-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-[var(--foreground)]">
                    {profile.name}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {profile.role}
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Full name
                </label>
                <input
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                  <Mail size={16} /> Email address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)] outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Role
                </label>
                <input
                  value={profile.role}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text-muted)]"
                />
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "Notifications" && (
            <div className="max-w-2xl space-y-5">
              <p className="text-sm text-[var(--text-secondary)]">
                Choose which events should generate notifications.
              </p>

              {[
                {
                  key: "critical" as const,
                  title: "Critical alerts",
                  description: "Immediate notifications for critical incidents",
                },
                {
                  key: "warning" as const,
                  title: "Warning alerts",
                  description: "Notifications when resource thresholds are exceeded",
                },
                {
                  key: "info" as const,
                  title: "Informational alerts",
                  description: "General system updates and activity",
                },
                {
                  key: "email" as const,
                  title: "Email notifications",
                  description: "Receive notifications by email",
                },
                {
                  key: "dashboard" as const,
                  title: "Dashboard notifications",
                  description: "Display notifications inside the application",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifications[item.key]}
                    onClick={() => toggleNotification(item.key)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      notifications[item.key] ? "bg-blue-600" : "bg-gray-400"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        notifications[item.key]
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Security */}
          {activeTab === "Security" && (
            <div className="max-w-2xl space-y-6">
              <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
                <ShieldCheck className="mt-0.5 shrink-0 text-blue-500" size={22} />
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    Account security
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    Review your security preferences and session configuration.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] p-4">
                <div className="flex items-start gap-3">
                  <Lock size={19} className="mt-1 text-blue-500" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Two-factor authentication
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Enable an additional authentication step.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={security.twoFactor}
                  onClick={() =>
                    setSecurity({
                      ...security,
                      twoFactor: !security.twoFactor,
                    })
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    security.twoFactor ? "bg-blue-600" : "bg-gray-400"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      security.twoFactor ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>

              {(["currentPassword", "newPassword"] as const).map((key) => (
                <input
                  key={key}
                  type="password"
                  value={passwords[key]}
                  onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                  placeholder={key === "currentPassword" ? "Current password" : "New password (8 characters minimum)"}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)]"
                />
              ))}

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
                  Session timeout
                </label>
                <select
                  value={security.sessionTimeout}
                  onChange={(e) =>
                    setSecurity({
                      ...security,
                      sessionTimeout: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--foreground)]"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>
          )}

          {/* Save */}
          <div className="mt-8 flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-[var(--text-secondary)]">
              {saveError || "Only profile and password changes are saved to the server."}
            </p>

            <button
              onClick={saveSettings}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
            >
              {saved ? <CheckCircle2 size={17} /> : <Save size={17} />}
              {saved ? "Saved" : "Save Changes"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
