import Link from "next/link";
import { Eyebrow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";

export function Pricing() {
  return (
    <section id="pricing" className="px-8 lg:px-12 py-24 max-w-[1320px] mx-auto">
      <Eyebrow accent className="mb-4">
        Pricing
      </Eyebrow>
      <h2 className="font-serif text-[44px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] font-medium text-balance max-w-[900px]">
        Start free. Upgrade when you need more.
      </h2>

      <div className="mt-14 grid md:grid-cols-2 gap-px bg-paper-3 border border-paper-3 max-w-[900px]">
        {/* Free tier */}
        <div className="bg-paper p-10 flex flex-col">
          <Eyebrow className="mb-5">Free tier</Eyebrow>
          <div className="font-serif text-[64px] font-medium tracking-[-0.04em] leading-none">
            ₹0
          </div>
          <p className="font-mono text-[11px] text-ink-3 tracking-widest2 uppercase mt-2 mb-8">
            One project · One report
          </p>
          <ul className="space-y-3 text-[15px] text-ink-2 leading-[1.55] flex-1 mb-10">
            {[
              "One full FEL-1 assessment",
              "PDRI score across all 4 pathways",
              "AACE Class 5 deliverables gap analysis",
              "Indian-calibrated CAPEX & schedule estimate",
              "Three comparable project references",
              "Corporate email required",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="text-signal-green font-mono text-[13px] shrink-0">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <Button size="lg" asChild>
            <Link href="/sign-up">Start free →</Link>
          </Button>
        </div>

        {/* Standard subscription */}
        <div className="bg-ink text-paper p-10 flex flex-col">
          <Eyebrow accent className="mb-5">Standard</Eyebrow>
          <div className="flex items-end gap-3">
            <span className="font-serif text-[64px] font-medium tracking-[-0.04em] leading-none">
              ₹16,600
            </span>
            <span className="font-mono text-[13px] text-paper-3 mb-3">/mo + GST</span>
          </div>
          <p className="font-mono text-[11px] text-paper-3 tracking-widest2 uppercase mt-2 mb-8">
            $200 / month
          </p>
          <ul className="space-y-3 text-[15px] text-paper-2 leading-[1.55] flex-1 mb-10">
            {[
              "2 full reports per month",
              "Unlimited project maturation",
              "Document upload & re-analysis",
              "Report regenerations",
              "Priority support",
              "UPI · Cards · NetBanking",
              "GST invoice provided",
            ].map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="text-accent font-mono text-[13px] shrink-0">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <Button variant="accent" size="lg" asChild>
            <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Standard%20Subscription">
              Contact for access →
            </a>
          </Button>
        </div>
      </div>

      <p className="mt-7 font-mono text-[12px] text-ink-3 tracking-wider">
        RUNNING MULTIPLE PROJECTS?{" "}
        <a
          href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Enterprise"
          className="text-accent hover:underline"
        >
          Contact us for enterprise pricing →
        </a>
      </p>
    </section>
  );
}
