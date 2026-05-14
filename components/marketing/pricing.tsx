import Link from "next/link";

export function Pricing() {
  return (
    <section id="pricing" className="px-8 lg:px-16 py-20 border-t border-paper-3 bg-paper-2">
      <div className="max-w-[1320px] mx-auto">
        <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-5">
          Pricing
        </p>
        <h2 className="text-[32px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink text-balance max-w-[540px] mb-12">
          Start free. Upgrade when you need more.
        </h2>

        <div className="grid md:grid-cols-2 gap-5 max-w-[800px]">
          {/* Free */}
          <div className="bg-paper rounded-xl border border-paper-3 p-8 flex flex-col">
            <p className="font-mono text-[10px] tracking-widest2 uppercase text-ink-3 mb-5">Free tier</p>
            <div className="text-[48px] font-bold text-ink tracking-tight leading-none mb-1">₹0</div>
            <p className="font-mono text-[10px] text-ink-3 uppercase tracking-widest2 mb-8">
              One project · One report
            </p>
            <ul className="space-y-2.5 text-[13px] text-ink-3 leading-snug flex-1 mb-8">
              {[
                "Full FEL-1 assessment",
                "PDRI score across all 4 pathways",
                "AACE Class 5 gap analysis",
                "Indian-calibrated CAPEX & schedule",
                "Three comparable project references",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="text-signal-green font-bold shrink-0 mt-0.5">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="h-10 flex items-center justify-center bg-ink text-white text-[13px] font-semibold rounded-md hover:bg-ink-2 transition-colors"
            >
              Start free →
            </Link>
          </div>

          {/* Standard */}
          <div className="bg-accent rounded-xl p-8 flex flex-col">
            <p className="font-mono text-[10px] tracking-widest2 uppercase text-white/50 mb-5">Standard</p>
            <div className="flex items-end gap-2 mb-1">
              <span className="text-[48px] font-bold text-white tracking-tight leading-none">₹16,600</span>
              <span className="font-mono text-[11px] text-white/50 mb-1.5">/mo + GST</span>
            </div>
            <p className="font-mono text-[10px] text-white/50 uppercase tracking-widest2 mb-8">$200 / month</p>
            <ul className="space-y-2.5 text-[13px] text-white/75 leading-snug flex-1 mb-8">
              {[
                "2 full reports per month",
                "Unlimited project maturation",
                "Document upload & re-analysis",
                "Report regenerations",
                "UPI · Cards · NetBanking",
                "GST invoice provided",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span className="text-white font-bold shrink-0 mt-0.5">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <a
              href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Standard%20Subscription"
              className="h-10 flex items-center justify-center bg-white text-accent text-[13px] font-semibold rounded-md hover:bg-white/90 transition-colors"
            >
              Contact for access →
            </a>
          </div>
        </div>

        <p className="mt-6 font-mono text-[10px] text-ink-3 tracking-wider">
          RUNNING MULTIPLE PROJECTS?{" "}
          <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Enterprise" className="text-accent hover:underline">
            Contact us for enterprise pricing →
          </a>
        </p>
      </div>
    </section>
  );
}
