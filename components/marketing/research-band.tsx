const metrics = [
  { value: "$2.4B", label: "Capital under analysis" },
  { value: "37%", label: "Avg. risk reduction" },
  { value: "FEL 1–4", label: "Stage coverage" },
  { value: "12 min", label: "To first readiness report" },
];

export function ResearchBand() {
  return (
    <section className="bg-accent px-8 lg:px-16 py-10">
      <div className="max-w-[1320px] mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {metrics.map((m) => (
            <div key={m.value}>
              <div className="text-[32px] font-bold text-white tracking-tight leading-none">{m.value}</div>
              <div className="font-mono text-[11px] tracking-widest2 uppercase text-white/60 mt-2">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
