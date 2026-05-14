const stages = [
  { pct: 18, label: "FEL 1", sublabel: "Definition gap" },
  { pct: 32, label: "FEL 2", sublabel: "Scope drift" },
  { pct: 56, label: "FEL 3", sublabel: "Estimate variance" },
  { pct: 78, label: "FID", sublabel: "Decision misalignment" },
  { pct: 96, label: "Execution", sublabel: "Schedule slip" },
];

export function PathwaysBand() {
  const maxPct = 96;
  return (
    <section className="px-8 lg:px-16 py-20 border-t border-paper-3 bg-paper-2">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-4">
              Where risk compounds
            </p>
            <h2 className="text-[28px] lg:text-[36px] leading-[1.15] tracking-[-0.02em] font-bold text-ink">
              FEL 1 → Execution
            </h2>
          </div>
          <p className="text-[13px] text-ink-3 lg:max-w-[340px] leading-[1.6]">
            Risk becomes structurally embedded at each gate. By FID, 78% of
            overrun potential is already locked in.
          </p>
        </div>

        {/* Bar chart */}
        <div className="flex items-end gap-3 h-[240px]">
          {stages.map((s) => {
            const heightPct = (s.pct / maxPct) * 100;
            return (
              <div key={s.label} className="flex-1 flex flex-col items-center gap-3">
                {/* Percentage label */}
                <span className="font-mono text-[12px] font-semibold text-accent">
                  {s.pct}%
                </span>
                {/* Bar */}
                <div className="w-full flex items-end" style={{ height: "180px" }}>
                  <div
                    className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${heightPct}%`,
                      background: `rgba(27, 92, 58, ${0.3 + (s.pct / maxPct) * 0.7})`,
                    }}
                  />
                </div>
                {/* Labels */}
                <div className="text-center">
                  <div className="text-[12px] font-semibold text-ink">{s.label}</div>
                  <div className="text-[10px] text-ink-3 mt-0.5 leading-tight">{s.sublabel}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
