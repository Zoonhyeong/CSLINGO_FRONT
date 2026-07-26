import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getStats, getTodayQuiz, submitToday } from "../lib/api";
import type { Question, StatsSummary } from "../lib/types";
import { ContribGrid } from "../components/ContribGrid";
import { Tag } from "../components/Tag";
import { categoryLabel } from "../data/categories";
import type { AppShellContext } from "../components/ProtectedLayout";

type Status = "loading" | "quiz" | "done";

export function HomePage() {
  const { user } = useAuth();
  const { refreshStreak } = useOutletContext<AppShellContext>();

  const [status, setStatus] = useState<Status>("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answers, setAnswers] = useState<{ questionId: number; selectedIndex: number }[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState<StatsSummary | null>(null);

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    Promise.all([getTodayQuiz(user.email), getStats(user.email)]).then(([quiz, s]) => {
      if (ignore) return;
      setStats(s);
      setQuestions(quiz.questions);
      if (quiz.completed) {
        setCorrectCount(quiz.correctCount ?? 0);
        setStatus("done");
      } else {
        setStatus("quiz");
      }
    });
    return () => {
      ignore = true;
    };
  }, [user]);

  if (!user) return null;

  const q = questions[index];

  function selectOption(i: number) {
    if (answered) return;
    setSelected(i);
  }

  async function handleAction() {
    if (!answered) {
      setAnswered(true);
      return;
    }
    if (selected === null) return;

    const nextAnswers = [...answers, { questionId: q.id, selectedIndex: selected }];
    if (index + 1 < questions.length) {
      setAnswers(nextAnswers);
      setIndex(index + 1);
      setSelected(null);
      setAnswered(false);
      return;
    }

    setSubmitting(true);
    const result = await submitToday(user!.email, nextAnswers);
    const freshStats = await getStats(user!.email);
    setStats(freshStats);
    setCorrectCount(result.correctCount);
    setStatus("done");
    setSubmitting(false);
    refreshStreak();
  }

  return (
    <>
      <div className="contrib-wrap">
        <div className="contrib-label">
          <span>최근 33일</span>
          <span>{stats ? `${stats.currentStreak}일 연속` : "…"}</span>
        </div>
        <ContribGrid levels={stats ? stats.contribLevels.slice(-33) : Array(33).fill(-1)} />
      </div>

      {status === "loading" && <div className="empty-state">오늘의 문제를 불러오는 중…</div>}

      {status === "quiz" && q && (
        <>
          <div className="qmeta">
            <span>
              오늘의 문제 {index + 1}/{questions.length}
            </span>
            <Tag tag={q.tag} label={categoryLabel(q.tag)} />
          </div>
          <div className="card">
            <div className="prompt">{q.prompt}</div>
            <div className="options">
              {q.options.map((opt, i) => {
                let cls = "opt";
                if (answered) {
                  if (i === q.correct) cls += " correct";
                  else if (i === selected) cls += " wrong";
                } else if (i === selected) {
                  cls += " selected";
                }
                return (
                  <button key={i} className={cls} disabled={answered} onClick={() => selectOption(i)}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {answered && <div className="explain show">{q.explain}</div>}
            <button
              className="btn"
              disabled={selected === null || submitting}
              onClick={handleAction}
            >
              {submitting
                ? "채점 중…"
                : !answered
                  ? "제출"
                  : index === questions.length - 1
                    ? "완료"
                    : "다음 문제"}
            </button>
          </div>
          <div className="dots">
            {questions.map((_, i) => (
              <div key={i} className={`dot${i < index ? " done" : i === index ? " active" : ""}`} />
            ))}
          </div>
        </>
      )}

      {status === "done" && (
        <div className="done-screen">
          <div className="big">
            {correctCount}/{questions.length}
          </div>
          <p>
            오늘의 3문제를 완료했어요.
            <br />
            내일 다시 만나요.
          </p>
          {correctCount < questions.length && (
            <Link to="/wrong" className="btn ghost" style={{ display: "block", textDecoration: "none" }}>
              틀린 문제 복습하기
            </Link>
          )}
        </div>
      )}
    </>
  );
}
