import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { categoryLabel } from "../data/categories";
import { formatKoreanDate } from "../lib/date";

export function MyPage() {
  const { user, logOut, setNotifyEnabled } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  async function handleLogout() {
    await logOut();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <div className="profile-card">
        <div className="avatar">{user.nickname.slice(0, 1)}</div>
        <div>
          <div className="profile-name">{user.nickname}</div>
          <div className="profile-email">
            {user.email} · {formatKoreanDate(user.joinedAt)} 가입
          </div>
        </div>
      </div>

      <div className="section-label">관심 분야</div>
      <div className="chip-row" style={{ marginBottom: 18 }}>
        {user.interests.length === 0 && <span className="chip">선택한 분야 없음</span>}
        {user.interests.map((id) => (
          <span className="chip picked" key={id}>
            {categoryLabel(id)}
          </span>
        ))}
      </div>

      <div className="section-label">알림</div>
      <div className="settings-row">
        <div>
          <div className="t">매일 아침 알림</div>
          <div className="s">08:00 · 오늘의 문제 준비 완료</div>
        </div>
        <button
          className={`toggle${user.notifyEnabled ? " on" : ""}`}
          onClick={() => setNotifyEnabled(!user.notifyEnabled)}
          aria-pressed={user.notifyEnabled}
        />
      </div>

      <div className="section-label" style={{ marginTop: 18 }}>
        계정
      </div>
      <button className="btn ghost" onClick={handleLogout}>
        로그아웃
      </button>
    </>
  );
}
