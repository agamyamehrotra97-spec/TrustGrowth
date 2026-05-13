import { cn } from "@/lib/utils";

export function PathwayBar({
  name,
  score,
  max,
  label,
  highlight = false,
}: {
  name: string;
  score: number;
  max: number;
  label: string;
  highlight?: boolean;
}) {
  const pct = (score / max) * 100;
  const color =
    pct < 60 ? "bg-signal-red" : pct < 75 ? "bg-signal-amber" : "bg-signal-green";

  return (
    <div
      className={cn(
        "px-4 py-3 transition-colors border-l-[4px]",
        highlight ? "bg-ink text-paper" : "bg-paper-2",
        highlight ? "border-accent" : color.replace("bg-", "border-"),
      )}
    >
      <div className="flex items-baseline justify-between">
        <span className="font-serif text-[18px] font-medium">
          {name}
          {highlight && (
            <span className="ml-2 font-mono text-[10px] text-accent tracking-widest2">
              ← MAIN GAP
            </span>
          )}
        </span>
        <span className="font-mono text-[14px] font-semibold tabular-nums">
          {score} / {max}
        </span>
      </div>
      <div
        className={cn(
          "h-1 mt-2 relative",
          highlight ? "bg-ink-2" : "bg-paper-3",
        )}
      >
        <div
          className={cn("absolute inset-y-0 left-0", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div
        className={cn(
          "font-mono text-[10px] mt-1.5 tracking-wider uppercase",
          highlight ? "text-paper-3" : "text-ink-3",
        )}
      >
        {label}
      </div>
    </div>
  );
}
