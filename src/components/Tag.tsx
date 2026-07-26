import type { CategoryId } from "../data/categories";

export function Tag({ tag, label }: { tag: CategoryId; label: string }) {
  return <span className={`tag tag-${tag}`}>{label}</span>;
}
