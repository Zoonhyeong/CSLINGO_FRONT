import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Shell } from "../components/Shell";
import { ApiError } from "../lib/api";

export function LoginPage() {
  const { user, logIn } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await logIn({ email, password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "로그인 중 문제가 발생했어요.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Shell>
      <div className="screen">
        <div className="scroll" style={{ paddingTop: 0 }}>
          <div className="auth-hero">
            <div className="logo">
              <span>CS</span>.daily
            </div>
            <div className="tagline">
              다시 오셨네요.
              <br />
              오늘의 3문제가 기다리고 있어요.
            </div>
          </div>
          <form className="auth-body" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">이메일</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="field">
              <label htmlFor="password">비밀번호</label>
              <input
                id="password"
                type="password"
                placeholder="비밀번호"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="btn" type="submit" disabled={submitting} style={{ marginTop: 6 }}>
              {submitting ? "로그인 중…" : "로그인"}
            </button>
            <div className="switch-line">
              <span>아직 계정이 없으신가요?</span>
              <Link to="/signup">회원가입</Link>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
