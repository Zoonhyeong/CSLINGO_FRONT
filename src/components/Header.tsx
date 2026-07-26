export function Header({ streak }: { streak: number | null }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span>CS</span>.daily
      </div>
      <div className="streak">🔥 {streak === null ? "…" : `${streak}일째`}</div>
    </header>
  );
}
