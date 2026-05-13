import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { computeLeadHeat, isDeepRewrite } from "@/lib/lead-heat";
import { AdminShell } from "@/components/admin-shell";
import { Eyebrow, SectionHeader } from "@/components/ui/typography";

export const dynamic = "force-dynamic";

type Row = {
  userId: string;
  userName: string;
  email: string;
  company: string;
  projectId: string;
  product: string;
  capacity: string;
  location: string;
  pdri: number | null;
  entryScore: number;
  returns: number;
  totalEdits: number;
  deepRewrites: number;
  leadHeat: number;
  tier: "critical" | "active" | "standard" | "cold";
  editMultiplier: number;
  subscription: string;
};

export default async function AdminPage() {
  await requireAdmin();

  // Pull every project + its user + aggregates needed for Lead Heat
  const projects = await prisma.project.findMany({
    where: { status: { not: "DRAFT" } },
    include: {
      user: true,
      edits: true,
      _count: { select: { visits: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const rows: Row[] = projects.map((p) => {
    const totalEdits = p.edits.reduce((acc, e) => acc + e.editCount, 0);
    const deepRewrites = p.edits.filter((e) => isDeepRewrite(e.totalEditDepth)).length;
    const entryScore = p.entryScore ?? 1.0;
    const heat = computeLeadHeat({
      entryScore,
      returnCount: p._count.visits,
      totalEdits,
      deepRewrites,
    });
    return {
      userId: p.user.id,
      userName: p.user.fullName ?? "—",
      email: p.user.email,
      company: p.user.companyName ?? "—",
      projectId: p.id,
      product: p.product,
      capacity: `${p.capacityLow}–${p.capacityHigh} ${p.capacityUnit}`,
      location: p.location,
      pdri: p.pdriOverall,
      entryScore,
      returns: p._count.visits,
      totalEdits,
      deepRewrites,
      leadHeat: heat.score,
      tier: heat.tier,
      editMultiplier: heat.editMultiplier,
      subscription:
        p.user.subscriptionStatus === "FREE"
          ? "Free"
          : (p.user.subscriptionTier ?? "Active"),
    };
  });

  rows.sort((a, b) => b.leadHeat - a.leadHeat);

  const counts = {
    critical: rows.filter((r) => r.tier === "critical").length,
    active: rows.filter((r) => r.tier === "active").length,
    standard: rows.filter((r) => r.tier === "standard").length,
    cold: rows.filter((r) => r.tier === "cold").length,
  };

  return (
    <AdminShell>
      <div className="px-8 lg:px-12 py-10 max-w-[1400px] mx-auto">
        <div className="border-b-2 border-ink pb-7 mb-10">
          <Eyebrow accent className="mb-3">
            Internal · TrustGrowth operator console
          </Eyebrow>
          <h1 className="font-serif text-[44px] lg:text-[52px] leading-[1] tracking-[-0.03em] font-medium">
            Lead Heat leaderboard
          </h1>
          <p className="text-[14.5px] text-ink-2 mt-3 max-w-[760px]">
            Entry Score × log(1 + returns) × (1 + edit multiplier). Brief §24.4.
            Higher scores deserve faster outreach — return + edit signals are
            the highest-confidence behavioral indicators in the funnel.
          </p>
        </div>

        {/* Heat counters */}
        <div className="grid grid-cols-4 gap-4 mb-10">
          {(
            [
              { key: "critical", label: "Critical (>8)", color: "text-signal-red", bg: "bg-[#fce8e3]" },
              { key: "active",   label: "Active (4–8)",  color: "text-signal-amber", bg: "bg-[#fbeed3]" },
              { key: "standard", label: "Standard (1–4)", color: "text-ink", bg: "bg-paper-2" },
              { key: "cold",     label: "Cold (<1)",     color: "text-ink-3", bg: "bg-paper-2" },
            ] as const
          ).map((b) => (
            <div key={b.key} className={`p-5 ${b.bg}`}>
              <div className={`font-mono text-[10.5px] tracking-widest2 uppercase ${b.color}`}>
                {b.label}
              </div>
              <div className={`font-serif text-[40px] font-semibold tabular-nums mt-1 ${b.color}`}>
                {counts[b.key]}
              </div>
            </div>
          ))}
        </div>

        {/* Leaderboard */}
        <SectionHeader
          title="All projects sorted by Lead Heat"
          subtitle="Click a row to see the per-user signal stack"
        />

        {rows.length === 0 ? (
          <div className="border border-dashed border-paper-3 bg-paper-2/50 p-12 text-center">
            <Eyebrow className="mb-2">No projects yet</Eyebrow>
            <p className="text-[14px] text-ink-2">
              Sign in as a non-admin user, run the probe flow on a project, and
              the row will appear here.
            </p>
          </div>
        ) : (
          <div className="border border-ink-3 overflow-x-auto bg-paper">
            <table className="w-full border-collapse font-mono text-[12px] tabular-nums">
              <thead className="bg-ink text-paper">
                <tr>
                  <Th>Lead Heat</Th>
                  <Th>Entry</Th>
                  <Th align="left">User · Company</Th>
                  <Th align="left">Project</Th>
                  <Th>PDRI</Th>
                  <Th>Returns</Th>
                  <Th>Edits</Th>
                  <Th>Deep</Th>
                  <Th>Mult</Th>
                  <Th align="left">Tier</Th>
                  <Th>&nbsp;</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.projectId}
                    className="border-b border-paper-3 hover:bg-paper-2 transition-colors"
                  >
                    <Td>
                      <span
                        className={`font-bold text-[14px] ${
                          r.tier === "critical"
                            ? "text-signal-red"
                            : r.tier === "active"
                              ? "text-signal-amber"
                              : "text-ink"
                        }`}
                      >
                        {r.leadHeat.toFixed(2)}
                      </span>
                    </Td>
                    <Td>{r.entryScore.toFixed(2)}</Td>
                    <Td align="left">
                      <div className="flex flex-col">
                        <span className="text-ink">{r.userName}</span>
                        <span className="text-ink-3 text-[11px]">
                          {r.company} · {r.email}
                        </span>
                      </div>
                    </Td>
                    <Td align="left">
                      <div className="flex flex-col">
                        <span className="text-ink">{r.product}</span>
                        <span className="text-ink-3 text-[11px]">
                          {r.capacity} · {r.location}
                        </span>
                      </div>
                    </Td>
                    <Td>{r.pdri ?? "—"}</Td>
                    <Td>{r.returns}</Td>
                    <Td>{r.totalEdits}</Td>
                    <Td>{r.deepRewrites}</Td>
                    <Td>×{(1 + r.editMultiplier).toFixed(2)}</Td>
                    <Td align="left">
                      <TierBadge tier={r.tier} />
                    </Td>
                    <Td>
                      <Link
                        href={`/admin/user/${r.userId}`}
                        className="text-accent hover:underline"
                      >
                        DETAIL →
                      </Link>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="font-mono text-[10.5px] text-ink-3 mt-8 tracking-wider">
          Lead Heat formula · Brief §24.4 · Internal-only signals: return count,
          edit count, deep-rewrite count.
        </p>
      </div>
    </AdminShell>
  );
}

function Th({ children, align = "right" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <th
      className={`px-3 py-3 font-medium tracking-widest2 text-[10.5px] uppercase border-b-2 border-accent text-${align}`}
    >
      {children}
    </th>
  );
}

function Td({ children, align = "right" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return <td className={`px-3 py-3 text-${align} align-top`}>{children}</td>;
}

function TierBadge({ tier }: { tier: Row["tier"] }) {
  const map = {
    critical: { label: "CRITICAL", cls: "bg-signal-red text-paper" },
    active:   { label: "ACTIVE",   cls: "bg-signal-amber text-ink" },
    standard: { label: "STANDARD", cls: "bg-paper-3 text-ink" },
    cold:     { label: "COLD",     cls: "border border-ink-3 text-ink-3" },
  } as const;
  const m = map[tier];
  return (
    <span
      className={`inline-block px-2 py-0.5 font-mono text-[10px] tracking-widest2 ${m.cls}`}
    >
      {m.label}
    </span>
  );
}
