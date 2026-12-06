
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { User, UserRole } from "@/lib/auth";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, role: UserRole) => boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem("cloudops-user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser) as User);
      } catch {
        localStorage.removeItem("cloudops-user");
      }
    }

    setLoading(false);
  }, []);

  const login = (email: string, role: UserRole) => {
    const names: Record<UserRole, string> = {
      admin: "Administrator",
      devops: "DevOps Engineer",
      viewer: "Viewer",
    };

    const newUser: User = {
      name: names[role],
      email,
      role,
    };

    localStorage.setItem("cloudops-user", JSON.stringify(newUser));
    setUser(newUser);

    return true;
  };

  const logout = () => {
    localStorage.removeItem("cloudops-user");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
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
