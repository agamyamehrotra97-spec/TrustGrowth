"use client";

import { useState } from "react";

const pillars = [
  {
    n: "01",
    title: "Methodology",
    body: "Built on AACE estimate classification, FEL stage gating, and quantitative risk frameworks used in capital project governance.",
  },
  {
    n: "02",
    title: "Industrial expertise",
    body: "Designed with project controls leaders from refining, mining, infrastructure, and energy transition portfolios.",
  },
  {
    n: "03",
    title: "Decision intelligence",
    body: "Reasoning models trained for structured engineering judgment — never freeform prose where structure is required.",
  },
  {
    n: "04",
    title: "Enterprise governance",
    body: "Single-tenant deployments, role-based access, immutable audit trails, and SOC 2 / ISO 27001 controls.",
  },
];

export function WhoWeAre() {
  const [open, setOpen] = useState<string>("01");

  return (
    <section id="methodology" className="px-8 lg:px-16 py-20 border-t border-paper-3">
      <div className="max-w-[1320px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Left */}
        <div>
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-5">
            Built on discipline
          </p>
          <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink text-balance">
            Research grade methodology. Enterprise grade controls.
          </h2>
          <p className="text-[15px] text-ink-3 leading-[1.7] mt-5 max-w-[440px]">
            TrustGrowth is engineered for the realities of regulated industries —
            auditable, defensible, and aligned with the frameworks your governance
            teams already use.
          </p>
        </div>

        {/* Right: accordion */}
        <div className="divide-y divide-paper-3">
          {pillars.map((p) => (
            <div key={p.n}>
              <button
                className="w-full flex items-center justify-between py-5 text-left group"
                onClick={() => setOpen(open === p.n ? "" : p.n)}
              >
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[11px] tracking-widest2 uppercase text-accent w-6">{p.n}</span>
                  <span className="text-[15px] font-semibold text-ink group-hover:text-accent transition-colors">
                    {p.title}
                  </span>
                </div>
                <span className={`text-ink-3 transition-transform duration-200 ${open === p.n ? "rotate-45" : ""}`}>
                  +
                </span>
              </button>
              {open === p.n && (
                <p className="pb-5 pl-10 text-[14px] text-ink-3 leading-[1.65]">
                  {p.body}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
