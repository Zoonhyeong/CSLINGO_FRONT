import { LEVEL_EMOJI } from "../lib/emoji";

export function ContribGrid({ levels, size = "sm" }: { levels: number[]; size?: "sm" | "lg" }) {
  return (
    <div className={`contrib-grid ${size === "lg" ? "big" : ""}`}>
      {levels.map((level, i) => {
        const isToday = i === levels.length - 1;
        const cls = ["cell", isToday && "today", level >= 0 && `lvl-${level}`].filter(Boolean).join(" ");
        return (
          <div className={cls} key={i}>
            {LEVEL_EMOJI[level]}
          </div>
        );
      })}
    </div>
  );
}
