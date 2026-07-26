import { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getStats } from "../lib/api";
import { Header } from "./Header";
import { Shell } from "./Shell";
import { TabBar } from "./TabBar";

export interface AppShellContext {
  refreshStreak: () => void;
}

export function ProtectedLayout() {
  const { user } = useAuth();
  const [streak, setStreak] = useState<number | null>(null);

  const refreshStreak = useCallback(() => {
    if (!user) return;
    getStats(user.email).then((s) => setStreak(s.currentStreak));
  }, [user]);

  useEffect(() => {
    refreshStreak();
  }, [refreshStreak]);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <Shell>
      <div className="screen">
        <Header streak={streak} />
        <div className="scroll">
          <Outlet context={{ refreshStreak } satisfies AppShellContext} />
        </div>
        <TabBar />
      </div>
    </Shell>
  );
}
