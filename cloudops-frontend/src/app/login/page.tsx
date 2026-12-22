
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Cloud,
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Server,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import type { UserRole } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("admin");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.push("/");
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  };

  const roles = [
    {
      id: "admin" as UserRole,
      name: "Administrator",
      description: "Full platform access",
      icon: ShieldCheck,
    },
    {
      id: "devops" as UserRole,
      name: "DevOps Engineer",
      description: "Infrastructure and operations",
      icon: Server,
    },
    {
      id: "viewer" as UserRole,
      name: "Viewer",
      description: "Read-only access",
      icon: Eye,
    },
  ];

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-[var(--background)]">
      <section className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 xl:p-16">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <Cloud size={27} />
          </div>
          <div>
            <h1 className="text-xl font-bold">CloudOps Manager</h1>
            <p className="text-xs text-slate-400">Cloud Infrastructure Platform</p>
          </div>
        </div>

        <div className="max-w-lg">
          <div className="inline-flex items-center gap-2 text-blue-400 text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            Infrastructure intelligence platform
          </div>

          <h2 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
            Manage your cloud infrastructure with confidence.
          </h2>

          <p className="text-slate-400 text-lg leading-relaxed">
            Monitor resources, detect incidents, and maintain visibility
            across your infrastructure from one intelligent dashboard.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-12">
            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <Server className="text-blue-400 mb-3" />
              <p className="font-semibold">Infrastructure</p>
              <p className="text-xs text-slate-400 mt-1">Centralized visibility</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <ShieldCheck className="text-green-400 mb-3" />
              <p className="font-semibold">Operations</p>
              <p className="text-xs text-slate-400 mt-1">Incident management</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          © 2026 CloudOps Manager. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="bg-blue-600 text-white p-3 rounded-xl">
              <Cloud size={25} />
            </div>
            <span className="text-xl font-bold text-[var(--foreground)]">
              CloudOps Manager
            </span>
          </div>

          <div className="mb-8">
            <p className="text-blue-600 font-semibold text-sm mb-3">
              WELCOME BACK
            </p>
            <h2 className="text-3xl font-bold text-[var(--foreground)]">
              Sign in to your account
            </h2>
            <p className="text-[var(--text-secondary)] mt-2">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                Access role
              </label>

              <div className="grid grid-cols-3 gap-2">
                {roles.map((item) => {
                  const Icon = item.icon;
                  const selected = role === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRole(item.id);
                        setEmail(
                          item.id === "admin"
                            ? "admin@example.com"
                            : item.id === "devops"
                              ? "devops@example.com"
                              : "viewer@example.com"
                        );
                      }}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border text-center transition ${
                        selected
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-[var(--border)] text-[var(--text-secondary)] hover:border-blue-300"
                      }`}
                    >
                      <Icon size={21} />
                      <span className="text-xs font-semibold">
                        {item.name === "Administrator"
                          ? "Admin"
                          : item.name === "DevOps Engineer"
                            ? "DevOps"
                            : "Viewer"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-[var(--foreground)]">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition"
            >
              {submitting ? "Signing in..." : "Sign in"}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-xs text-center text-[var(--text-muted)] mt-8">
            Accounts are created by your administrator.
          </p>
        </div>
      </section>
    </main>
  );
}
