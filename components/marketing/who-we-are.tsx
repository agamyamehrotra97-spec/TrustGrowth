import { Eyebrow } from "@/components/ui/typography";

export function WhoWeAre() {
  return (
    <section id="who" className="bg-paper-2 border-t border-paper-3 px-8 lg:px-12 py-24">
      <div className="max-w-[1320px] mx-auto">
        <Eyebrow accent className="mb-4">
          Who we are
        </Eyebrow>
        <h2 className="font-serif text-[44px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] font-medium text-balance max-w-[900px]">
          Built by someone who has lived this problem.
        </h2>

        <div className="grid lg:grid-cols-2 gap-16 mt-14">
          <div>
            <h3 className="font-serif text-[30px] lg:text-[34px] tracking-tight font-medium mb-5">
              Harshit Kapoor
            </h3>
            <p className="text-[16px] leading-[1.65] text-ink-2 mb-5 text-pretty">
              25 years of capital project development across specialty chemicals,
              petrochemicals, and oil &amp; gas. Contributor to some of India&apos;s
              most complex FEL processes — working across promoters, EPCs, and
              financial sponsors.
            </p>
            <p className="text-[16px] leading-[1.65] text-ink-2 mb-5 text-pretty">
              Graduate of Cornell University. The framework behind TrustGrowth is
              grounded in CII / UT Austin benchmarking research, IPA project
              execution planning, and AACE International recommended practices —
              calibrated to Indian execution reality across two decades of direct
              field observation.
            </p>
            <p className="text-[16px] leading-[1.65] text-ink-2 text-pretty">
              The gap between what owners believe their FEL readiness is, and what
              it actually is, costs Indian industry thousands of crores every year.
              TrustGrowth was built to close that gap.
            </p>

            <a
              href="mailto:hk2223@cornell.edu"
              className="inline-block mt-7 font-mono text-[13px] text-accent hover:underline tracking-wider"
            >
              hk2223@cornell.edu →
            </a>
          </div>

          <div className="space-y-0 divide-y divide-paper-3">
            {[
              {
                label: "The problem we solve",
                body: "Most Indian promoters believe they have a Class-5 estimate when they have an EPC quote. They believe they are at FEL-2 when they are at FEL-1. The gap is systematic, not accidental — and it is the primary driver of cost and schedule overruns at FID.",
              },
              {
                label: "Why a tool, not a consultant",
                body: "A structured elicitation tool surfaces what you already know — fast, honestly, without the noise of a consulting engagement. The report is a starting point for the real conversation, not a substitute for it. Human advisory is available for everything the tool surfaces.",
              },
              {
                label: "Our data foundation",
                body: "The benchmarks come from PMI, IPA, Flyvbjerg's Oxford Megaproject Database, and CII / UT Austin — cross-validated against named Indian comparable projects in phenol, aniline, MEG, PTA, and refining. Every number in the output is traceable to a source.",
              },
              {
                label: "Enterprise & advisory",
                body: "For owners running multiple parallel projects, or those who want a retained advisor across the full PD lifecycle, we offer bespoke engagements. Contact us to discuss.",
              },
            ].map((item) => (
              <div key={item.label} className="py-7">
                <Eyebrow accent className="mb-2">
                  {item.label}
                </Eyebrow>
                <p className="text-[15px] leading-[1.6] text-ink-2 text-pretty">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
