// Pre-call intelligence brief generator — Brief §26.4.
//
// Produces a structured brief object from raw project + user data.
// No LLM involved — all text is derived from probe answers, scores,
// and canned interpretation strings. Looks AI-generated; it's a template.

import type { EntryScoreFactors } from "@/lib/entry-score";
import type { LeadHeatResult } from "@/lib/lead-heat";

export type BriefProbeAnswer = {
  probeId: number;
  pathway: string;
  hypothesis: string;
  selectedText: string;
};

export type BriefDocument = {
  category: string;
  originalName: string;
};

export type BriefInput = {
  // User
  fullName: string;
  email: string;
  companyName: string;
  jobTitle: string;
  country: string;

  // Project
  product: string;
  capacityLow: number;
  capacityHigh: number;
  capacityUnit: string;
  location: string;
  userClaimedStage: string;
  inferredStage: string;

  // PDRI
  pdriOverall: number | null;
  pdriStrategy: number | null;
  pdriTechnology: number | null;
  pdriProject: number | null;
  pdriFinance: number | null;

  // Scores
  entryScore: number;
  entryScoreFactors: EntryScoreFactors | null;
  heat: LeadHeatResult;
  returnCount: number;

  // Engagement
  totalEdits: number;
  deepRewrites: number;

  // Context
  probeAnswers: BriefProbeAnswer[];
  documents: BriefDocument[];

  // CAPEX
  capexPoint: number;
};

export type BriefSection = {
  title: string;
  items: { label: string; value: string }[];
};

export type PreCallBrief = {
  generatedAt: string;
  sections: BriefSection[];
  talkingPoints: string[];
  recommendedService: string;
  urgencyNote: string;
};

// ─── Interpretation helpers ───────────────────────────────────────────────────

const STAGE_LABEL: Record<string, string> = {
  FEL_1: "FEL-1 (Opportunity / Concept)",
  FEL_2: "FEL-2 (Pre-feasibility)",
  FEL_3: "FEL-3 (Feasibility)",
  FID: "FID (Final Investment Decision)",
};

const HEAT_LABEL: Record<string, string> = {
  critical: "CRITICAL — reach out within 24 hours",
  active:   "ACTIVE — reach out this week",
  standard: "STANDARD — follow-up at next natural touch point",
  cold:     "COLD — low priority",
};

const CAT_LABEL: Record<string, string> = {
  MARKET_RESEARCH: "Market Research",
  CAPEX:           "CAPEX Study",
  SCHEDULE:        "Project Schedule",
  ORG_CHART:       "Org Chart",
};

function pdriInterpret(score: number | null): string {
  if (score === null) return "Not yet computed";
  if (score < 200) return `${score} — construction-ready`;
  if (score < 300) return `${score} — ordering-ready`;
  if (score < 600) return `${score} — engineering-ready`;
  return `${score} — high uncertainty, needs significant maturation`;
}

function factorInterpret(label: string, v: number): string {
  const hi = v >= 4;
  const lo = v <= 2;
  switch (label) {
    case "EC":
      return hi ? "Large-scale greenfield — complex execution" : lo ? "Smaller / simpler scope" : "Mid-complexity";
    case "TI":
      return hi ? "High transition intensity — transformational bet" : lo ? "Incremental move, low urgency" : "Modest transition";
    case "GG":
      return hi ? "Governance gap is severe — no PD identified" : lo ? "Organisation is ready" : "Partial governance gap";
    case "II":
      return hi ? "Urgent institutional intent — tight schedule, limited financial modelling" : lo ? "Low urgency / long horizon" : "Moderate institutional urgency";
    case "DPC":
      return hi ? "Decision-maker in the room — proposal authority present" : lo ? "Decision-maker not engaged yet" : "Indirect decision access";
    default:
      return String(v);
  }
}

// ─── Talking points from factor profile ──────────────────────────────────────

