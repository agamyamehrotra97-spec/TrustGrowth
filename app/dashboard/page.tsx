import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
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
      <div className="px-8 lg:px-12 py-10 max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-2">
            Welcome back, {user.fullName?.split(" ")[0] ?? "there"}
          </p>
          <div className="flex items-end justify-between">
            <h1 className="text-[36px] lg:text-[44px] leading-[1.1] tracking-[-0.02em] font-bold text-ink">
              Your projects
            </h1>
            <div className="text-right">
              <div className="font-mono text-[12px] text-ink font-semibold">
                {isFree ? "FREE TIER" : user.subscriptionTier?.toUpperCase()}
              </div>
              <div className="font-mono text-[10px] text-ink-3 mt-0.5 tracking-widest2 uppercase">
                {isFree
                  ? `${projectsRemaining} of 1 project remaining`
                  : "Unlimited projects"}
              </div>
            </div>
          </div>
          <p className="text-[13px] text-ink-3 mt-1.5">
            {user.companyName} · {user.jobTitle}
          </p>
        </div>

        {/* Project list */}
        {projects.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-3 mb-10">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={p.report ? `/project/${p.id}/report` : `/project/${p.id}/probes`}
                className="bg-paper rounded-xl border border-paper-3 p-6 hover:border-ink-4 hover:shadow-sm transition-all grid grid-cols-[1fr_auto] items-center group"
              >
                <div>
                  <h3 className="text-[18px] font-semibold text-ink tracking-tight">
                    {p.product}
                  </h3>
                  <p className="text-[13px] text-ink-3 mt-1 font-mono">
                    {p.capacityLow}–{p.capacityHigh} {p.capacityUnit} · {p.location}
                  </p>
                  <p className="font-mono text-[10px] tracking-widest2 uppercase mt-2 text-accent">
                    {p.report
                      ? `Report ready · ${new Date(p.report.generatedAt).toLocaleDateString()}`
                      : `Draft · ${p.status}`}
                  </p>
                </div>
                <div className="font-mono text-[11px] text-accent tracking-widest2 group-hover:translate-x-1 transition-transform">
                  {p.report ? "VIEW →" : "CONTINUE →"}
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* New project */}
        {projectsRemaining > 0 ? (
          <section className="bg-paper rounded-xl border border-paper-3 p-8">
            <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-3">
              Start a new project
            </p>
            <h2 className="text-[24px] font-bold text-ink tracking-tight mb-6">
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
    <div className="rounded-xl border border-dashed border-paper-4 bg-paper p-16 text-center mb-10">
      <p className="font-mono text-[11px] tracking-widest2 uppercase text-ink-3 mb-3">
        No projects yet
      </p>
      <h2 className="text-[22px] font-bold text-ink tracking-tight">
        Start your first project below.
      </h2>
    </div>
  );
}

function SubscribeGate({ isIndia }: { isIndia: boolean }) {
  return (
    <section className="bg-accent/5 rounded-xl border border-accent/20 p-10 text-center">
      <p className="font-mono text-[11px] tracking-widest2 uppercase text-accent mb-3">
        Free tier · 1 project used
      </p>
      <h2 className="text-[24px] font-bold text-ink tracking-tight mb-3">
        Want to start another project?
      </h2>
      <p className="text-[14px] text-ink-3 max-w-[520px] mx-auto mb-6 leading-[1.65]">
        {isIndia ? (
          <>Standard — <strong className="font-semibold text-ink">₹16,600/month + 18% GST</strong> · unlimited projects · document upload · GST invoice.</>
        ) : (
          <>Standard — <strong className="font-semibold text-ink">$250/month</strong> · unlimited projects · document upload.</>
        )}
      </p>
      <div className="flex gap-3 justify-center flex-wrap">
        {isIndia ? <SubscribeButton /> : <StripeCheckoutButton />}
        <Button variant="ghost" asChild>
          <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Enquiry">
            Talk to us
          </a>
        </Button>
      </div>
    </section>
  );
}
