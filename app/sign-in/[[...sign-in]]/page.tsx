import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { Eyebrow } from "@/components/ui/typography";

export default function Page() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="bg-ink text-paper p-10 lg:p-14 flex flex-col justify-between">
        <Link href="/" className="hover:opacity-80 transition">
          <Wordmark invert />
        </Link>
        <div className="max-w-[460px]">
          <Eyebrow accent className="mb-5">
            Welcome back
          </Eyebrow>
          <h2 className="font-serif text-[44px] lg:text-[52px] leading-[1.05] tracking-[-0.03em] font-medium mb-7 text-balance">
            Continue your project assessment.
          </h2>
          <p className="text-[15px] leading-[1.6] text-paper-2">
            Your projects, probe answers, and FEL-1 reports are all here. The
            platform researches your company once and remembers — every
            conversation builds on the last.
          </p>
        </div>
        <Eyebrow className="text-paper-3">
          Encrypted at rest · Deletable any time
        </Eyebrow>
      </aside>
      <section className="flex items-center justify-center p-8 lg:p-14">
        <SignIn
          path="/sign-in"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/dashboard"
        />
      </section>
    </div>
  );
}
