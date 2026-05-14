import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUserFast } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCase, type ReportPayload } from "@/lib/data/cases";
import { AppShell } from "@/components/app-shell";
import { Eyebrow, SectionHeader } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { PathwayBar } from "@/components/report/pathway-bar";
import { CapexTable } from "@/components/report/capex-table";
import { AACEPanel } from "@/components/report/aace-panel";
import { ScheduleChart } from "@/components/report/schedule-chart";
import { EditableMini } from "@/components/report/editable-mini";
import { VisitPinger } from "@/components/report/visit-pinger";
import { DocumentUpload } from "@/components/report/document-upload";
import { applyDocumentUploads } from "@/lib/aace-rules";
import { PDFDownloadButton } from "@/components/report/pdf-download-button";
import { SubscribeButton } from "@/components/subscribe-button";
import { StripeCheckoutButton } from "@/components/stripe-checkout-button";

type EditableKey =
  | "strategyRightToWin"
  | "strategyRisks"
  | "technologyMaturity"
  | "technologyEfficiency"
  | "financeIrr"
  | "financeBankability";

export default async function Page({ params }: { params: { id: string } }) {
  const user = await requireUserFast();

  const project = await prisma.project.findFirst({
    where: { id: params.id, userId: user.id },
    include: { report: true, edits: true, documents: { orderBy: { uploadedAt: "asc" } } },
  });

  if (!project || !project.report) notFound();

  const storedPayload = project.report.payload as unknown as Partial<ReportPayload>;

  // Resilience: reports generated before the cases-registry refactor are
  // missing fields (narrative, capexRows, inferredStage, etc.). Recompute
  // fresh data from the case router and merge — stored fields win where they
  // exist, fresh ones fill the gaps. Persisted edits override either.
  const fresh = getCase(
    project.product,
    project.capacityLow,
    project.capacityHigh,
    project.location,
  ).report;
  const data: ReportPayload = { ...fresh, ...storedPayload } as ReportPayload;
  // Defensive: some nested objects may be partial too — fall back per-field.
  data.narrative = { ...fresh.narrative, ...(storedPayload.narrative ?? {}) };
  data.mismatch = { ...fresh.mismatch, ...(storedPayload.mismatch ?? {}) };
  data.varianceFlags = { ...fresh.varianceFlags, ...(storedPayload.varianceFlags ?? {}) };

  const company = user.companyName ?? "your company";
  const userStageDisplay = (project.userClaimedStage ?? data.userClaimedStage ?? "FEL_1").replace("_", "-");

  // Build a key→edited-text map so the report renders user overrides where present.
  const editsByKey: Record<string, string> = {};
  for (const e of project.edits) editsByKey[e.contentKey] = e.editedText;

  const narrativeFor = (k: EditableKey): string =>
    editsByKey[k] ?? data.narrative[k];

  // Apply document-upload AACE overrides
  const uploadedCategories = project.documents.map((d) => d.category as string);
  const aaceItems = applyDocumentUploads(data.aaceDeliverables, uploadedCategories);

  return (
    <AppShell>
      <VisitPinger projectId={project.id} path={`/project/${project.id}/report`} />
      <article className="px-8 lg:px-12 py-8 pb-24 max-w-[1320px] mx-auto">
        {/* Header */}
        <header className="flex items-start justify-between border-b-2 border-ink pb-7 mb-7">
          <div>
            <Eyebrow accent className="mb-3">
              FEL-1 first-pass report · TrustGrowth AI Project Navigator
            </Eyebrow>
            <h1 className="font-serif text-[44px] lg:text-[52px] leading-none tracking-[-0.03em] font-medium">
              {project.product} Plant
            </h1>
            <p className="font-serif italic text-[20px] lg:text-[22px] text-ink-2 mt-2">
              {project.capacityLow}–{project.capacityHigh} {project.capacityUnit} ·{" "}
              {project.location}
            </p>
            <p className="font-mono text-[11px] text-ink-3 tracking-wider uppercase mt-3">
              Prepared for {company}
            </p>
          </div>
          <div className="text-right font-mono text-[11px] text-ink-3 tracking-wider space-y-1">
            <div>
              GENERATED:{" "}
              {new Date(project.report.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
            </div>
            <div>USER: {user.fullName?.toUpperCase()}</div>
            <div>
              SUBSCRIPTION:{" "}
              {user.subscriptionStatus === "FREE" ? "FREE TIER" : user.subscriptionTier?.toUpperCase()}
            </div>
            <div className="flex gap-2 mt-3 justify-end">
              <PDFDownloadButton projectId={project.id} />
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard">↻ Back to dashboard</Link>
              </Button>
            </div>
          </div>
        </header>

        {/* FEL stage banner */}
        <div className="bg-ink text-paper px-8 py-6 mb-6 grid lg:grid-cols-[2fr_1fr_1fr] gap-8 items-center">
          <div>
            <Eyebrow accent>Where you are</Eyebrow>
            <div className="font-serif text-[34px] font-medium tracking-tight mt-1">
              {(data.inferredStage ?? project.inferredStage ?? "FEL_1").replace("_", "-")}{" "}
              <span className="text-paper-3 italic">(Opportunity Phase)</span>
            </div>
          </div>
          <div>
            <Eyebrow className="text-paper-3">User claim</Eyebrow>
            <div className="font-serif text-[22px] mt-1">{userStageDisplay}</div>
          </div>
          <div>
            <Eyebrow className="!text-signal-red">Status</Eyebrow>
            <div className="font-mono text-[13px] text-accent tracking-wider mt-2">
              {data.mismatch.show ? "⚠ MATURITY MISMATCH" : "✓ Aligned"}
            </div>
          </div>
        </div>

        {/* Maturity mismatch */}
        {data.mismatch.show && (
          <div className="bg-accent-soft border-2 border-accent p-7 mb-8">
            <Eyebrow accent className="mb-2">
              ⚠ Maturity mismatch detected
            </Eyebrow>
            <h3 className="font-serif text-[24px] lg:text-[26px] tracking-tight font-medium mb-3">
              {data.mismatch.title}
            </h3>
            <p className="text-[15px] leading-[1.55] text-ink-2 mb-3">{data.mismatch.body}</p>
          </div>
        )}

        {/* PDRI + pathway bars */}
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 mb-8">
          <div className="bg-paper-2 border-l-[4px] border-signal-amber p-8">
            <Eyebrow className="mb-2">Your PDRI score</Eyebrow>
            <div className="flex items-baseline gap-4 mb-6">
              <span className="font-serif text-[88px] lg:text-[96px] font-medium leading-none tracking-[-0.04em] text-signal-amber tabular-nums">
                {data.pdri.overall}
              </span>
              <span className="font-mono text-[13px] text-ink-3 tracking-wider">
                FEL-1 TARGET: &lt; 600
              </span>
            </div>
            <div className="space-y-3 text-[14px] leading-[1.65] text-ink-2">
              <p>
                <strong>What this means:</strong> PDRI is a measure of residual
                uncertainty in your project. <strong>Lower is better.</strong> Your
                project is at {data.pdri.overall} — high uncertainty.
              </p>
              <div className="font-mono text-[12px] leading-[1.9] bg-paper p-4 border border-paper-3">
                <div>
                  <strong>PDRI &lt; 600</strong> · You can responsibly start detail
                  engineering.
                </div>
                <div>
                  <strong>PDRI &lt; 300</strong> · You can responsibly start ordering
                  long-lead equipment.
                </div>
                <div>
                  <strong>PDRI &lt; 200</strong> · You can responsibly start
                  construction.
                </div>
              </div>
              <p>
                If you proceed past these thresholds without bringing the score
                down, you risk <strong>±50% on cost and schedule</strong>. The risk
                is real and consistent across hundreds of comparable projects.
              </p>
            </div>
          </div>
          <div className="grid grid-rows-4 gap-2">
            <PathwayBar
              name="Strategy"
              score={data.pdri.strategy.score}
              max={data.pdri.strategy.max}
              label={data.pdri.strategy.label}
            />
            <PathwayBar
              name="Technology"
              score={data.pdri.technology.score}
              max={data.pdri.technology.max}
              label={data.pdri.technology.label}
            />
            <PathwayBar
              name="Project"
              score={data.pdri.project.score}
              max={data.pdri.project.max}
              label={data.pdri.project.label}
              highlight
            />
            <PathwayBar
              name="Finance"
              score={data.pdri.finance.score}
              max={data.pdri.finance.max}
              label={data.pdri.finance.label}
            />
          </div>
        </div>

        {/* AACE Class 5 panel */}
        <section className="mb-12">
          <SectionHeader
            title="AACE Class 5 Deliverables"
            subtitle="What the industry standard expects at FEL-1, vs what you have provided"
          />
          <AACEPanel items={aaceItems} />
          <p className="font-mono text-[11px] text-ink-3 mt-5 leading-[1.65] tracking-wider">
            Source: AACE International Recommended Practice 18R-97 · Most Indian
            promoters at FEL-1 have product, capacity, location, and an EPC quote.
            They believe they have a Class-5 estimate; they actually have a guess
            dressed as one.
          </p>
        </section>

        {/* Document upload — maturation */}
        <section className="mb-12">
          <SectionHeader
            title="Upload Supporting Documents"
            subtitle="Each document you upload upgrades the AACE panel above — missing items become inferred or provided"
          />
          <DocumentUpload
            projectId={project.id}
            initialDocs={project.documents.map((d) => ({
              id: d.id,
              category: d.category,
              originalName: d.originalName,
              sizeBytes: d.sizeBytes,
              uploadedAt: d.uploadedAt.toISOString(),
            }))}
          />
        </section>

        {/* CAPEX section */}
        <section className="mb-12">
          <SectionHeader
            title="Project Pathway · Class-5 CAPEX Estimate"
            subtitle="Format-faithful to Pluto baseline budget · Every line traceable to a named comparable"
          />
          <CapexTable rows={data.capexRows} total={data.capexTotal} />

          <div className="grid md:grid-cols-2 gap-5 mt-7">
            {/* Low / Point / High */}
            <div className="bg-paper-2 p-7">
              <Eyebrow className="mb-4">Low / Point / High (Class-5, ±19%)</Eyebrow>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { l: "LOW", v: `₹ ${data.capex.low.toLocaleString()} Cr` },
                  { l: "POINT", v: `₹ ${data.capex.point.toLocaleString()} Cr`, em: true },
                  { l: "HIGH", v: `₹ ${data.capex.high.toLocaleString()} Cr` },
                ].map((x) => (
                  <div
                    key={x.l}
                    className={`p-3 bg-paper ${
                      x.em ? "border-2 border-accent" : "border border-paper-3"
                    }`}
                  >
                    <div className="font-mono text-[10px] text-ink-3 tracking-wider">
                      {x.l}
                    </div>
                    <div
                      className={`font-serif text-[22px] font-semibold mt-1 ${
                        x.em ? "text-accent" : "text-ink"
                      } tabular-nums`}
                    >
                      {x.v}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-[13.5px] leading-[1.6] text-ink-2">
                <strong>Your stated estimate:</strong> ₹{" "}
                {data.capex.userStated.toLocaleString()} Cr{" "}
                <span className="text-ink-3">({data.capex.userSource})</span>
                <br />
                <strong>Variance from point:</strong>{" "}
                <span className="text-signal-amber">
                  +{data.capex.variancePct}% — within range, upper end
                </span>
              </div>
            </div>

            {/* Comparables */}
            <div className="bg-paper-2 p-7">
              <Eyebrow className="mb-4">Basis — named comparables</Eyebrow>
              <div className="space-y-3 text-[13.5px] leading-[1.6] text-ink-2">
                {data.comparables.map((c, i) => (
                  <div key={i}>
                    <strong>Reference {i + 1} ·</strong> {c.name}, ₹
                    {c.original.toLocaleString()} cr. {c.adjustment}:{" "}
                    <strong>₹{c.adjusted.toLocaleString()} cr</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Variance flags */}
          <div className="bg-ink text-paper p-6 mt-5">
            <Eyebrow accent className="mb-4">
              Your estimate vs norms — variance flags
            </Eyebrow>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-[12px] leading-[1.65]">
              {(["engineering", "procurement", "construction", "contingency"] as const).map((k) => {
                const f = data.varianceFlags[k];
                return (
                  <div key={k}>
                    <span className={f.ok ? "text-signal-green" : "text-signal-amber"}>
                      {f.ok ? "✓" : "⚠"}
                    </span>{" "}
                    {k[0].toUpperCase() + k.slice(1)} {f.value.toFixed(1)}% · {f.note}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section className="mb-12">
          <SectionHeader
            title="L1 Schedule · FID to COD"
            subtitle="Reference-class forecasting against comparable projects · Critical path identified"
          />
          <ScheduleChart schedule={data.schedule} />
          <div className="bg-accent-soft border-l-[3px] border-signal-amber px-5 py-4 mt-5 text-[14px] leading-[1.5] text-ink-2">
            <strong>Critical path:</strong> {data.narrative.scheduleCriticalPath}
          </div>
        </section>

        {/* Strategy / Tech / Finance summaries */}
        {/* Edit-mode callout — sits above the first editable section */}
        <div className="bg-ink text-paper px-6 py-4 mb-7 grid lg:grid-cols-[auto_1fr] gap-5 items-center">
          <div className="font-mono text-[10.5px] text-accent tracking-widest2 uppercase">
            ✎ The next six panels are editable
          </div>
          <p className="text-[13.5px] text-paper-2 leading-[1.55]">
            These are AI drafts of your strategic basis. Click into any box to
            rewrite — your edits replace the draft and are saved as you type.
            Editing is the strongest signal of real engagement and refines the
            platform&rsquo;s understanding of your project.
          </p>
        </div>

        <section className="mb-12">
          <SectionHeader
            title="Strategy Pathway"
            subtitle="Right-to-win and strategic risk assessment · Editable"
          />
          <div className="grid md:grid-cols-2 gap-5">
            <EditableMini
              title="Right-to-win (confirmed)"
              projectId={project.id}
              contentKey="strategyRightToWin"
              pathway="Strategy"
              original={data.narrative.strategyRightToWin}
              initial={narrativeFor("strategyRightToWin")}
            />
            <EditableMini
              title="Strategic risks identified"
              projectId={project.id}
              contentKey="strategyRisks"
              pathway="Strategy"
              original={data.narrative.strategyRisks}
              initial={narrativeFor("strategyRisks")}
            />
          </div>
        </section>

        <section className="mb-12">
          <SectionHeader
            title="Technology Pathway"
            subtitle="Maturity assessment precedes efficiency assessment"
          />
          <div className="grid md:grid-cols-2 gap-5">
            <EditableMini
              title="Maturity — proven"
              projectId={project.id}
              contentKey="technologyMaturity"
              pathway="Technology"
              original={data.narrative.technologyMaturity}
              initial={narrativeFor("technologyMaturity")}
            />
            <EditableMini
              title="Efficiency — to confirm"
              projectId={project.id}
              contentKey="technologyEfficiency"
              pathway="Technology"
              original={data.narrative.technologyEfficiency}
              initial={narrativeFor("technologyEfficiency")}
            />
          </div>
        </section>

        <section className="mb-12">
          <SectionHeader
            title="Finance Pathway"
            subtitle="Downstream of Project — IRR is the receipt"
          />
          <div className="grid md:grid-cols-2 gap-5">
            <EditableMini
              title="First-pass IRR envelope"
              projectId={project.id}
              contentKey="financeIrr"
              pathway="Finance"
              original={data.narrative.financeIrr}
              initial={narrativeFor("financeIrr")}
            />
            <EditableMini
              title="Bankability flags"
              projectId={project.id}
              contentKey="financeBankability"
              pathway="Finance"
              original={data.narrative.financeBankability}
              initial={narrativeFor("financeBankability")}
            />
          </div>
        </section>

        {/* Three consulting CTAs */}
        <section className="mb-12">
          <SectionHeader
            title="Where to go from here"
            subtitle="Three paths to closing the gap"
          />
          <div className="grid lg:grid-cols-[2fr_1fr_1fr] gap-4">
            <div className="bg-ink text-paper p-8">
              <Eyebrow accent className="mb-4">
                Recommended · Capex &amp; schedule confidence
              </Eyebrow>
              <h3 className="font-serif text-[26px] lg:text-[30px] tracking-tight font-medium mb-4">
                Sanity-check the ₹{data.capex.userStated.toLocaleString()} cr against three named comparables.
              </h3>
              <p className="text-[14.5px] leading-[1.55] text-paper-2 mb-6">
                {data.narrative.capexCta}
              </p>
              <div className="flex flex-col gap-3">
                <Button variant="accent" asChild>
                  <Link href={`/project/${project.id}/brief`}>
                    View your pre-call brief →
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Capex%20Review%20Request">
                    Or email directly →
                  </a>
                </Button>
              </div>
            </div>
            <div className="bg-paper-2 p-6">
              <Eyebrow className="mb-3">Project organization design</Eyebrow>
              <h4 className="font-serif text-[19px] font-medium mb-3 tracking-tight">
                Upload your org chart for a RACI gap analysis.
              </h4>
              <p className="text-[13px] text-ink-2 leading-[1.5] mb-4">
                You have not yet identified a project director. We can show you
                what&apos;s missing against the Pluto-style reference structure.
              </p>
              <Button variant="ghost" size="sm" asChild>
                <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Advisory%20Enquiry">
                  Learn more →
                </a>
              </Button>
            </div>
            <div className="bg-paper-2 p-6">
              <Eyebrow className="mb-3">General PD advisory</Eyebrow>
              <h4 className="font-serif text-[19px] font-medium mb-3 tracking-tight">
                Retained advisory across the full PD lifecycle.
              </h4>
              <p className="text-[13px] text-ink-2 leading-[1.5] mb-4">
                For owners running multiple parallel projects or treating PD as
                a portfolio capability.
              </p>
              <Button variant="ghost" size="sm" asChild>
                <a href="mailto:hk2223@cornell.edu?subject=TrustGrowth%20Advisory%20Enquiry">
                  Learn more →
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Subscription gate */}
        <div className="border border-dashed border-ink-3 bg-paper-2 p-10 text-center">
          <Eyebrow accent className="mb-3">
            Free tier · 1 report used
          </Eyebrow>
          <h3 className="font-serif text-[28px] font-medium tracking-tight mb-3">
            Want to start another project, or mature this one further?
          </h3>
          <p className="text-[15px] text-ink-2 max-w-[580px] mx-auto mb-6">
            {user.country === "India" ? (
              <>Standard subscription — <strong>₹16,600/month + 18% GST (₹19,588 total)</strong> · unlimited maturation, document upload, regenerations · UPI, cards, NetBanking · GST invoice.</>
            ) : (
              <>Standard subscription — <strong>$250/month</strong> · unlimited maturation, document upload, regenerations · Visa, Mastercard, and more.</>
            )}
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            {user.country === "India" ? <SubscribeButton /> : <StripeCheckoutButton />}
            <Button variant="ghost" asChild>
              <Link href="/dashboard">Done for now</Link>
            </Button>
          </div>
        </div>
      </article>
    </AppShell>
  );
}
