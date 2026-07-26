import type { Progress, User } from "./types";

const KEY = "csdaily:v1";

interface DB {
  users: Record<string, User & { password: string }>;
  session: string | null; // email
  progress: Record<string, Progress>;
}

function emptyDB(): DB {
  return { users: {}, session: null, progress: {} };
}

function read(): DB {
  const raw = localStorage.getItem(KEY);
  if (!raw) return emptyDB();
  try {
    const parsed = JSON.parse(raw) as DB;
    return { ...emptyDB(), ...parsed };
  } catch {
    return emptyDB();
  }
}

function write(db: DB): void {
  localStorage.setItem(KEY, JSON.stringify(db));
}

function emptyProgress(): Progress {
  return { contrib: {}, wrongNotes: [], categoryTally: {} };
}

export const db = {
  read,
  write,
  emptyProgress,
};
