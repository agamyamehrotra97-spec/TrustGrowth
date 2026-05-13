import type { AACEItem } from "@/lib/data/cases";
import { cn } from "@/lib/utils";

const STATES = [
  { key: "provided", label: "Provided", text: "text-signal-green", bg: "bg-[#e6efe5]" },
  { key: "inferred", label: "Inferred", text: "text-signal-amber", bg: "bg-[#fbeed3]" },
  { key: "missing",  label: "Missing",  text: "text-signal-red",   bg: "bg-[#fce8e3]" },
] as const;

export function AACEPanel({ items }: { items: AACEItem[] }) {
  return (
    <div className="grid md:grid-cols-3 gap-5">
      {STATES.map((s) => {
        const filtered = items.filter((d) => d.status === s.key);
        return (
          <div key={s.key} className={cn("p-6", s.bg)}>
            <div className="flex justify-between items-baseline mb-4">
              <span
                className={cn(
                  "font-mono text-[10.5px] tracking-widest2 uppercase",
                  s.text,
                )}
              >
                {s.label}
              </span>
              <span
                className={cn(
                  "font-serif text-[32px] font-semibold tabular-nums",
                  s.text,
                )}
              >
                {filtered.length}
              </span>
            </div>
            <ul className="space-y-1.5 text-[13px] leading-[1.5] text-ink-2">
              {filtered.map((item) => (
                <li key={item.name}>· {item.name}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
