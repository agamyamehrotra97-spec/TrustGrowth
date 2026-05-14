import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Wordmark } from "@/components/logo";

export default function Page() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="bg-accent text-white p-10 lg:p-14 flex flex-col justify-between">
        <Link href="/" className="hover:opacity-80 transition">
          <Wordmark invert />
        </Link>
        <div className="max-w-[420px]">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-white/50 mb-5">
            Welcome back
          </p>
          <h2 className="text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-white mb-6 text-balance">
            Continue your project assessment.
          </h2>
          <p className="text-[15px] leading-[1.65] text-white/70">
            Your projects, probe answers, and readiness reports are all here. The
            platform remembers — every conversation builds on the last.
          </p>
        </div>
        <p className="font-mono text-[10px] tracking-widest2 uppercase text-white/30">
          Encrypted at rest · Deletable any time
        </p>
      </aside>
      <section className="flex items-center justify-center p-8 lg:p-14 bg-paper">
        <SignIn
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
        />
      </section>
    </div>
  );
}
