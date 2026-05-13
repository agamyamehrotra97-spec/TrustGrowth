type Schedule = { userTarget: number; p50: number; p90: number };

export function ScheduleChart({ schedule }: { schedule: Schedule }) {
  const tracks = [
    { name: "ENGINEERING",  start: 0,  end: 18, color: "bg-ink" },
    { name: "PROCUREMENT",  start: 6,  end: 28, color: "bg-accent-dim" },
    { name: "CONSTRUCTION", start: 12, end: 34, color: "bg-accent" },
  ];
  const total = Math.max(42, schedule.p90 + 4);

  return (
    <div className="bg-paper border border-paper-3 p-7">
      {/* Top axis */}
      <div className="grid grid-cols-[120px_1fr] gap-4 mb-2">
        <div />
        <div className="flex justify-between font-mono text-[10px] text-ink-3 tracking-wider">
          {["FID", "M6", "M12", "M18", "M24", "M30", "M36", `M${total}`].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>

      {/* Tracks */}
      {tracks.map((t) => (
        <div key={t.name} className="grid grid-cols-[120px_1fr] gap-4 mb-2">
          <div className="font-mono text-[11px] text-ink-2 tracking-wider self-center">
            {t.name}
          </div>
          <div className="relative h-6 bg-paper-2">
            <div
              className={`absolute inset-y-0 ${t.color}`}
              style={{
                left: `${(t.start / total) * 100}%`,
                width: `${((t.end - t.start) / total) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}

      {/* Markers */}
      <div className="grid grid-cols-[120px_1fr] gap-4 mt-4">
        <div />
        <div className="relative h-8">
          {[
            { pos: schedule.userTarget, label: "YOUR TARGET", color: "text-signal-amber", bg: "bg-signal-amber" },
            { pos: schedule.p50, label: "P50", color: "text-ink", bg: "bg-ink" },
            { pos: schedule.p90, label: "P90", color: "text-signal-red", bg: "bg-signal-red" },
          ].map((m) => (
            <div
              key={m.label}
              className="absolute -translate-x-1/2 text-center"
              style={{ left: `${(m.pos / total) * 100}%` }}
            >
              <div className={`w-[2px] h-3 mx-auto ${m.bg}`} />
              <div
                className={`font-mono text-[10px] tracking-wider mt-1 ${m.color}`}
              >
                {m.label}
              </div>
              <div className="font-mono text-[11px] font-semibold text-ink">
                {m.pos}mo
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
