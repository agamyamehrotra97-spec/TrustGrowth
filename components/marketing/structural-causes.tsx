import { Eyebrow } from "@/components/ui/typography";

export function StructuralCauses() {
  return (
    <section id="vision" className="px-8 lg:px-12 py-24 max-w-[1320px] mx-auto">
      <h2 className="font-serif text-[44px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] font-medium text-balance max-w-[900px]">
        It comes down to two structural causes.
      </h2>

      <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 mt-14">
        <Card num="01" title="Poor Project Development">
          Insufficient front-end definition <em>before</em> the capital decision
          is made. The overrun is structurally embedded at FID, before any
          execution choice could matter.
        </Card>
        <Card num="02" title="Poor Project Implementation">
          Incongruence between governance, skill, workflow, and culture. The
          wrong frameworks, techniques, and practices selected once execution
          begins — often by inheritance rather than choice.
        </Card>
      </div>

      <blockquote className="mt-20 px-10 py-8 border-l-[3px] border-accent bg-paper-2 max-w-[920px]">
        <p className="font-serif italic text-[22px] lg:text-[24px] leading-[1.4] text-ink-2 text-balance">
          PD failures cost more — but they incubate quietly for years. PI
          failures cost less — but they happen in real time, in front of you.
          That asymmetry is why owners over-invest in execution and
          under-invest in development.
        </p>
        <Eyebrow className="mt-4">
          — CII / UT Austin, 25+ years of capital project research
        </Eyebrow>
      </blockquote>
    </section>
  );
}

function Card({
  num,
  title,
  children,
}: {
  num: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t-2 border-ink pt-5">
      <Eyebrow accent className="mb-4">
        {num}
      </Eyebrow>
      <h3 className="font-serif text-[28px] lg:text-[32px] leading-tight tracking-tight font-medium mb-4">
        {title}
      </h3>
      <p className="text-[16px] leading-[1.55] text-ink-2 text-pretty">
        {children}
      </p>
    </div>
  );
}
