import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OnboardingForm } from "./form";
import { Wordmark } from "@/components/logo";

export default async function Page() {
  const user = await requireUser();

  if (user.companyName && user.jobTitle) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col bg-paper">
      <header className="px-8 lg:px-12 py-5 border-b border-paper-3">
        <Wordmark />
      </header>
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[480px]">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-4">
            Final step before your first project
          </p>
          <h1 className="text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink mb-3">
            Tell us about your role.
          </h1>
          <p className="text-[15px] text-ink-3 leading-[1.6] mb-10">
            Two minutes. We use this to calibrate the conversation.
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
