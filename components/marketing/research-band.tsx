import { Eyebrow } from "@/components/ui/typography";

export function ResearchBand() {
  const sources = [
    "PMI Pulse 2017–18",
    "Flyvbjerg's Oxford Megaproject Database",
    "IPA Benchmarks",
    "CII / UT Austin",
  ];
  return (
    <section className="bg-paper-2 border-y border-paper-3 px-8 lg:px-12 py-14">
      <div className="max-w-[1320px] mx-auto">
        <Eyebrow className="mb-5">Built on research from</Eyebrow>
        <div className="flex flex-wrap gap-x-12 gap-y-3 items-baseline font-serif text-[22px] lg:text-[24px] font-medium">
          {sources.map((s, i) => (
            <span key={s} className="flex items-baseline gap-12">
              {s}
              {i < sources.length - 1 && (
                <span className="text-ink-4 hidden lg:inline">·</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
