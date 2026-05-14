import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { Eyebrow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { NewProjectForm } from "./new-project-form";
import { SubscribeButton } from "@/components/subscribe-button";
import { StripeCheckoutButton } from "@/components/stripe-checkout-button";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireUser();

  if (!user.companyName || !user.jobTitle) {
    const { redirect } = await import("next/navigation");
    redirect("/onboarding");
  }

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { report: { select: { id: true, generatedAt: true } } },
  });

  const isFree = user.subscriptionStatus === "FREE";
  const projectsRemaining = isFree ? Math.max(0, 1 - projects.length) : Infinity;

  return (
    <AppShell>
      <div className="px-8 lg:px-12 py-10 max-w-[1320px] mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between border-b border-ink pb-7 mb-10">
          <div>
            <Eyebrow accent className="mb-3">
              Welcome, {user.fullName?.split(" ")[0] ?? "there"}
            </Eyebrow>
            <h1 className="font-serif text-[44px] lg:text-[52px] leading-[1] tracking-[-0.03em] font-medium">
              Your projects
            </h1>
            <p className="text-[14.5px] text-ink-2 mt-3">
              {user.companyName} · {user.jobTitle}
            </p>
          </div>
          <div className="text-right">
            <Eyebrow className="mb-1.5">Subscription</Eyebrow>
            <div className="font-mono text-[14px] text-ink">
              {isFree ? "FREE TIER" : user.subscriptionTier?.toUpperCase()}
            </div>
            <div className="font-mono text-[11px] text-ink-3 mt-1 tracking-widest2">
              {isFree
                ? `${projectsRemaining} of 1 project remaining`
                : "Unlimited projects"}
            </div>
          </div>
        </div>

        {/* Project list */}
        {projects.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-px bg-paper-3 border border-paper-3 mb-12">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={
                  p.report
                    ? `/project/${p.id}/report`
                    : `/project/${p.id}/probes`
                }
                className="bg-paper p-6 hover:bg-paper-2 transition-colors grid grid-cols-[1fr_auto] items-center group"
              >
                <div>
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-serif text-[24px] font-medium tracking-tight">
                      {p.product}
                    </h3>
                    <span className="font-mono text-[12px] text-ink-3">
                      {p.capacityLow}–{p.capacityHigh} {p.capacityUnit}
                    </span>
                    <span className="font-mono text-[12px] text-ink-3">
                      · {p.location}
                    </span>
                  </div>
                  <Eyebrow className="mt-2">
                    {p.report
                      ? `Report ready · ${new Date(p.report.generatedAt).toLocaleDateString()}`
                      : `Draft · ${p.status}`}
                  </Eyebrow>
                </div>
                <div className="font-mono text-[11px] text-accent tracking-widest2 group-hover:translate-x-1 transition-transform">
                  {p.report ? "VIEW REPORT →" : "CONTINUE →"}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* New project */}
        {projectsRemaining > 0 ? (
          <section className="border-t border-ink pt-8">
            <Eyebrow accent className="mb-3">
              Start a new project
            </Eyebrow>
            <h2 className="font-serif text-[32px] font-medium tracking-tight mb-6">
              Three inputs to begin.
            </h2>
            <NewProjectForm />
          </section>
        ) : (
          <SubscribeGate isIndia={user.country === "India"} />
        )}
      </div>
    </AppShell>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-paper-3 bg-paper-2/50 p-12 text-center mb-12">
      <Eyebrow className="mb-3">No projects yet</Eyebrow>
      <h2 className="font-serif text-[28px] font-medium tracking-tight">
        Start your first project below.
      </h2>
    </div>
  );
}

function SubscribeGate({ isIndia }: { isIndia: boolean }) {
  return (
    <section className="border border-dashed border-ink-3 bg-paper-2 p-10 text-center">
      <Eyebrow accent className="mb-3">
        Free tier · 1 project used
      </Eyebrow>
      <h2 className="font-serif text-[28px] font-medium tracking-tight mb-3">
        Want to start another project?
      </h2>
      <p className="text-[15px] text-ink-2 max-w-[580px] mx-auto mb-6">
        {isIndia ? (
          <>Standard subscription — <strong className="font-semibold">₹16,600/month + 18% GST (₹19,588 total)</strong> · unlimited projects · document upload · PDF download · GST invoice · UPI, cards, NetBanking.</>
        ) : (
          <>Standard subscription — <strong className="font-semibold">$250/month</strong> · unlimited projects · document upload · PDF download · Visa, Mastercard, and more.</>
        )}
      </p>
      <div className="flex gap-3 justify-center flex-wrap">
        {isIndia ? <SubscribeButton /> : <StripeCheckoutButton />}
        <Button variant="ghost" asChild>
          <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Enquiry">
            Talk to Harshit Kapoor
          </a>
        </Button>
      </div>
    </section>
  );
}