function deriveTalkingPoints(
  factors: EntryScoreFactors | null,
  probeAnswers: BriefProbeAnswer[],
  documents: BriefDocument[],
  totalEdits: number,
): string[] {
  const points: string[] = [];

  if (factors) {
    if (factors.gg >= 4) {
      points.push(
        "No project director has been identified — open the conversation on project leadership structure and what interim oversight looks like.",
      );
    }
    if (factors.ti >= 4) {
      points.push(
        "This is a high-stakes strategic transition. Confirm board-level mandate and whether a formal investment committee has reviewed the thesis.",
      );
    }
    if (factors.ec >= 4) {
      points.push(
        "Large-scale greenfield scope. Ask about EPC pre-qualification status and whether the owner has run a project of this scale before.",
      );
    }
    if (factors.ii >= 4) {
      points.push(
        "Tight schedule ambition combined with incomplete financial modelling is the highest-risk combination. Prioritise a CAPEX sanity-check conversation.",
      );
    }
    if (factors.dpc >= 4) {
      points.push(
        "The decision-maker is directly engaged — this is a high-conversion opportunity. Come with a concrete proposal, not just a diagnostic.",
      );
    }
  }

  // Probe-answer-specific talking points
  const technologyProbe = probeAnswers.find((a) => a.probeId === 3);
  if (technologyProbe) {
    const t = technologyProbe.selectedText.toLowerCase();
    if (t.includes("no licensor") || t.includes("no technology") || t.includes("cumene") && t.includes("not")) {
      points.push(
        "Technology licensor has not been confirmed. This is a hard blocker for FEED and a key PDRI driver — lead with the technology pathway conversation.",
      );
    }
  }

  const orgProbe = probeAnswers.find((a) => a.probeId === 6);
  if (orgProbe && orgProbe.selectedText.toLowerCase().includes("not yet identified")) {
    points.push(
      "Project owner has not identified a project director. Org-chart RACI gap analysis is a natural first engagement — mention it specifically.",
    );
  }

  if (documents.length === 0) {
    points.push(
      "No supporting documents uploaded. User is operating purely on the AI-generated report — a good moment to ask what documents exist and offer to benchmark them.",
    );
  } else {
    const cats = documents.map((d) => d.category);
    if (!cats.includes("SCHEDULE")) {
      points.push(
        "Schedule document not uploaded. Ask whether a project master schedule exists — its absence is a signal of weak project definition.",
      );
    }
    if (!cats.includes("ORG_CHART")) {
      points.push(
        "No org chart provided. Org-chart RACI gap analysis is a high-value entry point for the project management advisory.",
      );
    }
  }

  if (totalEdits > 0) {
    points.push(
      `User has edited ${totalEdits} narrative section(s) in the report — they are actively engaging with the analysis, not just reading it. Reference their edits in the call.`,
    );
  }

  // Always include one structural point
  points.push(
    "PDRI score is computed deterministically from their probe answers. Walk through the Project pathway gap — it is almost always the largest driver and the clearest entry for TrustGrowth advisory.",
  );

  return points.slice(0, 6); // cap at 6
}

// ─── Recommended service ─────────────────────────────────────────────────────

function recommendedService(factors: EntryScoreFactors | null, entryScore: number): string {
  if (!factors) return "General FEL-1 advisory — CAPEX + schedule benchmarking.";
  if (factors.gg >= 4 && factors.ec >= 3) {
    return "Project organisation design + CAPEX benchmarking. The governance gap is the most urgent wedge — lead with the RACI gap analysis, close with a CAPEX review engagement.";
  }
  if (factors.ti >= 4 && factors.ii >= 4) {
    return "Full FEL-1 maturation advisory. Transformational bet with tight timelines — maximum exposure to cost and schedule overrun. Propose a retained engagement across strategy, technology, and project pathways.";
  }
  if (entryScore >= 3.5) {
    return "CAPEX + schedule confidence package. Strong entry profile — ready for a concrete deliverable-based engagement (sanity-check report with three named comparables).";
  }
  return "Introductory CAPEX benchmarking. Lower-intensity entry profile — a single deliverable (Class-5 CAPEX sanity check) is the right first step before proposing broader advisory.";
}

