// ─────────────────────────────────────────────────────────────────────────────
// Entry Score — internal consulting opportunity score. Brief §22.
//
// Five factors, each 1–5. Geometric mean is the final score.
//   EC  — Execution Complexity
//   TI  — Transition Intensity
//   GG  — Governance Gap
//   II  — Institutional Intent
//   DPC — Decision Power Concentration
//
// Deterministic mapping from probe answers + project size + user job title.
// When the LLM is wired up later this becomes calibration data, not the
// authoritative scorer — see §22.4.
// ─────────────────────────────────────────────────────────────────────────────

export type EntryScoreFactors = {
  ec: number;
  ti: number;
  gg: number;
  ii: number;
  dpc: number;
};

export type EntryScoreResult = {
  factors: EntryScoreFactors;
  score: number;
  band: "exceptional" | "strong" | "standard" | "marginal" | "low";
};

const clamp = (n: number) => Math.max(1, Math.min(5, n));

const JOB_TITLE_DPC: Record<string, number> = {
  "Promoter / Owner": 5,
  "CEO / MD": 4,
  "Project Director": 4,
  "Head of Capex": 4,
  "Strategy Head": 3,
  "Corporate Development": 3,
  "CFO": 3,
  "Other": 3,
};

function bandFor(score: number): EntryScoreResult["band"] {
  if (score >= 4.0) return "exceptional";
  if (score >= 3.0) return "strong";
  if (score >= 2.0) return "standard";
  if (score >= 1.5) return "marginal";
  return "low";
}

export function computeEntryScore({
  probeAnswers,
  jobTitle,
  capacityMid,
}: {
  probeAnswers: Record<number, number>;
  jobTitle: string | null;
  capacityMid: number;
}): EntryScoreResult {
  // EC — execution complexity from scale. Greenfield at 300+ KTPA is materially
  // harder than a 150 KTPA brownfield.
  let ec = 2;
  if (capacityMid >= 400) ec = 5;
  else if (capacityMid >= 280) ec = 4;
  else if (capacityMid >= 180) ec = 3;
  else if (capacityMid >= 100) ec = 2;
  else ec = 1;

  // TI — transition intensity from Probe 1 strategic posture.
  //   0 forward integration  → continuation        → 2
  //   1 horizontal expansion → modest              → 3
  //   2 adjacent diversification                   → 4
  //   3 first-mover bet      → transformational    → 5
  //   4 defensive capacity   → notable             → 3
  const probe1 = probeAnswers[1] ?? -1;
  const tiMap = [2, 3, 4, 5, 3];
  const ti = tiMap[probe1] ?? 3;

  // GG — governance gap from Probe 6 organization readiness.
  //   0 PD not yet identified         → severe   → 5
  //   1 internal candidate identified → moderate → 3
  //   2 external hire underway        → small    → 2
  //   3 existing PMO will scale up    → no gap   → 1
  const probe6 = probeAnswers[6] ?? -1;
  const ggMap = [5, 3, 2, 1];
  const gg = ggMap[probe6] ?? 3;

  // II — institutional intent. Composite of schedule ambition (probe 5) and
  // IRR rigor (probe 7). Tight schedules + missing IRR rigor signal urgent
  // committed-but-rough projects — the highest-Lead-Heat profile.
  //
  // Probe 5: 0 = 30mo aggressive (5), 1 = comfortable (4), 2 = loose (3), 3 = no date (1)
  // Probe 7: 0 = hurdle not modelled (4), 1 = basic model (3), 2 = full sensitivities (2), 3 = no def (1)
  const probe5 = probeAnswers[5] ?? -1;
  const probe7 = probeAnswers[7] ?? -1;
  const iiSchedule = [5, 4, 3, 1][probe5] ?? 3;
  const iiIrrUrgency = [4, 3, 2, 1][probe7] ?? 3;
  const ii = clamp(Math.round((iiSchedule + iiIrrUrgency) / 2));

  // DPC — decision power concentration from job title.
  const dpc = JOB_TITLE_DPC[jobTitle ?? "Other"] ?? 3;

  const factors: EntryScoreFactors = { ec, ti, gg, ii, dpc };
  const prod = ec * ti * gg * ii * dpc;
  const score = Math.round(Math.pow(prod, 1 / 5) * 100) / 100;

  return {
    factors,
    score,
    band: bandFor(score),
  };
}
