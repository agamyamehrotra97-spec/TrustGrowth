import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCase } from "@/lib/data/cases";
import { computeLeadHeat, isDeepRewrite } from "@/lib/lead-heat";
import { generateBrief } from "@/lib/brief-template";
import type { EntryScoreFactors } from "@/lib/entry-score";
import { AppShell } from "@/components/app-shell";
import { Eyebrow } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { BriefCopyButton } from "@/components/report/brief-copy-button";

export const dynamic = "force-dynamic";

export default async function BriefPage({ params }: { params: { id: string } }) {
  const user = await requireUserFast();

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      answers:   { orderBy: { probeId: "asc" } },
      edits:     true,
      documents: { orderBy: { uploadedAt: "asc" } },
      _count:    { select: { visits: true } },
      report:    { select: { generatedAt: true } },
    },
  });

  if (!project || !project.report) notFound();

  // Compute Lead Heat
  const totalEdits    = project.edits.reduce((acc, e) => acc + e.editCount, 0);
  const deepRewrites  = project.edits.filter((e) => isDeepRewrite(e.totalEditDepth)).length;
  const entryScore    = project.entryScore ?? 1.0;
  const heat          = computeLeadHeat({
    entryScore,
    returnCount: project._count.visits,
    totalEdits,
    deepRewrites,
  });

  // Get CAPEX point from case
  const caseData = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  ).report;

  const brief = generateBrief({
    fullName:    user.fullName    ?? "—",
    email:       user.email,
    companyName: user.companyName ?? "—",
    jobTitle:    user.jobTitle    ?? "—",
    country:     user.country     ?? "—",

    product:          project.product,
    capacityLow:      project.capacityLow,
    capacityHigh:     project.capacityHigh,
    capacityUnit:     project.capacityUnit,
    location:         project.location,
    userClaimedStage: project.userClaimedStage ?? "FEL_1",
    inferredStage:    project.inferredStage    ?? "FEL_1",

    pdriOverall:    project.pdriOverall,
    pdriStrategy:   project.pdriStrategy,
    pdriTechnology: project.pdriTechnology,
    pdriProject:    project.pdriProject,
    pdriFinance:    project.pdriFinance,

    entryScore,
    entryScoreFactors: (project.entryScoreFactors as unknown as EntryScoreFactors | null),
    heat,
    returnCount: project._count.visits,
    totalEdits,
    deepRewrites,

    probeAnswers: project.answers.map((a) => ({
      probeId:      a.probeId,
      pathway:      a.pathway,
      hypothesis:   a.hypothesis,
      selectedText: a.selectedText,
    })),
    documents: project.documents.map((d) => ({
      category:     d.category,
      originalName: d.originalName,
    })),

    capexPoint: caseData.capex.point,
  });

  const tierColors: Record<string, string> = {
    critical: "bg-signal-red text-paper",
    active:   "bg-signal-amber text-ink",
    standard: "bg-paper-3 text-ink",
    cold:     "border border-ink-3 text-ink-3",
  };

  // Build plain-text version for clipboard / mailto
  const plainText = [
    `PRE-CALL INTELLIGENCE BRIEF — TrustGrowth AI Project Navigator`,
    `Generated: ${new Date(brief.generatedAt).toUTCString()}`,
    ``,
    ...brief.sections.flatMap((s) => [
      `## ${s.title}`,
      ...s.items.map((i) => `  ${i.label}: ${i.value}`),
      ``,
    ]),
    `## Talking Points`,
    ...brief.talkingPoints.map((t, i) => `  ${i + 1}. ${t}`),
    ``,
    `## Recommended Service`,
    `  ${brief.recommendedService}`,
    ``,
    `## Outreach Urgency`,
    `  ${brief.urgencyNote}`,
  ].join("\n");

  const mailtoSubject = encodeURIComponent(
    `TrustGrowth — ${project.product} Plant · ${user.companyName ?? user.email}`,
  );
  const mailtoBody = encodeURIComponent(
    `Hi Harshit,\n\nI'd like to discuss my ${project.product} project.\n\n--- Pre-call brief ---\n\n${plainText.slice(0, 1800)}\n\n[Full brief: ${process.env.NEXT_PUBLIC_APP_URL}/project/${project.id}/brief]`,
  );

  return (
    <AppShell>
      <article className="px-8 lg:px-12 py-8 pb-24 max-w-[900px] mx-auto">
        {/* Header */}
        <header className="border-b-2 border-ink pb-7 mb-8">
          <div className="flex items-start justify-between">
            <div>
              <Eyebrow accent className="mb-3">
                Pre-call intelligence brief · TrustGrowth AI Project Navigator
              </Eyebrow>
              <h1 className="font-serif text-[40px] lg:text-[48px] leading-none tracking-[-0.03em] font-medium">
                {project.product} Plant
              </h1>
              <p className="font-serif italic text-[18px] text-ink-2 mt-2">
                {project.capacityLow}–{project.capacityHigh} {project.capacityUnit} · {project.location}
              </p>
              <p className="font-mono text-[11px] text-ink-3 tracking-wider uppercase mt-3">
                Prepared for {user.companyName ?? user.email} ·{" "}
                {new Date(brief.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
              </p>
            </div>
            <div className="flex flex-col gap-2 items-end mt-1">
              <span
                className={`font-mono text-[11px] px-3 py-1 tracking-widest uppercase ${
                  tierColors[heat.tier]
                }`}
              >
                {heat.tier} · {heat.score.toFixed(2)}
              </span>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/project/${project.id}/report`}>← Back to report</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* Urgency callout */}
        <div
          className={`px-6 py-4 mb-8 font-mono text-[12px] tracking-wider ${
            heat.tier === "critical"
              ? "bg-signal-red text-paper"
              : heat.tier === "active"
              ? "bg-signal-amber text-ink"
              : "bg-paper-2 text-ink-2"
          }`}
        >
          OUTREACH URGENCY — {brief.urgencyNote.toUpperCase()}
        </div>

        {/* Sections */}
        <div className="space-y-8">
          {brief.sections.map((section) => (
            <section key={section.title} className="border border-paper-3">
              <div className="bg-ink text-paper px-5 py-3">
                <Eyebrow accent className="text-[10px]">
                  {section.title}
                </Eyebrow>
              </div>
              <dl className="divide-y divide-paper-3">
                {section.items.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-[200px_1fr] px-5 py-3 gap-4"
                  >
                    <dt className="font-mono text-[11px] text-ink-3 tracking-wider pt-0.5">
                      {item.label}
                    </dt>
                    <dd className="text-[14px] text-ink leading-[1.5]">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}

          {/* Talking points */}
          <section className="border-2 border-accent">
            <div className="bg-accent text-paper px-5 py-3">
              <Eyebrow className="text-[10px] !text-paper">
                Suggested talking points
              </Eyebrow>
            </div>
            <ol className="divide-y divide-paper-3">
              {brief.talkingPoints.map((point, i) => (
                <li key={i} className="flex gap-4 px-5 py-4">
                  <span className="font-mono text-[18px] font-bold text-accent tabular-nums leading-none pt-0.5 w-6 flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-[14px] text-ink leading-[1.55]">{point}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Recommended service */}
          <section className="bg-ink text-paper p-8">
            <Eyebrow accent className="mb-3">
              Recommended service
            </Eyebrow>
            <p className="text-[15px] leading-[1.65] text-paper-2">
              {brief.recommendedService}
            </p>
          </section>
        </div>

        {/* Actions */}
        <div className="mt-10 border-t-2 border-ink pt-7 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-3 flex-wrap">
            <BriefCopyButton text={plainText} />
            <Button variant="accent" asChild>
              <a href={`mailto:hk2223@cornell.edu?subject=${mailtoSubject}&body=${mailtoBody}`}>
                Send to Harshit Kapoor →
              </a>
            </Button>
          </div>
          <p className="font-mono text-[10.5px] text-ink-3 tracking-wider">
            This brief is generated from your probe answers and engagement data.
            It is visible only to you and to TrustGrowth.
          </p>
        </div>
      </article>
    </AppShell>
  );
}
