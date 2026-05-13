import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingForm } from "./form";
import { Wordmark } from "@/components/logo";
import { Eyebrow } from "@/components/ui/typography";

export default async function Page() {
  const user = await requireUser();

  if (user.companyName && user.jobTitle) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col">
      <header className="px-8 lg:px-12 py-6 border-b border-paper-3">
        <Wordmark />
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[560px]">
          <Eyebrow accent className="mb-4">
            Final step before your first project
          </Eyebrow>
          <h1 className="font-serif text-[40px] lg:text-[48px] leading-[1.05] tracking-[-0.025em] font-medium mb-3 text-balance">
            Tell us about your role.
          </h1>
          <p className="text-[16px] text-ink-2 leading-[1.55] mb-10 text-pretty">
            Two minutes. We use this to calibrate the conversation — strategy
            heads get different probes than CFOs.
          </p>
          <OnboardingForm
            defaults={{
              companyName: user.companyName ?? "",
              jobTitle: user.jobTitle ?? "",
              country: user.country ?? "India",
            }}
          />
        </div>
      </div>
    </main>
  );
}
