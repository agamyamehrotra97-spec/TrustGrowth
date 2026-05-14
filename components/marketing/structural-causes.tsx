const stats = [
  {
    value: "65%",
    label: "Industry baseline",
    body: "of mega-projects exceed budgets by 25% or more.",
  },
  {
    value: "1 in 5",
    label: "Capital benchmark",
    body: "miss schedule by more than 12 months at FID.",
  },
  {
    value: "$1.6T",
    label: "Global estimate",
    body: "wasted globally each year on avoidable project risk.",
  },
];

export function StructuralCauses() {
  return (
    <section id="platform" className="px-8 lg:px-16 py-20 border-t border-paper-3">
      <div className="max-w-[1320px] mx-auto">

        {/* Top row: label + heading left, body text right */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-20 mb-14">
          <div>
            <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-5">
              The problem
            </p>
            <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink text-balance">
              Capital projects fail in the gaps between data, decision, and discipline.
            </h2>
          </div>
          <div className="flex items-end pb-1">
            <p className="text-[15px] leading-[1.7] text-ink-3 max-w-[480px]">
              Spreadsheets multiply. Owners and contractors operate from different
              truths. Readiness assessments arrive too late to change outcomes.
              TrustGrowth replaces fragmented, manual judgment with a structured
              intelligence layer your teams actually use.
            </p>
          </div>
        </div>

        {/* 3 stat cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.value} className="border border-paper-3 rounded-xl p-7 bg-paper">
              <div className="text-[44px] font-bold text-ink tracking-tight leading-none mb-2">
                {s.value}
              </div>
              <div className="font-mono text-[10px] tracking-widest2 uppercase text-accent mb-3">
                {s.label}
              </div>
              <p className="text-[14px] text-ink-3 leading-[1.55]">{s.body}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
