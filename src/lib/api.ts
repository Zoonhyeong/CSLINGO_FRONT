import { CATEGORIES, type CategoryId, categoryLabel } from "../data/categories";
import { QUESTION_POOL } from "../data/questions";
import { lastNDatesEndingToday, pickDaily, shiftDate, todayISO } from "./date";
import { db } from "./storage";
import type { StatsSummary, TodayQuiz, User, WrongNote } from "./types";

/** Small artificial latency so the UI has real loading states to handle —
 *  this is the seam where a future real backend call would slot in. */
function delay<T>(value: T, ms = 220): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export class ApiError extends Error {}

function computeStreaks(contrib: Record<string, number>): { current: number; longest: number } {
  const dates = Object.keys(contrib).sort();
  if (dates.length === 0) return { current: 0, longest: 0 };

  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    run = prev && shiftDate(prev, 1) === d ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = d;
  }

  const set = new Set(dates);
  let cursor = todayISO();
  if (!set.has(cursor)) cursor = shiftDate(cursor, -1);
  let current = 0;
  while (set.has(cursor)) {
    current++;
    cursor = shiftDate(cursor, -1);
  }
  return { current, longest };
}

function toPublicUser(u: User & { password: string }): User {
  const { password: _password, ...rest } = u;
  return rest;
}

export function getSessionUser(): User | null {
  const state = db.read();
  if (!state.session) return null;
  const u = state.users[state.session];
  return u ? toPublicUser(u) : null;
}

export async function checkNicknameAvailable(nickname: string): Promise<boolean> {
  const state = db.read();
  const normalized = nickname.trim().toLowerCase();
  const taken = Object.values(state.users).some((u) => u.nickname.trim().toLowerCase() === normalized);
  return delay(!taken, 150);
}

export async function checkEmailAvailable(email: string): Promise<boolean> {
  const state = db.read();
  const normalized = email.trim().toLowerCase();
  return delay(!(normalized in state.users), 150);
}

export async function signUp(input: {
  nickname: string;
  email: string;
  password: string;
  interests: CategoryId[];
}): Promise<User> {
  const state = db.read();
  const email = input.email.trim().toLowerCase();
  if (state.users[email]) {
    throw new ApiError("이미 가입된 이메일이에요.");
  }
  const nickname = input.nickname.trim().toLowerCase();
  if (Object.values(state.users).some((u) => u.nickname.trim().toLowerCase() === nickname)) {
    throw new ApiError("이미 사용 중인 닉네임이에요.");
  }
  const user: User & { password: string } = {
    nickname: input.nickname.trim(),
    email,
    password: input.password,
    interests: input.interests,
    joinedAt: todayISO(),
    notifyEnabled: true,
  };
  state.users[email] = user;
  state.progress[email] = db.emptyProgress();
  state.session = email;
  db.write(state);
  return delay(toPublicUser(user));
}

export async function logIn(input: { email: string; password: string }): Promise<User> {
  const state = db.read();
  const email = input.email.trim().toLowerCase();
  const user = state.users[email];
  if (!user || user.password !== input.password) {
    throw new ApiError("이메일 또는 비밀번호가 올바르지 않아요.");
  }
  state.session = email;
  db.write(state);
  return delay(toPublicUser(user));
}

export async function logOut(): Promise<void> {
  const state = db.read();
  state.session = null;
  db.write(state);
  return delay(undefined, 80);
}

export async function updateNotifyPref(email: string, enabled: boolean): Promise<void> {
  const state = db.read();
  const user = state.users[email];
  if (!user) throw new ApiError("사용자를 찾을 수 없어요.");
  user.notifyEnabled = enabled;
  db.write(state);
  return delay(undefined, 80);
}

export async function getTodayQuiz(email: string): Promise<TodayQuiz> {
  const state = db.read();
  const progress = state.progress[email] ?? db.emptyProgress();
  const today = todayISO();
  const questions = pickDaily(QUESTION_POOL, today, 3);
  const completed = today in progress.contrib;
  return delay({
    questions,
    completed,
    correctCount: completed ? progress.contrib[today] : undefined,
  });
}

export async function submitToday(
  email: string,
  answers: { questionId: number; selectedIndex: number }[]
): Promise<{ correctCount: number }> {
  const state = db.read();
  const progress = state.progress[email] ?? db.emptyProgress();
  const today = todayISO();

  let correctCount = 0;
  for (const answer of answers) {
    const question = QUESTION_POOL.find((q) => q.id === answer.questionId);
    if (!question) continue;
    const isCorrect = answer.selectedIndex === question.correct;

    const tally = progress.categoryTally[question.tag] ?? { correct: 0, total: 0 };
    tally.total += 1;
    if (isCorrect) tally.correct += 1;
    progress.categoryTally[question.tag] = tally;

    if (isCorrect) {
      correctCount += 1;
    } else {
      const note: WrongNote = {
        id: `${today}-${question.id}`,
        questionId: question.id,
        tag: question.tag,
        date: today,
        prompt: question.prompt,
        options: question.options,
        yourIndex: answer.selectedIndex,
        correctIndex: question.correct,
        explain: question.explain,
      };
      progress.wrongNotes = [note, ...progress.wrongNotes.filter((n) => n.id !== note.id)];
    }
  }

  progress.contrib[today] = correctCount;
  state.progress[email] = progress;
  db.write(state);
  return delay({ correctCount });
}

export async function getWrongNotes(email: string): Promise<WrongNote[]> {
  const state = db.read();
  const progress = state.progress[email] ?? db.emptyProgress();
  return delay([...progress.wrongNotes].sort((a, b) => (a.date < b.date ? 1 : -1)));
}

export async function retryWrongNote(
  email: string,
  noteId: string,
  selectedIndex: number
): Promise<{ correct: boolean }> {
  const state = db.read();
  const progress = state.progress[email] ?? db.emptyProgress();
  const note = progress.wrongNotes.find((n) => n.id === noteId);
  if (!note) throw new ApiError("오답노트를 찾을 수 없어요.");

  const correct = selectedIndex === note.correctIndex;
  if (correct) {
    progress.wrongNotes = progress.wrongNotes.filter((n) => n.id !== noteId);
  } else {
    note.yourIndex = selectedIndex;
  }
  db.write(state);
  return delay({ correct }, 160);
}

export async function getStats(email: string): Promise<StatsSummary> {
  const state = db.read();
  const progress = state.progress[email] ?? db.emptyProgress();
  const joinedAt = state.users[email]?.joinedAt ?? todayISO();
  const { current, longest } = computeStreaks(progress.contrib);

  const totalDays = Object.keys(progress.contrib).length;
  const totalCorrect = Object.values(progress.contrib).reduce((sum, n) => sum + n, 0);
  const totalQuestions = totalDays * 3;
  const accuracyPct = totalQuestions === 0 ? 0 : Math.round((totalCorrect / totalQuestions) * 100);

  const categories = CATEGORIES.map((c) => {
    const tally = progress.categoryTally[c.id];
    const pct = !tally || tally.total === 0 ? 0 : Math.round((tally.correct / tally.total) * 100);
    return { id: c.id, label: categoryLabel(c.id), pct, total: tally?.total ?? 0 };
  });

  const today = todayISO();
  const contribLevels = lastNDatesEndingToday(126).map((date) => {
    if (date in progress.contrib) return progress.contrib[date];
    if (date < joinedAt) return -2; // before the account existed — leave blank
    return date === today ? -1 : 0;
  });

  return delay({
    currentStreak: current,
    longestStreak: longest,
    totalDays,
    totalQuestions,
    totalCorrect,
    accuracyPct,
    categories,
    contribLevels,
  });
}
