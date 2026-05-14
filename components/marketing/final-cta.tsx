import Link from "next/link";

export function FinalCTA() {
  return (
    <section className="bg-accent px-8 lg:px-16 py-24">
      <div className="max-w-[1320px] mx-auto text-center">
        <p className="font-mono text-[11px] tracking-widest2 uppercase text-white/60 mb-5">
          Begin
        </p>
        <h2 className="text-[40px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] font-bold text-white mb-5 text-balance">
          Start your project assessment.
        </h2>
        <p className="text-[15px] text-white/70 max-w-[480px] mx-auto mb-10">
          A guided 12-minute assessment delivers your first readiness report and
          risk pathway — no integration required.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/sign-up"
            className="h-12 px-7 bg-white text-accent text-[14px] font-semibold rounded-md inline-flex items-center hover:bg-white/90 transition-colors"
          >
            Start Project Assessment
          </Link>
          <Link
            href="#reports"
            className="h-12 px-7 border border-white/30 text-white text-[14px] font-medium rounded-md inline-flex items-center hover:bg-white/10 transition-colors"
          >
            View Sample Report
          </Link>
        </div>
        <p className="font-mono text-[11px] text-white/40 tracking-widest2 uppercase mt-8">
          SOC 2 · ISO 27001 · GDPR
        </p>
      </div>
    </section>
  );
}
