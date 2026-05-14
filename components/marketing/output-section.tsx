const features = [
  {
    title: "AI-Driven Forecasts",
    body: "Harness the power of artificial intelligence with TrustGrowth. Dive deep into predictive analytics, anticipate project risks, and stay steps ahead of your competition.",
  },
  {
    title: "Structured reports",
    body: "TrustGrowth seamlessly integrates with your existing project workflows and platforms. Experience a unified intelligence layer that drives clarity across your data ecosystem.",
  },
  {
    title: "Instant Insights",
    body: "In the fast-paced world of capital projects, every second counts. TrustGrowth processes data in real-time, ensuring your team is always working with the most up-to-date information.",
  },
];

export function OutputSection() {
  return (
    <section id="reports" className="px-8 lg:px-16 py-20 border-t border-paper-3 bg-paper-2">
      <div className="max-w-[1320px] mx-auto">

        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
          <div>
            <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-3">
              Output · structured intelligence
            </p>
            <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink text-balance max-w-[560px]">
              Decision ready reports, not raw analytics.
            </h2>
          </div>
          <span className="inline-flex items-center h-7 px-3 border border-paper-3 rounded-full font-mono text-[10px] uppercase tracking-widest2 text-ink-3 bg-paper self-start sm:self-auto">
            Exportable
          </span>
        </div>

        {/* 3 feature cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {features.map((f) => (
            <div key={f.title} className="bg-paper rounded-xl border border-paper-3 p-6">
              <h3 className="text-[15px] font-semibold text-ink mb-3">{f.title}</h3>
              <p className="text-[13px] text-ink-3 leading-[1.65]">{f.body}</p>
            </div>
          ))}
        </div>

        {/* Dark green banner */}
        <div className="rounded-xl bg-accent overflow-hidden relative h-[220px] flex items-end p-8">
          {/* Wave lines SVG decoration */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            viewBox="0 0 1200 220"
            preserveAspectRatio="none"
            fill="none"
          >
            <path d="M0 160 Q200 60 400 130 T800 100 T1200 80" stroke="white" strokeWidth="2" fill="none" />
            <path d="M0 180 Q250 100 500 150 T900 120 T1200 100" stroke="white" strokeWidth="1.5" fill="none" />
            <path d="M0 200 Q300 130 600 170 T1000 140 T1200 130" stroke="white" strokeWidth="1" fill="none" />
          </svg>
          {/* Label */}
          <div className="relative z-10 flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-widest2 uppercase text-white/80 bg-white/15 rounded-full px-3 py-1.5">
              ✦ AI-Driven Forecasts
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
