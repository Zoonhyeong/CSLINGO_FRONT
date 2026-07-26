import type { CategoryId } from "../data/categories";

export interface Question {
  id: number;
  tag: CategoryId;
  prompt: string;
  options: string[];
  correct: number;
  explain: string;
}

export interface User {
  nickname: string;
  email: string;
  interests: CategoryId[];
  joinedAt: string;
  notifyEnabled: boolean;
}

export interface WrongNote {
  id: string;
  questionId: number;
  tag: CategoryId;
  date: string;
  prompt: string;
  options: string[];
  yourIndex: number;
  correctIndex: number;
  explain: string;
}

export interface Progress {
  contrib: Record<string, number>; // dateISO -> correct count (0-3) for a completed day
  wrongNotes: WrongNote[];
  categoryTally: Partial<Record<CategoryId, { correct: number; total: number }>>;
}

export interface CategoryStat {
  id: CategoryId;
  label: string;
  pct: number;
  total: number;
}

export interface StatsSummary {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  totalQuestions: number;
  totalCorrect: number;
  accuracyPct: number;
  categories: CategoryStat[];
  contribLevels: number[]; // -1 = today pending, 0-3 = correct count that day
}

export interface TodayQuiz {
  questions: Question[];
  completed: boolean;
  correctCount?: number;
}
