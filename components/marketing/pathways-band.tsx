import { Eyebrow } from "@/components/ui/typography";

const pathways = [
  {
    n: "I",
    name: "Strategy",
    q: "Why this project, why us, why now?",
    note: "Foundation",
  },
  {
    n: "II",
    name: "Technology",
    q: "Which proven process route, at what efficiency?",
    note: "Builds on Strategy",
  },
  {
    n: "III",
    name: "Project",
    q: "How will we execute, at what cost and schedule?",
    note: "Builds on both",
  },
  {
    n: "IV",
    name: "Finance",
    q: "How is this funded, at what return, with what risk?",
    note: "Downstream — the receipt",
  },
];

export function PathwaysBand() {
  return (
    <section className="bg-ink text-paper px-8 lg:px-12 py-20">
      <div className="max-w-[1320px] mx-auto">
        <Eyebrow accent className="mb-4">
          The ontology
        </Eyebrow>
        <h2 className="font-serif text-[44px] lg:text-[56px] leading-[1.05] tracking-[-0.025em] font-medium text-paper mb-14 text-balance">
          Four pathways. Three gates. One FID.
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-ink-2">
          {pathways.map((p, i) => (
            <div key={p.name} className="bg-ink p-7 lg:p-8">
              <Eyebrow accent>{p.note}</Eyebrow>
              <div className="font-serif italic text-[14px] text-paper-3 mt-3">
                Pathway {p.n}
              </div>
              <div className="font-serif text-[40px] font-medium tracking-tight mt-1">
                {p.name}
              </div>
              <div className="text-[14.5px] text-paper-2 mt-5 leading-[1.55]">
                {p.q}
              </div>
            </div>
          ))}
        </div>

        <p className="font-serif italic text-[22px] lg:text-[24px] text-paper-2 mt-14 max-w-[820px] text-balance">
          Get the order wrong, and everything downstream is unreliable.
        </p>
      </div>
    </section>
  );
}
