import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { computeLeadHeat, isDeepRewrite } from "@/lib/lead-heat";
import type { EntryScoreFactors } from "@/lib/entry-score";
import { AdminShell } from "@/components/admin-shell";
import { Eyebrow, SectionHeader } from "@/components/ui/typography";

export const dynamic = "force-dynamic";

export default async function UserDetail({
  params,
}: {
  params: { id: string };
}) {
  await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      projects: {
        include: {
          answers: { orderBy: { probeId: "asc" } },
          edits: { orderBy: { lastEditAt: "desc" } },
          _count: { select: { visits: true } },
          report: { select: { generatedAt: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
    },
  });
  if (!user) notFound();

  return (
    <AdminShell>
      <div className="px-8 lg:px-12 py-10 max-w-[1200px] mx-auto">
        {/* Back */}
        <Link
          href="/admin"
          className="font-mono text-[11px] text-ink-3 hover:text-accent tracking-widest2 uppercase mb-6 inline-block"
        >
          ← Lead Heat leaderboard
        </Link>

        {/* User header */}
        <div className="border-b-2 border-ink pb-7 mb-10">
          <Eyebrow accent className="mb-3">
            User profile · {user.subscriptionStatus.toLowerCase()}
          </Eyebrow>
          <h1 className="font-serif text-[40px] lg:text-[48px] leading-[1.05] tracking-[-0.025em] font-medium">
            {user.fullName ?? user.email}
          </h1>
          <p className="font-mono text-[12px] text-ink-3 mt-3 tracking-wider">
            {user.email} · {user.companyName ?? "no company"} ·{" "}
            {user.jobTitle ?? "no title"} · {user.country ?? "—"}
          </p>
        </div>

        {/* One block per project */}
        {user.projects.length === 0 ? (
          <div className="border border-dashed border-paper-3 p-10 text-center text-ink-3">
            This user has not started any projects yet.
          </div>
        ) : (
          user.projects.map((p) => {
            const totalEdits = p.edits.reduce((acc, e) => acc + e.editCount, 0);
            const deepRewrites = p.edits.filter((e) =>
              isDeepRewrite(e.totalEditDepth),
            ).length;
            const entryScore = p.entryScore ?? 1.0;
            const heat = computeLeadHeat({
              entryScore,
              returnCount: p._count.visits,
              totalEdits,
              deepRewrites,
            });
            const factors = (p.entryScoreFactors as unknown as EntryScoreFactors | null) ?? null;

            return (
              <section key={p.id} className="mb-12 border border-paper-3 bg-paper">
                {/* Project header */}
                <div className="bg-ink text-paper p-6 flex items-baseline justify-between">
                  <div>
                    <Eyebrow accent>{p.status.replace("_", " ")}</Eyebrow>
                    <h2 className="font-serif text-[28px] font-medium tracking-tight mt-1">
                      {p.product}{" "}
                      <span className="text-paper-3 italic text-[20px]">
                        · {p.capacityLow}–{p.capacityHigh} {p.capacityUnit} · {p.location}
                      </span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[11px] text-paper-3 tracking-wider">
                      LEAD HEAT
                    </div>
                    <div
                      className={`font-serif text-[44px] font-semibold tabular-nums leading-none ${
                        heat.tier === "critical"
                          ? "text-signal-red"
                          : heat.tier === "active"
                            ? "text-signal-amber"
                            : "text-accent"
                      }`}
                    >
                      {heat.score.toFixed(2)}
                    </div>
                    <div className="font-mono text-[10px] text-paper-3 tracking-widest2 uppercase mt-1">
                      {heat.tier}
                    </div>
                  </div>
                </div>

                {/* Signal stack */}
                <div className="grid lg:grid-cols-3 gap-px bg-paper-3">
                  {/* Entry Score */}
                  <div className="bg-paper p-6">
                    <Eyebrow className="mb-3">Entry Score</Eyebrow>
                    <div className="font-serif text-[40px] font-semibold tabular-nums">
                      {entryScore.toFixed(2)}{" "}
                      <span className="text-ink-3 text-[14px] font-mono tracking-wider">
                        / 5.00
                      </span>
                    </div>
                    {factors && (
                      <div className="grid grid-cols-5 gap-2 mt-4 font-mono text-[11px] text-ink-2">
                        <FactorCell label="EC" v={factors.ec} />
                        <FactorCell label="TI" v={factors.ti} />
                        <FactorCell label="GG" v={factors.gg} />
                        <FactorCell label="II" v={factors.ii} />
                        <FactorCell label="DPC" v={factors.dpc} />
                      </div>
                    )}
                  </div>

                  {/* Returns */}
                  <div className="bg-paper p-6">
                    <Eyebrow className="mb-3">Return count</Eyebrow>
                    <div className="font-serif text-[40px] font-semibold tabular-nums">
                      {p._count.visits}
                    </div>
                    <p className="text-[12px] text-ink-3 leading-[1.5] mt-3">
                      Distinct visit pings to this project's pages. De-duped
                      within 5-minute windows. log(1+returns) = {Math.log(1 + p._count.visits).toFixed(2)}.
                    </p>
                  </div>

                  {/* Edit engagement */}
                  <div className="bg-paper p-6">
                    <Eyebrow className="mb-3">Edit engagement</Eyebrow>
                    <div className="font-serif text-[40px] font-semibold tabular-nums">
                      {totalEdits}
                    </div>
                    <p className="text-[12px] text-ink-3 leading-[1.5] mt-3">
                      {deepRewrites} deep rewrite{deepRewrites === 1 ? "" : "s"} ·
                      multiplier ×{(1 + heat.editMultiplier).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* PDRI breakdown */}
                <div className="bg-paper p-6 border-t border-paper-3">
                  <Eyebrow className="mb-3">PDRI pathway scores</Eyebrow>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-[12px]">
                    <Stat label="Strategy"   v={p.pdriStrategy} />
                    <Stat label="Technology" v={p.pdriTechnology} />
                    <Stat label="Project"    v={p.pdriProject} highlight />
                    <Stat label="Finance"    v={p.pdriFinance} />
                  </div>
                  <p className="text-[12px] text-ink-3 mt-3">
                    Overall PDRI: <strong>{p.pdriOverall ?? "—"}</strong> · Inferred stage:{" "}
                    <strong>{p.inferredStage?.replace("_", "-") ?? "—"}</strong> · User claim:{" "}
                    <strong>{p.userClaimedStage?.replace("_", "-") ?? "—"}</strong>
                  </p>
                </div>

                {/* Probe answers */}
                {p.answers.length > 0 && (
                  <div className="bg-paper p-6 border-t border-paper-3">
                    <Eyebrow className="mb-3">What the user said (probe answers)</Eyebrow>
                    <ul className="text-[13px] text-ink-2 space-y-1.5 leading-[1.5]">
                      {p.answers.map((a) => (
                        <li key={a.id}>
                          <span className="font-mono text-[11px] text-ink-3 mr-2">
                            P{a.probeId} · {a.pathway}
                          </span>
                          {a.selectedText}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recent edits */}
                {p.edits.length > 0 && (
                  <div className="bg-paper p-6 border-t border-paper-3">
                    <Eyebrow className="mb-3">Edit history — gold for calibration</Eyebrow>
                    <ul className="text-[13px] text-ink-2 space-y-3">
                      {p.edits.slice(0, 6).map((e) => (
                        <li
                          key={e.id}
                          className="border-l-2 border-accent pl-4 py-1"
                        >
                          <div className="font-mono text-[10.5px] text-ink-3 tracking-wider uppercase">
                            {e.pathway} · {e.contentKey} ·{" "}
                            {e.editCount} edit{e.editCount === 1 ? "" : "s"} ·{" "}
                            depth {e.totalEditDepth}
                            {isDeepRewrite(e.totalEditDepth) && (
                              <span className="text-signal-amber ml-2">DEEP</span>
                            )}
                          </div>
                          <div className="grid md:grid-cols-2 gap-3 mt-2">
                            <div>
                              <div className="font-mono text-[10px] text-ink-3 tracking-wider">
                                ORIGINAL AI DRAFT
                              </div>
                              <p className="text-[12.5px] text-ink-3 italic leading-[1.5]">
                                {e.originalText}
                              </p>
                            </div>
                            <div>
                              <div className="font-mono text-[10px] text-accent tracking-wider">
                                USER EDIT
                              </div>
                              <p className="text-[12.5px] text-ink leading-[1.5]">
                                {e.editedText}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-paper-2 p-4 border-t border-paper-3 flex justify-between items-center">
                  <span className="font-mono text-[11px] text-ink-3 tracking-wider">
                    Project ID: {p.id}
                  </span>
                  <Link
                    href={`/project/${p.id}/report`}
                    className="font-mono text-[11px] text-accent tracking-widest2 uppercase hover:underline"
                  >
                    Open user-facing report →
                  </Link>
                </div>
              </section>
            );
          })
        )}
      </div>
    </AdminShell>
  );
}

function FactorCell({ label, v }: { label: string; v: number }) {
  return (
    <div className="flex flex-col items-center bg-paper-2 py-2">
      <span className="text-[9px] text-ink-3 tracking-widest2">{label}</span>
      <span className="font-bold text-[14px] text-ink mt-0.5">{v}</span>
    </div>
  );
}

function Stat({ label, v, highlight = false }: { label: string; v: number | null; highlight?: boolean }) {
  return (
    <div className={`p-3 ${highlight ? "bg-ink text-paper" : "bg-paper-2"}`}>
      <div
        className={`text-[10px] tracking-widest2 uppercase ${
          highlight ? "text-accent" : "text-ink-3"
        }`}
      >
        {label}
      </div>
      <div className="font-serif text-[22px] font-semibold tabular-nums mt-1">
        {v ?? "—"}
      </div>
    </div>
  );
}
