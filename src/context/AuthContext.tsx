import { createContext, useContext, useState, type ReactNode } from "react";
import * as api from "../lib/api";
import type { CategoryId } from "../data/categories";
import type { User } from "../lib/types";

interface AuthContextValue {
  user: User | null;
  signUp: (input: { nickname: string; email: string; password: string; interests: CategoryId[] }) => Promise<void>;
  logIn: (input: { email: string; password: string }) => Promise<void>;
  logOut: () => Promise<void>;
  setNotifyEnabled: (enabled: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => api.getSessionUser());

  const value: AuthContextValue = {
    user,
    async signUp(input) {
      const u = await api.signUp(input);
      setUser(u);
    },
    async logIn(input) {
      const u = await api.logIn(input);
      setUser(u);
    },
    async logOut() {
      await api.logOut();
      setUser(null);
    },
    async setNotifyEnabled(enabled) {
      if (!user) return;
      await api.updateNotifyPref(user.email, enabled);
      setUser({ ...user, notifyEnabled: enabled });
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
