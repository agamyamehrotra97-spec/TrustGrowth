import { Eyebrow } from "@/components/ui/typography";

const steps = [
  {
    n: "01",
    t: "Sign in with your company email",
    b: "Verified corporate users only. The platform researches your company in the background while you wait.",
  },
  {
    n: "02",
    t: "Confirm or correct our hypotheses",
    b: "The platform proposes what it thinks your strategy, technology, capex basis, schedule, and IRR are. You confirm or correct. Reacting is easier than producing.",
  },
  {
    n: "03",
    t: "See where you stand",
    b: "A structured FEL-1 report — four pathways, PDRI score, Indian-calibrated capex and schedule, every number cited, gaps named against AACE Class 5.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="px-8 lg:px-12 py-24 max-w-[1320px] mx-auto">
      <h2 className="font-serif text-[44px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] font-medium text-balance max-w-[900px]">
        A strategic conversation, not a form.
      </h2>

      <div className="grid md:grid-cols-3 gap-10 lg:gap-12 mt-14">
        {steps.map((s) => (
          <div key={s.n} className="border-t-2 border-ink pt-5">
            <Eyebrow accent className="mb-4">
              Step {s.n}
            </Eyebrow>
            <h3 className="font-serif text-[24px] lg:text-[26px] leading-tight tracking-tight font-medium mb-3">
              {s.t}
            </h3>
            <p className="text-[15px] leading-[1.55] text-ink-2 text-pretty">
              {s.b}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
