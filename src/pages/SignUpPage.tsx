import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { CATEGORIES, type CategoryId } from "../data/categories";
import { useAuth } from "../context/AuthContext";
import { Shell } from "../components/Shell";
import { ApiError, checkEmailAvailable, checkNicknameAvailable } from "../lib/api";

type AvailabilityStatus = "idle" | "checking" | "available" | "taken";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignUpPage() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();

  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [interests, setInterests] = useState<CategoryId[]>(["os", "net", "algo"]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [nicknameStatus, setNicknameStatus] = useState<AvailabilityStatus>("idle");
  const [emailStatus, setEmailStatus] = useState<AvailabilityStatus>("idle");

  if (user) return <Navigate to="/" replace />;

  function toggleInterest(id: CategoryId) {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  }

  function handleNicknameChange(value: string) {
    setNickname(value);
    setNicknameStatus("idle");
  }

  function handleEmailChange(value: string) {
    setEmail(value);
    setEmailStatus("idle");
  }

  async function handleCheckNickname() {
    const trimmed = nickname.trim();
    if (trimmed.length < 2) {
      setError("닉네임은 2자 이상 입력해주세요.");
      return;
    }
    setError(null);
    setNicknameStatus("checking");
    const available = await checkNicknameAvailable(trimmed);
    setNicknameStatus(available ? "available" : "taken");
  }

  async function handleCheckEmail() {
    if (!EMAIL_RE.test(email)) {
      setError("올바른 이메일 형식이 아니에요.");
      return;
    }
    setError(null);
    setEmailStatus("checking");
    const available = await checkEmailAvailable(email);
    setEmailStatus(available ? "available" : "taken");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (nickname.trim().length < 2) {
      setError("닉네임은 2자 이상 입력해주세요.");
      return;
    }
    if (nicknameStatus !== "available") {
      setError("닉네임 중복확인을 해주세요.");
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError("올바른 이메일 형식이 아니에요.");
      return;
    }
    if (emailStatus !== "available") {
      setError("이메일 중복확인을 해주세요.");
      return;
    }
    if (password.length < 8) {
      setError("비밀번호는 8자 이상이어야 해요.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("비밀번호가 일치하지 않아요.");
      return;
    }
    if (interests.length === 0) {
      setError("관심 분야를 하나 이상 선택해주세요.");
      return;
    }

    setSubmitting(true);
    try {
      await signUp({ nickname, email, password, interests });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "가입 중 문제가 발생했어요.");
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
              하루 3문제, 면접 전에 끝내는
              <br />
              CS 개념 트레이닝
            </div>
          </div>
          <form className="auth-body" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="nickname">닉네임</label>
              <div className="field-row">
                <input
                  id="nickname"
                  type="text"
                  placeholder="터미널조련사"
                  value={nickname}
                  onChange={(e) => handleNicknameChange(e.target.value)}
                  autoComplete="nickname"
                />
                <button
                  type="button"
                  className="btn-check"
                  onClick={handleCheckNickname}
                  disabled={nicknameStatus === "checking"}
                >
                  중복확인
                </button>
              </div>
              {nicknameStatus === "checking" && <span className="field-hint">확인 중…</span>}
              {nicknameStatus === "available" && (
                <span className="field-hint field-hint-ok">사용 가능한 닉네임이에요.</span>
              )}
              {nicknameStatus === "taken" && (
                <span className="field-hint field-hint-bad">이미 사용 중인 닉네임이에요.</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="email">이메일</label>
              <div className="field-row">
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  autoComplete="email"
                />
                <button
                  type="button"
                  className="btn-check"
                  onClick={handleCheckEmail}
                  disabled={emailStatus === "checking"}
                >
                  중복확인
                </button>
              </div>
              {emailStatus === "checking" && <span className="field-hint">확인 중…</span>}
              {emailStatus === "available" && (
                <span className="field-hint field-hint-ok">사용 가능한 이메일이에요.</span>
              )}
              {emailStatus === "taken" && (
                <span className="field-hint field-hint-bad">이미 가입된 이메일이에요.</span>
              )}
            </div>
            <div className="field">
              <label htmlFor="password">비밀번호</label>
              <input
                id="password"
                type="password"
                placeholder="8자 이상"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <div className="field">
              <label htmlFor="password-confirm">비밀번호 확인</label>
              <input
                id="password-confirm"
                type="password"
                placeholder="비밀번호를 한 번 더 입력해주세요"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                autoComplete="new-password"
              />
              {passwordConfirm.length > 0 && password !== passwordConfirm && (
                <span className="field-hint field-hint-bad">비밀번호가 일치하지 않아요.</span>
              )}
              {passwordConfirm.length > 0 && password === passwordConfirm && (
                <span className="field-hint field-hint-ok">비밀번호가 일치해요.</span>
              )}
            </div>
            <div className="field">
              <label>관심 분야 (복수 선택)</label>
              <div className="chip-row">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    className={`chip${interests.includes(c.id) ? " picked" : ""}`}
                    onClick={() => toggleInterest(c.id)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="btn" type="submit" disabled={submitting} style={{ marginTop: 6 }}>
              {submitting ? "가입 중…" : "가입하고 시작하기"}
            </button>
            <div className="switch-line">
              <span>이미 계정이 있으신가요?</span>
              <Link to="/login">로그인</Link>
            </div>
          </form>
        </div>
      </div>
    </Shell>
  );
}
