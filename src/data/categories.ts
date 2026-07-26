export const CATEGORIES = [
  { id: "os", label: "OS" },
  { id: "net", label: "NET" },
  { id: "algo", label: "ALGO" },
  { id: "db", label: "DB" },
  { id: "ds", label: "DS" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}
