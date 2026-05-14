import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { Wordmark } from "@/components/logo";

export default function Page({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const corporateError = searchParams?.error === "corporate-email-required";

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="bg-accent text-white p-10 lg:p-14 flex flex-col justify-between">
        <Link href="/" className="hover:opacity-80 transition">
          <Wordmark invert />
        </Link>

        <div className="max-w-[420px]">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-white/50 mb-5">
            Project intelligence
          </p>
          <h2 className="text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-white mb-6 text-balance">
            Decisions worth defending, structured by intelligence.
          </h2>
          <p className="text-[15px] leading-[1.65] text-white/70">
            TrustGrowth gives capital project teams a calm, auditable workspace —
            where assumptions are explicit, risks are scored, and forecasts evolve
            with your project.
          </p>

          <div className="mt-8 bg-white/10 rounded-xl p-5 border border-white/20">
            <p className="font-mono text-[10px] tracking-widest2 uppercase text-white/50 mb-3">
              Sample preview
            </p>
            <p className="text-[15px] text-white italic">
              &quot;We believe procurement readiness is currently incomplete.&quot;
            </p>
            <div className="flex gap-2 mt-4">
              {["Accept", "Edit", "Skip"].map((a) => (
                <button
                  key={a}
                  className="px-3 py-1.5 rounded-md text-[12px] font-medium bg-white/15 text-white/80 hover:bg-white/25 transition-colors"
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="font-mono text-[10px] tracking-widest2 uppercase text-white/30">
          SOC 2 · ISO 27001 · GDPR · v 1.0
        </p>
      </aside>

      <section className="flex items-center justify-center p-8 lg:p-14 bg-paper">
        <div className="w-full max-w-md">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-3">
            Request access
          </p>

          {corporateError && (
            <div className="mb-6 border border-signal-red/30 bg-signal-red/5 rounded-lg px-5 py-4 text-[13.5px] leading-[1.5] text-signal-red">
              <strong className="font-semibold">Corporate email required.</strong>
              <br />
              Please sign up with your company email address.
            </div>
          )}

          <SignUp
            path="/sign-up"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/onboarding"
          />
        </div>
      </section>
    </div>
  );
}
