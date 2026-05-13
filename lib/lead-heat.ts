// ─────────────────────────────────────────────────────────────────────────────
// Lead Heat — combined dashboard signal. Brief §24.4 / §25.4.
//
//   Lead Heat = Entry Score × log(1 + return_count) × (1 + edit_multiplier)
//
// Tiers:
//   > 8.0   critical attention
//   4–8     active outreach
//   1–4     standard
//   < 1     cold
// ─────────────────────────────────────────────────────────────────────────────

export type LeadHeatInput = {
  entryScore: number;
  returnCount: number;
  totalEdits: number;
  deepRewrites: number;
};

export type LeadHeatTier = "critical" | "active" | "standard" | "cold";

export type LeadHeatResult = {
  score: number;
  tier: LeadHeatTier;
  editMultiplier: number;
};

const DEEP_REWRITE_DEPTH = 150; // chars changed in one section qualifies

export function editEngagementMultiplier(totalEdits: number, deepRewrites: number): number {
  // Base ramps with edit count; deep rewrites add bonus. Capped at 0.5 per §24.4.
  const base = Math.min(0.3, totalEdits * 0.02);
  const deep = Math.min(0.2, deepRewrites * 0.08);
  return Math.round(Math.min(0.5, base + deep) * 100) / 100;
}

export function isDeepRewrite(editDepth: number): boolean {
  return editDepth >= DEEP_REWRITE_DEPTH;
}

export function tierFor(score: number): LeadHeatTier {
  if (score >= 8) return "critical";
  if (score >= 4) return "active";
  if (score >= 1) return "standard";
  return "cold";
}

export function computeLeadHeat({
  entryScore,
  returnCount,
  totalEdits,
  deepRewrites,
}: LeadHeatInput): LeadHeatResult {
  const editMultiplier = editEngagementMultiplier(totalEdits, deepRewrites);
  // Natural log per brief
  const returnTerm = Math.log(1 + returnCount);
  const score = Math.round(entryScore * returnTerm * (1 + editMultiplier) * 100) / 100;
  return {
    score,
    tier: tierFor(score),
    editMultiplier,
  };
}
