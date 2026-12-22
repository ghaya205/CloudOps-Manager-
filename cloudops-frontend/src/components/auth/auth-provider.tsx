
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { User, UserRole } from "@/lib/auth";
import { api, TOKEN_KEY, UNAUTHORIZED_EVENT } from "@/lib/api";

type ApiUser = { name: string; email: string; role: "ADMIN" | "DEVOPS" | "VIEWER" };

const toUser = (u: ApiUser): User => ({
  name: u.name,
  email: u.email,
  role: u.role.toLowerCase() as UserRole,
});

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  updateUser: (user: ApiUser) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    router.push("/login");
  }, [router]);

  useEffect(() => {
    localStorage.removeItem("cloudops-user");
    const restore = localStorage.getItem(TOKEN_KEY)
      ? api<ApiUser>("/auth/me").then((me) => setUser(toUser(me)))
      : Promise.resolve();
    restore.catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const login = async (email: string, password: string) => {
    const result = await api<{ accessToken: string; user: ApiUser }>(
      "/auth/login",
      "POST",
      { email, password },
    );
    localStorage.setItem(TOKEN_KEY, result.accessToken);
    setUser(toUser(result.user));
  };

  const updateUser = (next: ApiUser) => setUser(toUser(next));

  return (
    <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
