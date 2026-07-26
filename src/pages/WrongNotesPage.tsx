import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getWrongNotes, retryWrongNote } from "../lib/api";
import type { WrongNote } from "../lib/types";
import { CATEGORIES, categoryLabel, type CategoryId } from "../data/categories";
import { Tag } from "../components/Tag";
import { formatKoreanDate } from "../lib/date";

const FILTERS: { id: CategoryId | "all"; label: string }[] = [
  { id: "all", label: "전체" },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

export function WrongNotesPage() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<WrongNote[] | null>(null);
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [retrySelected, setRetrySelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    getWrongNotes(user.email).then(setNotes);
  }, [user]);

  if (!user) return null;

  const list = notes === null ? null : filter === "all" ? notes : notes.filter((n) => n.tag === filter);

  function startRetry(note: WrongNote) {
    setRetryingId(note.id);
    setRetrySelected(null);
  }

  async function submitRetry(note: WrongNote) {
    if (retrySelected === null || !user) return;
    setBusy(true);
    const res = await retryWrongNote(user.email, note.id, retrySelected);
    if (res.correct) {
      setNotes((prev) => (prev ? prev.filter((n) => n.id !== note.id) : prev));
      setExpandedId(null);
    } else {
      setNotes((prev) =>
        prev ? prev.map((n) => (n.id === note.id ? { ...n, yourIndex: retrySelected } : n)) : prev
      );
    }
    setRetryingId(null);
    setRetrySelected(null);
    setBusy(false);
  }

  return (
    <>
      <div className="section-label">누적 오답 {notes?.length ?? 0}개</div>
      <div className="filter-row">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`filter-chip${filter === f.id ? " active" : ""}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list === null && <div className="empty-state">불러오는 중…</div>}

      {list !== null && list.length === 0 && (
        <div className="empty-state">
          이 분야는 아직 틀린 문제가 없어요.
          <br />
          좋은 신호예요 🎉
        </div>
      )}

      {list?.map((note) => {
        const expanded = expandedId === note.id;
        const isRetrying = retryingId === note.id;
        return (
          <div className="wnote" key={note.id}>
            <div
              onClick={() => !isRetrying && setExpandedId(expanded ? null : note.id)}
              style={{ cursor: "pointer" }}
            >
              <div className="wnote-top">
                <Tag tag={note.tag} label={categoryLabel(note.tag)} />
                <span className="wnote-date">{formatKoreanDate(note.date)}</span>
              </div>
              <div className="wnote-q">{note.prompt}</div>
              <div className="wnote-hint">{expanded ? "탭하여 접기 ▲" : "탭하여 정답 보기 ▼"}</div>
            </div>

            {expanded && (
              <div className="wnote-detail show">
                {!isRetrying && (
                  <>
                    <div className="ans-line wrong">
                      <span className="mark">✗</span>
                      <span>내 답: {note.options[note.yourIndex]}</span>
                    </div>
                    <div className="ans-line correct">
                      <span className="mark">✓</span>
                      <span>정답: {note.options[note.correctIndex]}</span>
                    </div>
                    <div className="wnote-explain">{note.explain}</div>
                    <button className="wnote-retry" onClick={() => startRetry(note)}>
                      다시 풀기
                    </button>
                  </>
                )}

                {isRetrying && (
                  <>
                    <div className="options" style={{ marginBottom: 10 }}>
                      {note.options.map((opt, i) => (
                        <button
                          key={i}
                          className={`opt${retrySelected === i ? " selected" : ""}`}
                          onClick={() => setRetrySelected(i)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <button
                      className="wnote-retry"
                      disabled={retrySelected === null || busy}
                      onClick={() => submitRetry(note)}
                    >
                      {busy ? "채점 중…" : "정답 제출"}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
