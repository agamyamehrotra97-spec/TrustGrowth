const steps = [
  {
    n: "01",
    label: "Ingestion",
    title: "Input project context",
    body: "Bring in scope, schedule, estimates, contracts, and stakeholder data — by upload, integration, or guided form.",
  },
  {
    n: "02",
    label: "Reasoning",
    title: "AI reasons & corrects",
    body: "TrustGrowth proposes structured assumptions about your project and asks targeted questions only where it matters.",
  },
  {
    n: "03",
    label: "Output",
    title: "Receive structured insights",
    body: "Readiness scores, risk pathways, forecast probability, and decision-ready reports — delivered as living documents.",
  },
];

export function HowItWorks() {
  return (
    <>
      {/* How it works */}
      <section id="workflow" className="px-8 lg:px-16 py-20 border-t border-paper-3">
        <div className="max-w-[1320px] mx-auto">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-5">
            How it works
          </p>
          <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink text-balance max-w-[640px] mb-12">
            A workflow your project controls team can actually adopt.
          </h2>

          <div className="grid md:grid-cols-3 gap-5">
            {steps.map((s) => (
              <div key={s.n} className="bg-paper-2 rounded-xl border border-paper-3 p-7">
                <div className="flex items-center gap-2 mb-5">
                  <span className="font-mono text-[11px] tracking-widest2 uppercase text-accent">
                    {s.n}
                  </span>
                  <span className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3">
                    {s.label}
                  </span>
                </div>
                <h3 className="text-[16px] font-semibold text-ink mb-2">{s.title}</h3>
                <p className="text-[13px] leading-[1.65] text-ink-3">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Correct me workflow */}
      <section className="px-8 lg:px-16 py-20 border-t border-paper-3">
        <div className="max-w-[1320px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: text */}
          <div>
            <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-5">
              Correct me workflow
            </p>
            <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink mb-5">
              The interview, inverted.
            </h2>
            <p className="text-[15px] text-ink-3 leading-[1.7] mb-8 max-w-[420px]">
              Instead of asking your team a hundred questions, TrustGrowth
              proposes structured assumptions and asks you to correct what&apos;s
              wrong. Less form fatigue. More decision velocity.
            </p>
            <ul className="space-y-3">
              {[
                "Conversational — not a form",
                "Audit trail of every decision",
                "Editable assumptions persist across reports",
                "Confidence scores on every signal",
              ].map((f) => (
                <li key={f} className="flex items-center gap-3 text-[14px] text-ink-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: sample card */}
          <div>
            <div className="border border-paper-3 rounded-xl bg-paper overflow-hidden shadow-sm">
              {/* Card top bar */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-paper-3 bg-paper-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest2 text-ink-3">
                    Assessment · refinery expansion
                  </span>
                </div>
                <span className="font-mono text-[10px] text-ink-3">1 / 4</span>
              </div>

              {/* Card body */}
              <div className="p-6">
                <p className="font-mono text-[10px] uppercase tracking-widest2 text-accent mb-3">
                  Stage gating AI
                </p>
                <p className="text-[15px] text-ink leading-[1.6] mb-2">
                  We believe your project is currently in{" "}
                  <strong>FEL-2</strong>, transitioning toward{" "}
                  <strong>FEL-3</strong> review.
                </p>
                <div className="flex items-center gap-2 mb-6">
                  <span className="font-mono text-[11px] text-ink-3">Confidence</span>
                  <span className="font-mono text-[11px] font-semibold text-accent">82%</span>
                </div>
                <p className="text-[12px] text-ink-3 mb-4">Correct me if needed.</p>
                <div className="flex items-center gap-2">
                  <button className="h-8 px-4 bg-accent text-white text-[12px] font-semibold rounded-md">Accept</button>
                  <button className="h-8 px-4 border border-paper-3 text-ink-2 text-[12px] rounded-md">Edit</button>
                  <button className="h-8 px-4 border border-paper-3 text-ink-3 text-[12px] rounded-md">Skip</button>
                  <span className="ml-auto font-mono text-[10px] text-ink-3">⌘ + ↵ to accept</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