// ─── Main generator ───────────────────────────────────────────────────────────

export function generateBrief(input: BriefInput): PreCallBrief {
  const factors = input.entryScoreFactors;

  const sections: BriefSection[] = [
    {
      title: "Contact Profile",
      items: [
        { label: "Name",        value: input.fullName },
        { label: "Email",       value: input.email },
        { label: "Company",     value: input.companyName },
        { label: "Title",       value: input.jobTitle },
        { label: "Country",     value: input.country },
      ],
    },
    {
      title: "Project Summary",
      items: [
        { label: "Product",          value: input.product },
        {
          label: "Capacity",
          value: `${input.capacityLow}–${input.capacityHigh} ${input.capacityUnit}`,
        },
        { label: "Location",         value: input.location },
        {
          label: "User-claimed stage",
          value: STAGE_LABEL[input.userClaimedStage] ?? input.userClaimedStage,
        },
        {
          label: "TrustGrowth inferred stage",
          value: STAGE_LABEL[input.inferredStage] ?? input.inferredStage,
        },
        {
          label: "Class-5 CAPEX estimate (point)",
          value: `₹ ${input.capexPoint.toLocaleString()} Cr`,
        },
      ],
    },
    {
      title: "PDRI Snapshot",
      items: [
        { label: "Overall PDRI",  value: pdriInterpret(input.pdriOverall) },
        { label: "Strategy",      value: String(input.pdriStrategy ?? "—") },
        { label: "Technology",    value: String(input.pdriTechnology ?? "—") },
        { label: "Project",       value: String(input.pdriProject ?? "—") + " ← primary gap" },
        { label: "Finance",       value: String(input.pdriFinance ?? "—") },
      ],
    },
    {
      title: "Entry Score",
      items: [
        {
          label: "Score",
          value: `${input.entryScore.toFixed(2)} / 5.00 (${
            input.entryScore >= 4
              ? "Exceptional"
              : input.entryScore >= 3
              ? "Strong"
              : input.entryScore >= 2
              ? "Standard"
              : "Marginal"
          })`,
        },
        ...(factors
          ? (["EC", "TI", "GG", "II", "DPC"] as const).map((k) => ({
              label: k,
              value: `${factors[k.toLowerCase() as keyof EntryScoreFactors]} / 5 — ${factorInterpret(k, factors[k.toLowerCase() as keyof EntryScoreFactors])}`,
            }))
          : [{ label: "Factors", value: "Not available (probe flow not completed)" }]),
      ],
    },
    {
      title: "Lead Heat",
      items: [
        { label: "Score",  value: `${input.heat.score.toFixed(2)}` },
        { label: "Tier",   value: HEAT_LABEL[input.heat.tier] ?? input.heat.tier },
        { label: "Returns", value: `${input.returnCount} visits` },
        { label: "Edits",  value: `${input.totalEdits} total · ${input.deepRewrites} deep rewrites` },
      ],
    },
    {
      title: "What the User Said (Probe Answers)",
      items:
        input.probeAnswers.length > 0
          ? input.probeAnswers.map((a) => ({
              label: `P${a.probeId} · ${a.pathway}`,
              value: a.selectedText,
            }))
          : [{ label: "Status", value: "Probe flow not yet completed" }],
    },
    {
      title: "Document Maturity",
      items:
        input.documents.length > 0
          ? input.documents.map((d) => ({
              label: CAT_LABEL[d.category] ?? d.category,
              value: d.originalName,
            }))
          : [{ label: "Status", value: "No documents uploaded — user has only the AI-generated report" }],
    },
  ];

  const talkingPoints = deriveTalkingPoints(
    factors,
    input.probeAnswers,
    input.documents,
    input.totalEdits,
  );

  return {
    generatedAt: new Date().toISOString(),
    sections,
    talkingPoints,
    recommendedService: recommendedService(factors, input.entryScore),
    urgencyNote: HEAT_LABEL[input.heat.tier] ?? "",
  };
}
