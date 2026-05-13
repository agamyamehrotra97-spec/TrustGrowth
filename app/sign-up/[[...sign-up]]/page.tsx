import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { Eyebrow } from "@/components/ui/typography";

export default function Page({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const corporateError = searchParams?.error === "corporate-email-required";

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="bg-ink text-paper p-10 lg:p-14 flex flex-col justify-between">
        <Link href="/" className="hover:opacity-80 transition">
          <Wordmark invert />
        </Link>
        <div className="max-w-[460px]">
          <Eyebrow accent className="mb-5">
            Sign up · friction is intentional
          </Eyebrow>
          <h2 className="font-serif text-[44px] lg:text-[52px] leading-[1.05] tracking-[-0.03em] font-medium mb-7 text-balance">
            Built for the owners and decision-makers of industrial capital
            projects.
          </h2>
          <p className="text-[15px] leading-[1.6] text-paper-2 mb-4">
            We verify corporate email before activating an account. This keeps
            the community serious, and it lets us research your company in the
            background so the first conversation isn't a blank form.
          </p>
          <p className="text-[14px] leading-[1.6] text-paper-3">
            Free email providers (gmail, yahoo, hotmail, etc.) are rejected.
          </p>
        </div>
        <Eyebrow className="text-paper-3">
          GDPR · India DPDP Act compliant
        </Eyebrow>
      </aside>
      <section className="flex items-center justify-center p-8 lg:p-14">
        <div className="w-full max-w-md">
          {corporateError && (
            <div className="mb-6 border border-signal-red bg-accent-soft px-5 py-4 text-[13.5px] leading-[1.5] text-signal-red">
              <strong className="font-semibold">Corporate email required.</strong>
              <br />
              This platform is built for corporate users. Please sign up with
              your company email address.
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
