import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getStats } from "../lib/api";
import type { StatsSummary } from "../lib/types";
import { ContribGrid } from "../components/ContribGrid";
import { Tag } from "../components/Tag";

export function StatsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsSummary | null>(null);

  useEffect(() => {
    if (!user) return;
    getStats(user.email).then(setStats);
  }, [user]);

  if (!user) return null;
  if (!stats) return <div className="empty-state">불러오는 중…</div>;

  return (
    <>
      <div className="stat-grid">
        <div className="stat-tile">
          <div className="label">현재 스트릭</div>
          <div className="value amber">{stats.currentStreak}일</div>
        </div>
        <div className="stat-tile">
          <div className="label">최고 스트릭</div>
          <div className="value">{stats.longestStreak}일</div>
        </div>
        <div className="stat-tile">
          <div className="label">누적 풀이</div>
          <div className="value">{stats.totalQuestions}문제</div>
        </div>
        <div className="stat-tile">
          <div className="label">정답률</div>
          <div className="value mint">{stats.accuracyPct}%</div>
        </div>
      </div>

      <div className="section-label">최근 18주</div>
      <div className="contrib-wrap">
        <div className="contrib-scroll">
          <ContribGrid levels={stats.contribLevels} size="lg" />
        </div>
        <div className="legend">
          <span>
            <span className="swatch lvl-0">😡</span>접속 안함
          </span>
          <span>
            <span className="swatch lvl-1">🥹</span>1문제 정답
          </span>
          <span>
            <span className="swatch lvl-2">😊</span>2문제 정답
          </span>
          <span>
            <span className="swatch lvl-3">🥰</span>3문제 정답
          </span>
        </div>
      </div>

      <div className="section-label">분야별 정답률</div>
      {stats.categories.map((c) => (
        <div className="catbar-row" key={c.id}>
          <Tag tag={c.id} label={c.label} />
          <div className="catbar-track">
            <div className="catbar-fill" style={{ width: `${c.pct}%` }} />
          </div>
          <span className="catbar-pct">{c.total === 0 ? "–" : `${c.pct}%`}</span>
        </div>
      ))}
    </>
  );
}
