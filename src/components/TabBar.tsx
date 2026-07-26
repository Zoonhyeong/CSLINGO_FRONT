import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/", glyph: "▣", label: "오늘의 문제", end: true },
  { to: "/wrong", glyph: "✎", label: "오답노트", end: false },
  { to: "/stats", glyph: "▤", label: "통계", end: false },
  { to: "/my", glyph: "◍", label: "마이", end: false },
];

export function TabBar() {
  return (
    <nav className="tabbar">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) => `tab${isActive ? " active" : ""}`}
        >
          <span className="glyph">{t.glyph}</span>
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
