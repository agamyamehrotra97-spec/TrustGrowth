// ─────────────────────────────────────────────────────────────────────────────
// Case registry — per-product canned report data.
//
// Each case packs everything the probe flow + report renderer need:
//   - 7 probe sets in foundation-hierarchy order
//   - PDRI scores + pathway breakdown
//   - Pluto-style CAPEX rows
//   - AACE Class-5 deliverables status
//   - Schedule milestones
//   - Narrative copy for Strategy / Tech / Finance summaries
//
// `getCase(product, capacity, location)` fuzzy-matches the product string
// against each case's keywords, falling back to a templated generic case.
//
// When an LLM is wired up later, replace `getCase()` with a real generation
// pipeline that produces the same `ReportPayload` shape.
// ─────────────────────────────────────────────────────────────────────────────

export type Pathway = "Strategy" | "Technology" | "Project" | "Finance";

export type ProbeSet = {
  id: number;
  pathway: Pathway;
  title: string;
  intro: string;
  hypothesis: string;
  options: string[];
  correctIdx: number;
};

export type CapexRow = {
  cat: string;
  method: number;
  usd: number | null;
  inr: number | null;
  total: number;
  pct: number;
  bold?: boolean;
};

export type AACEItem = {
  name: string;
  status: "provided" | "inferred" | "missing";
};

export type Comparable = {
  name: string;
  original: number;
  adjusted: number;
  adjustment: string;
};

export type ReportPayload = {
  pdri: {
    overall: number;
    strategy: { score: number; max: number; label: string };
    technology: { score: number; max: number; label: string };
    project: { score: number; max: number; label: string };
    finance: { score: number; max: number; label: string };
  };
  capex: {
    low: number;
    point: number;
    high: number;
    userStated: number;
    userSource: string;
    variancePct: number;
  };
  schedule: {
    userTarget: number;
    p50: number;
    p90: number;
  };
  comparables: Comparable[];
  mismatch: {
    show: boolean;
    title: string;
    body: string;
  };
  capexRows: CapexRow[];
  capexTotal: number;
  aaceDeliverables: AACEItem[];
  narrative: {
    strategyRightToWin: string;
    strategyRisks: string;
    technologyMaturity: string;
    technologyEfficiency: string;
    financeIrr: string;
    financeBankability: string;
    scheduleCriticalPath: string;
    capexCta: string;
  };
  inferredStage: "FEL_1" | "FEL_2" | "FEL_3";
  userClaimedStage: "FEL_1" | "FEL_2" | "FEL_3";
  varianceFlags: {
    engineering: { value: number; ok: boolean; note: string };
    procurement: { value: number; ok: boolean; note: string };
    construction: { value: number; ok: boolean; note: string };
    contingency: { value: number; ok: boolean; note: string };
  };
};

export type Case = {
  id: string;
  product: string;
  matchKeywords: string[];
  defaultCapacity: { low: number; high: number };
  defaultLocation: string;
  researchHints: string[];
  probes: ProbeSet[];
  report: ReportPayload;
};

// ─────────────────────────────────────────────────────────────────────────────
// PHENOL — canonical case from product brief Appendix C / E
// ─────────────────────────────────────────────────────────────────────────────

const PHENOL_PROBES: ProbeSet[] = [
  {
    id: 1,
    pathway: "Strategy",
    title: "Strategic Posture",
    intro:
      "Based on our research, your company already operates in cumene and aniline chemistry. We hypothesise this phenol move is forward integration off your captive cumene supply.",
    hypothesis: "Forward integration from existing cumene production",
    options: [
      "Forward integration (captive cumene)",
      "Horizontal expansion of specialty chemicals portfolio",
      "Adjacent diversification",
      "First-mover bet on India phenol gap",
      "Defensive capacity addition",
    ],
    correctIdx: 0,
  },
  {
    id: 2,
    pathway: "Strategy",
    title: "Right-to-Win",
    intro:
      "If the move is forward integration, the most defensible right-to-win is captive feedstock advantage. But that advantage has been compressing across Indian cumene producers in the last 18 months.",
    hypothesis: "Captive cumene supply economics",
    options: [
      "Captive cumene supply",
      "Geographic / logistics advantage at Dahej cluster",
      "Capital cost advantage",
      "Customer / offtake locked in",
      "Regulatory or licensing edge",
    ],
    correctIdx: 0,
  },
  {
    id: 3,
    pathway: "Technology",
    title: "Technology Maturity (then Efficiency)",
    intro:
      "Cumene-to-phenol via the Hock process is the dominant commercial route — multiple operating references at 200+ KTPA. The question is which licensor, and whether you have a frozen design basis.",
    hypothesis: "Cumene / Hock process — proven, multiple references",
    options: [
      "Cumene / Hock — proven, multiple references at scale",
      "Cumene / Hock — proven but no licensor selected",
      "Alternative process route under evaluation",
      "Not yet decided",
    ],
    correctIdx: 1,
  },
  {
    id: 4,
    pathway: "Project",
    title: "CAPEX Basis",
    intro:
      "Our Class-5 range for a 250 KTPA greenfield phenol plant in Dahej is ₹2,650–3,650 cr, point estimate ₹3,099 cr, against three named comparables. What is your current internal estimate, and what is it based on?",
    hypothesis: "₹3,200 cr based on single EPC quote",
    options: [
      "₹3,200 cr — single EPC quote",
      "₹2,800–3,000 cr — internal estimate",
      "₹3,500+ cr — multiple quotes averaged",
      "Not yet estimated",
    ],
    correctIdx: 0,
  },
  {
    id: 5,
    pathway: "Project",
    title: "Schedule Basis",
    intro:
      "Reference-class forecasting for greenfield phenol projects at this scale puts FID-to-COD at 34–38 months P50, with EIA and long-lead equipment on the critical path. You indicated a board target — what does it call for?",
    hypothesis: "30 months from FID — board target",
    options: [
      "30 months from FID (board target)",
      "36 months from FID",
      "42+ months",
      "Not yet committed to a date",
    ],
    correctIdx: 0,
  },
  {
    id: 6,
    pathway: "Project",
    title: "Organization Readiness",
    intro:
      "A 250 KTPA greenfield typically requires a dedicated project director appointed 12+ months before FID. We see no announcement of one, and your last project of comparable scale was completed by an EPC-led structure.",
    hypothesis: "No project director identified yet",
    options: [
      "Project director not yet identified",
      "Internal candidate identified, not yet announced",
      "External hire underway",
      "Existing PMO will scale up",
    ],
    correctIdx: 0,
  },
  {
    id: 7,
    pathway: "Finance",
    title: "IRR / Financial Returns",
    intro:
      "Given the capex range, our schedule estimate, and recent phenol price trajectory, our first-pass IRR envelope is 14–18% at current debt-equity assumptions. What is your hurdle, and have you modelled it?",
    hypothesis: "20% threshold; not yet formally modelled",
    options: [
      "20% threshold, not yet modelled",
      "18% threshold, basic model exists",
      "15% threshold, full model with sensitivities",
      "Not yet defined",
    ],
    correctIdx: 0,
  },
];

const PHENOL_CAPEX_ROWS: CapexRow[] = [
  { cat: "A. ENGINEERING",               method: 5, usd: 58.0, inr: null, total: 486.4,  pct: 15.7, bold: true },
  { cat: "    FEED",                     method: 5, usd: 15.0, inr: null, total: 125.7,  pct: 4.0 },
  { cat: "    Detailed Engineering",     method: 5, usd: 25.0, inr: null, total: 209.5,  pct: 6.8 },
  { cat: "    Construction Supervision", method: 5, usd:  8.0, inr: null, total:  67.0,  pct: 2.2 },
  { cat: "    Project Engineering",      method: 5, usd: 10.0, inr: null, total:  83.8,  pct: 2.7 },
  { cat: "B. PROCUREMENT",               method: 4, usd: 98.0, inr: 1420, total: 2241.4, pct: 72.3, bold: true },
  { cat: "    Mechanical",               method: 4, usd: 32.0, inr:  510, total:  779.4, pct: 25.1 },
  { cat: "    Process Packages",         method: 4, usd: 18.0, inr: null, total:  150.8, pct: 4.9 },
  { cat: "    CSA",                      method: 4, usd: null, inr:  391, total:  391.0, pct: 12.6 },
  { cat: "    Piping",                   method: 4, usd: null, inr:  193, total:  193.0, pct: 6.2 },
  { cat: "    Electrical",               method: 4, usd: 12.0, inr:  178, total:  278.5, pct: 9.0 },
  { cat: "    Instrumentation",          method: 4, usd: null, inr:  310, total:  310.0, pct: 10.0 },
  { cat: "    HSEF + Process",           method: 4, usd:  5.0, inr:   50, total:   91.9, pct: 3.0 },
  { cat: "C. LOGISTICS",                 method: 5, usd: 18.0, inr: null, total:  150.8, pct: 4.9, bold: true },
  { cat: "D. CONSTRUCTION (INDIA)",      method: 5, usd: null, inr:  485, total:  485.0, pct: 15.6, bold: true },
  { cat: "E. COMMISSIONING",             method: 5, usd:  8.0, inr: null, total:   67.0, pct: 2.2, bold: true },
  { cat: "F. OWNER'S COSTS",             method: 5, usd:  5.0, inr: null, total:   41.9, pct: 1.3, bold: true },
  { cat: "G. CONTINGENCY (11%)",         method: 5, usd: null, inr: null, total:  340.7, pct: 11.0, bold: true },
];

const PHENOL_AACE: AACEItem[] = [
  { name: "Project Scope Description",            status: "provided" },
  { name: "Plant Production / Facility Capacity", status: "provided" },
  { name: "Plant Location",                       status: "provided" },
  { name: "Block Flow Diagrams",                  status: "inferred" },
  { name: "Process Equipment List",               status: "inferred" },
  { name: "Soils & Hydrology",                    status: "missing"  },
  { name: "Project Master Schedule",              status: "missing"  },
  { name: "Escalation Strategy",                  status: "missing"  },
  { name: "Work Breakdown Structure",             status: "missing"  },
  { name: "Project Code of Accounts",             status: "missing"  },
  { name: "Plot Plans",                           status: "missing"  },
  { name: "Process Flow Diagrams",                status: "missing"  },
  { name: "Heat & Material Balances",             status: "missing"  },
  { name: "Utility Equipment List",               status: "missing"  },
  { name: "Electrical One-Line",                  status: "missing"  },
];

export const PHENOL_CASE: Case = {
  id: "phenol",
  product: "Phenol",
  matchKeywords: ["phenol", "cumene-phenol", "hock"],
  defaultCapacity: { low: 200, high: 300 },
  defaultLocation: "Dahej, Gujarat",
  researchHints: [
    "cumene-aniline chemistry exposure",
    "Dahej cluster utility availability",
    "phenol India demand 2024-30 trajectory",
  ],
  probes: PHENOL_PROBES,
  report: {
    pdri: {
      overall: 720,
      strategy:   { score: 180, max: 250, label: "good" },
      technology: { score: 165, max: 250, label: "gap" },
      project:    { score: 210, max: 300, label: "largest gap" },
      finance:    { score: 165, max: 200, label: "depends on Project" },
    },
    capex: {
      low: 2650,
      point: 3099,
      high: 3650,
      userStated: 3200,
      userSource: "single EPC quote from Larsen",
      variancePct: 3.3,
    },
    schedule: { userTarget: 30, p50: 36, p90: 42 },
    comparables: [
      {
        name: "Deepak Phenolics 200 KTPA, Dahej, 2018",
        original: 2400,
        adjusted: 3200,
        adjustment: "Scope-adjusted to 250 KTPA + 18% inflation",
      },
      {
        name: "HOCL Kochi 40 KTPA brownfield expansion 2021",
        original: 460,
        adjusted: 3050,
        adjustment: "Cost/ton ₹11.5 cr/KTPA. Greenfield-adjusted to 250 KTPA",
      },
      {
        name: "Anonymized Asian peer 300 KTPA, 2020",
        original: 3400,
        adjusted: 2980,
        adjustment: "Geography-adjusted",
      },
    ],
    mismatch: {
      show: true,
      title: "You claimed FEL-2 but your data suggests FEL-1.",
      body: "Strategy is matured for FEL-1, but Technology is below the FEL-2 threshold — you indicated the cumene/Hock route is proven but you have not yet selected a licensor. Technology selection is the foundation of FEL-2. Without it, your capex and schedule cannot be more mature than guesses.",
    },
    capexRows: PHENOL_CAPEX_ROWS,
    capexTotal: 3099,
    aaceDeliverables: PHENOL_AACE,
    narrative: {
      strategyRightToWin:
        "Captive cumene supply from existing aniline-adjacent operations. This advantage has compressed across Indian cumene producers in the last 18 months as feedstock parity has narrowed.",
      strategyRisks:
        "(1) Cumene parity compression. (2) Chinese import wave at completion. (3) Cost-driven vs schedule-driven posture not yet declared at board level.",
      technologyMaturity:
        "Cumene / Hock process is the dominant commercial route globally. 50+ operating references at 200+ KTPA. Licensor track record strong across UOP, Sabic, KBR, Sumitomo.",
      technologyEfficiency:
        "Yield norms 1.31 t cumene / t phenol; energy intensity 1.8 GJ/t; effluent COD 800–1,200 mg/L. Pending licensor selection, these are reference-class assumptions only.",
      financeIrr:
        "14–18% at current capex range, P50 schedule, base case pricing. Your 20% hurdle requires either capex compression (~₹250 cr) or pricing premium.",
      financeBankability:
        "No formal model exists. Debt-equity at 70:30 indicative. Captive cumene supply agreement not yet formalized — bankers will require this before commitment letter.",
      scheduleCriticalPath:
        "EIA clearance (8–10 months) → reactor + distillation column fabrication (14 months) → site construction interaction with monsoon. Your 30-month target is 4–7 months optimistic against comparable projects.",
      capexCta:
        "Your AACE Class 5 panel shows 10 missing deliverables. Your EPC quote sits at the upper end of the reference range. A capex review with named comparables typically tightens to ±10% and surfaces ₹150–300 cr of value engineering.",
    },
    inferredStage: "FEL_1",
    userClaimedStage: "FEL_2",
    varianceFlags: {
      engineering: { value: 15.7, ok: true,  note: "within norm" },
      procurement: { value: 72.3, ok: false, note: "above norm — check pkg pricing" },
      construction:{ value: 15.6, ok: true,  note: "within norm" },
      contingency: { value: 11.0, ok: false, note: "below FEL-1 norm (15–20%)" },
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// MEG — Mono Ethylene Glycol (commodity petrochemical)
// Reference-class: 300 KTPA greenfield at Dahej / Hazira cluster, ~₹3,000 cr
// ─────────────────────────────────────────────────────────────────────────────

const MEG_PROBES: ProbeSet[] = [
  {
    id: 1,
    pathway: "Strategy",
    title: "Strategic Posture",
    intro:
      "MEG is a commodity downstream of ethylene. Most new Indian MEG capacity is backward-integration from polyester chains or forward-integration from naphtha/ethane crackers. We hypothesise the latter given your asset base.",
    hypothesis: "Forward integration from ethylene cracker capacity",
    options: [
      "Forward integration from ethylene cracker",
      "Backward integration to secure PET / polyester feedstock",
      "Horizontal expansion within glycols portfolio",
      "First-mover bet on India MEG import substitution",
      "Defensive capacity to retain offtake customers",
    ],
    correctIdx: 0,
  },
  {
    id: 2,
    pathway: "Strategy",
    title: "Right-to-Win",
    intro:
      "MEG margins are thin and cyclical. The two defensible right-to-win positions in India are captive ethylene parity and locked offtake into PET. Capital cost rarely wins — Chinese projects are structurally cheaper.",
    hypothesis: "Captive ethylene from existing cracker",
    options: [
      "Captive ethylene feedstock",
      "Locked PET / polyester offtake",
      "Geographic / logistics advantage on import-parity coast",
      "Capital cost advantage",
      "Regulatory / clearance edge in SEZ zone",
    ],
    correctIdx: 0,
  },
  {
    id: 3,
    pathway: "Technology",
    title: "Technology Maturity (then Efficiency)",
    intro:
      "Three dominant MEG routes: Shell OMEGA (catalytic, high selectivity), Scientific Design conventional (proven, lower yield), and SK / Lummus. All are commercial. The differentiator is selectivity and steam consumption.",
    hypothesis: "Shell OMEGA — high selectivity, commercially proven at scale",
    options: [
      "Shell OMEGA — proven, multiple references >300 KTPA",
      "Scientific Design conventional — proven but lower selectivity",
      "SK / Lummus — under evaluation",
      "Coal-to-MEG route via syngas",
      "Not yet decided",
    ],
    correctIdx: 0,
  },
  {
    id: 4,
    pathway: "Project",
    title: "CAPEX Basis",
    intro:
      "Our Class-5 range for a 300 KTPA greenfield MEG plant in a coastal Indian cluster is ₹2,500–3,400 cr, point estimate ₹2,950 cr, against three named comparables. What is your current internal estimate?",
    hypothesis: "₹3,100 cr based on single EPC quote",
    options: [
      "₹3,100 cr — single EPC quote",
      "₹2,700–2,900 cr — internal estimate",
      "₹3,400+ cr — multiple quotes averaged",
      "Not yet estimated",
    ],
    correctIdx: 0,
  },
  {
    id: 5,
    pathway: "Project",
    title: "Schedule Basis",
    intro:
      "Reference-class forecasting for greenfield MEG at this scale puts FID-to-COD at 32–36 months P50, with ethylene oxide reactor and EIA clearance on the critical path. What does your board target call for?",
    hypothesis: "30 months from FID — aggressive board target",
    options: [
      "30 months from FID (aggressive)",
      "34 months from FID",
      "40+ months",
      "Not yet committed to a date",
    ],
    correctIdx: 0,
  },
  {
    id: 6,
    pathway: "Project",
    title: "Organization Readiness",
    intro:
      "Commodity petrochem projects at this scale typically require a project director appointed 12–18 months before FID, plus a captive PMO with prior cracker / glycols experience. We don't see one announced.",
    hypothesis: "No project director identified yet",
    options: [
      "Project director not yet identified",
      "Internal candidate identified, not yet announced",
      "External hire underway",
      "Existing PMO from prior cracker will scale up",
    ],
    correctIdx: 0,
  },
  {
    id: 7,
    pathway: "Finance",
    title: "IRR / Financial Returns",
    intro:
      "MEG is margin-cyclical. At current ethylene parity and Indian MEG-CFR spreads, our first-pass IRR envelope is 11–14% — below typical promoter hurdles. What is your hurdle and have you modelled it?",
    hypothesis: "18% threshold; not yet formally modelled",
    options: [
      "18% threshold, not yet modelled",
      "15% threshold, basic model exists",
      "12% threshold, full model with sensitivities",
      "Not yet defined",
    ],
    correctIdx: 0,
  },
];

const MEG_CAPEX_ROWS: CapexRow[] = [
  { cat: "A. ENGINEERING",               method: 5, usd: 52.0, inr: null, total: 435.6,  pct: 14.8, bold: true },
  { cat: "    FEED",                     method: 5, usd: 13.0, inr: null, total: 108.9,  pct: 3.7 },
  { cat: "    Detailed Engineering",     method: 5, usd: 22.0, inr: null, total: 184.4,  pct: 6.2 },
  { cat: "    Construction Supervision", method: 5, usd:  8.0, inr: null, total:  67.0,  pct: 2.3 },
  { cat: "    Project Engineering",      method: 5, usd:  9.0, inr: null, total:  75.4,  pct: 2.6 },
  { cat: "B. PROCUREMENT",               method: 4, usd: 94.0, inr: 1340, total: 2127.6, pct: 72.1, bold: true },
  { cat: "    Mechanical (EO reactor)",  method: 4, usd: 36.0, inr:  490, total:  791.6, pct: 26.8 },
  { cat: "    Process Packages (OMEGA)", method: 4, usd: 20.0, inr: null, total:  167.6, pct: 5.7 },
  { cat: "    CSA",                      method: 4, usd: null, inr:  365, total:  365.0, pct: 12.4 },
  { cat: "    Piping",                   method: 4, usd: null, inr:  180, total:  180.0, pct: 6.1 },
  { cat: "    Electrical",               method: 4, usd: 11.0, inr:  165, total:  257.2, pct: 8.7 },
  { cat: "    Instrumentation",          method: 4, usd: null, inr:  290, total:  290.0, pct: 9.8 },
  { cat: "    HSEF + Catalyst",          method: 4, usd: 27.0, inr: null, total:  226.3, pct: 7.7 },
  { cat: "C. LOGISTICS",                 method: 5, usd: 16.0, inr: null, total:  134.1, pct: 4.5, bold: true },
  { cat: "D. CONSTRUCTION (INDIA)",      method: 5, usd: null, inr:  470, total:  470.0, pct: 15.9, bold: true },
  { cat: "E. COMMISSIONING",             method: 5, usd:  7.5, inr: null, total:   62.8, pct: 2.1, bold: true },
  { cat: "F. OWNER'S COSTS",             method: 5, usd:  4.5, inr: null, total:   37.7, pct: 1.3, bold: true },
  { cat: "G. CONTINGENCY (10%)",         method: 5, usd: null, inr: null, total:  295.2, pct: 10.0, bold: true },
];

const MEG_AACE: AACEItem[] = [
  { name: "Project Scope Description",            status: "provided" },
  { name: "Plant Production / Facility Capacity", status: "provided" },
  { name: "Plant Location",                       status: "provided" },
  { name: "Block Flow Diagrams",                  status: "inferred" },
  { name: "Process Equipment List",               status: "inferred" },
  { name: "Soils & Hydrology",                    status: "missing"  },
  { name: "Project Master Schedule",              status: "missing"  },
  { name: "Escalation Strategy",                  status: "missing"  },
  { name: "Work Breakdown Structure",             status: "missing"  },
  { name: "Project Code of Accounts",             status: "missing"  },
  { name: "Plot Plans",                           status: "missing"  },
  { name: "Process Flow Diagrams",                status: "missing"  },
  { name: "Heat & Material Balances",             status: "missing"  },
  { name: "Ethylene Supply Agreement",            status: "missing"  },
  { name: "Utility Equipment List",               status: "missing"  },
];

export const MEG_CASE: Case = {
  id: "meg",
  product: "MEG",
  matchKeywords: ["meg", "mono ethylene glycol", "ethylene glycol", "mono-ethylene"],
  defaultCapacity: { low: 250, high: 350 },
  defaultLocation: "Hazira, Gujarat",
  researchHints: [
    "ethylene cracker proximity / parity",
    "India PET capacity addition forecast 2025-30",
    "MEG-CFR China spread trajectory",
  ],
  probes: MEG_PROBES,
  report: {
    pdri: {
      overall: 695,
      strategy:   { score: 195, max: 250, label: "good" },
      technology: { score: 170, max: 250, label: "gap" },
      project:    { score: 195, max: 300, label: "largest gap" },
      finance:    { score: 135, max: 200, label: "low IRR envelope" },
    },
    capex: {
      low: 2500,
      point: 2950,
      high: 3400,
      userStated: 3100,
      userSource: "single EPC quote",
      variancePct: 5.1,
    },
    schedule: { userTarget: 30, p50: 34, p90: 38 },
    comparables: [
      {
        name: "Reliance Hazira MEG debottleneck, 2019",
        original: 1850,
        adjusted: 2900,
        adjustment: "Brownfield → greenfield uplift + scope adjustment to 300 KTPA",
      },
      {
        name: "OPaL Dahej 350 KTPA, 2017",
        original: 3100,
        adjusted: 3050,
        adjustment: "Scale-adjusted + 22% inflation through 2024",
      },
      {
        name: "Anonymized Middle East peer 400 KTPA, 2021",
        original: 2700,
        adjusted: 2890,
        adjustment: "Geography-adjusted to Indian execution cost base",
      },
    ],
    mismatch: {
      show: true,
      title: "Your IRR target may be structurally unreachable.",
      body: "Strategy and Technology pathways are reasonably matured, but your 18% IRR hurdle is well above the 11–14% envelope our first-pass model produces at current ethylene parity. This is a Finance-vs-Strategy mismatch — either the offtake / pricing assumptions need to be re-stated, or the capex needs ~₹400 cr of compression.",
    },
    capexRows: MEG_CAPEX_ROWS,
    capexTotal: 2950,
    aaceDeliverables: MEG_AACE,
    narrative: {
      strategyRightToWin:
        "Captive ethylene supply from existing cracker — the only structurally defensible right-to-win for Indian MEG. Spot ethylene economics make merchant MEG marginal across cycles.",
      strategyRisks:
        "(1) Chinese coal-to-MEG flooding import parity. (2) PET demand inflection 2026-28 uncertain. (3) Ethylene parity erosion if cracker debottleneck slips.",
      technologyMaturity:
        "Shell OMEGA process is commercially proven with 10+ references at 300+ KTPA. Scientific Design conventional is the well-understood alternative. Licensor selection between the two is a real decision — not a formality.",
      technologyEfficiency:
        "OMEGA selectivity 99.0% vs conventional 89%; steam consumption 0.6 t/t MEG vs 1.1 t/t. Catalyst cost differential makes 5+ year economic case sensitive to ethylene price.",
      financeIrr:
        "11–14% at current capex range, P50 schedule, MEG-CFR China spreads. Below typical 18% promoter hurdle. Either capex needs ~₹400 cr compression or pricing assumptions need to be re-stated.",
      financeBankability:
        "No formal model exists. Lenders will require firm ethylene supply contract and at least one PET / polyester offtake LOI before commitment letter on a project of this scale.",
      scheduleCriticalPath:
        "Ethylene oxide reactor fabrication (16 months, single-vendor critical) → EIA clearance (10–12 months parallel) → site construction with monsoon overlap. Your 30-month target is 3–5 months optimistic.",
      capexCta:
        "Your AACE Class 5 panel shows 10+ missing deliverables. Your IRR sits ~4 points below your hurdle. A capex review with named comparables typically surfaces ₹200–400 cr of value engineering — exactly the gap to your IRR threshold.",
    },
    inferredStage: "FEL_1",
    userClaimedStage: "FEL_2",
    varianceFlags: {
      engineering: { value: 14.8, ok: true,  note: "within norm" },
      procurement: { value: 72.1, ok: false, note: "above norm — OMEGA pkg pricing high" },
      construction:{ value: 15.9, ok: true,  note: "within norm" },
      contingency: { value: 10.0, ok: false, note: "below FEL-1 norm (15–20%)" },
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// GENERIC — fallback for products outside the curated library
// Scales linearly off a default capacity midpoint and a per-KTPA capex factor.
// ─────────────────────────────────────────────────────────────────────────────

function genericProbes(product: string, capacityMid: number, location: string): ProbeSet[] {
  return [
    {
      id: 1,
      pathway: "Strategy",
      title: "Strategic Posture",
      intro: `Most Indian ${product} capacity additions at this scale are either forward integration from upstream feedstock or import substitution. We don't yet have enough company research to know which fits you.`,
      hypothesis: `Likely forward integration or import substitution`,
      options: [
        "Forward integration from upstream feedstock",
        "Import substitution play",
        "Horizontal expansion of existing portfolio",
        "Adjacent diversification",
        "Defensive capacity addition",
      ],
      correctIdx: 1,
    },
    {
      id: 2,
      pathway: "Strategy",
      title: "Right-to-Win",
      intro: `For ${product} at ${capacityMid} KTPA scale, the defensible right-to-win typically comes down to feedstock advantage, locked offtake, or geographic / logistics edge.`,
      hypothesis: `Feedstock advantage or locked offtake`,
      options: [
        "Captive / preferential feedstock",
        "Locked customer offtake",
        "Geographic / logistics advantage",
        "Capital cost advantage",
        "Regulatory or licensing edge",
      ],
      correctIdx: 0,
    },
    {
      id: 3,
      pathway: "Technology",
      title: "Technology Maturity (then Efficiency)",
      intro: `For ${product} chemistry there are typically 2–3 commercially proven licensors at this scale. Maturity should be confirmed before efficiency — an efficient unproven route is far riskier than a proven inefficient one.`,
      hypothesis: `Proven commercial route, licensor not yet selected`,
      options: [
        "Proven commercial route, multiple references at scale",
        "Proven route, licensor not yet selected",
        "Alternative process route under evaluation",
        "Not yet decided",
      ],
      correctIdx: 1,
    },
    {
      id: 4,
      pathway: "Project",
      title: "CAPEX Basis",
      intro: `Our Class-5 reference range for a ${capacityMid} KTPA greenfield ${product} plant in ${location} is built from generic per-KTPA factors — we will tighten this when you upload your basis. What is your current internal estimate?`,
      hypothesis: `EPC-quoted single estimate`,
      options: [
        "Single EPC quote",
        "Internal scoping estimate",
        "Multiple quotes averaged",
        "Not yet estimated",
      ],
      correctIdx: 0,
    },
    {
      id: 5,
      pathway: "Project",
      title: "Schedule Basis",
      intro: `Reference-class forecasting for greenfield ${product} projects at this scale puts FID-to-COD at 32–38 months P50, with EIA clearance and long-lead equipment on the critical path. What does your target call for?`,
      hypothesis: `30 months from FID — board target`,
      options: [
        "30 months from FID (aggressive)",
        "34 months from FID",
        "40+ months",
        "Not yet committed to a date",
      ],
      correctIdx: 0,
    },
    {
      id: 6,
      pathway: "Project",
      title: "Organization Readiness",
      intro: `A ${capacityMid} KTPA greenfield ${product} project typically requires a dedicated project director appointed 12+ months before FID, with prior experience at comparable scale.`,
      hypothesis: `Project director not yet identified`,
      options: [
        "Project director not yet identified",
        "Internal candidate identified, not yet announced",
        "External hire underway",
        "Existing PMO will scale up",
      ],
      correctIdx: 0,
    },
    {
      id: 7,
      pathway: "Finance",
      title: "IRR / Financial Returns",
      intro: `Given the capex range and a P50 schedule, our first-pass IRR envelope for ${product} at this scale is 12–17%. What is your hurdle, and have you modelled it?`,
      hypothesis: `18–20% threshold; not yet formally modelled`,
      options: [
        "20% threshold, not yet modelled",
        "18% threshold, basic model exists",
        "15% threshold, full model with sensitivities",
        "Not yet defined",
      ],
      correctIdx: 0,
    },
  ];
}

const GENERIC_CAPEX_NORMS = {
  engineering:  0.155,
  procurement:  0.720,
  logistics:    0.048,
  construction: 0.158,
  commissioning:0.022,
  owners:       0.013,
  // contingency applied on top
  contingencyOnTotal: 0.115,
};

function genericCapexRows(point: number): CapexRow[] {
  // Build rows from a single point estimate using fixed norms.
  // Numbers are illustrative — purpose is to look credible, not pinpoint accurate.
  const eng = point * GENERIC_CAPEX_NORMS.engineering;
  const proc = point * GENERIC_CAPEX_NORMS.procurement;
  const logi = point * GENERIC_CAPEX_NORMS.logistics;
  const con = point * GENERIC_CAPEX_NORMS.construction;
  const com = point * GENERIC_CAPEX_NORMS.commissioning;
  const own = point * GENERIC_CAPEX_NORMS.owners;
  const cont = point * GENERIC_CAPEX_NORMS.contingencyOnTotal;

  return [
    { cat: "A. ENGINEERING",          method: 5, usd: null, inr: null, total: round(eng),  pct: pct(eng,  point), bold: true },
    { cat: "    FEED",                method: 5, usd: null, inr: null, total: round(eng*0.26), pct: pct(eng*0.26, point) },
    { cat: "    Detailed Engineering",method: 5, usd: null, inr: null, total: round(eng*0.43), pct: pct(eng*0.43, point) },
    { cat: "    Project Engineering", method: 5, usd: null, inr: null, total: round(eng*0.31), pct: pct(eng*0.31, point) },
    { cat: "B. PROCUREMENT",          method: 4, usd: null, inr: null, total: round(proc), pct: pct(proc, point), bold: true },
    { cat: "    Mechanical",          method: 4, usd: null, inr: null, total: round(proc*0.36), pct: pct(proc*0.36, point) },
    { cat: "    Process Packages",    method: 4, usd: null, inr: null, total: round(proc*0.10), pct: pct(proc*0.10, point) },
    { cat: "    CSA",                 method: 4, usd: null, inr: null, total: round(proc*0.18), pct: pct(proc*0.18, point) },
    { cat: "    Piping",              method: 4, usd: null, inr: null, total: round(proc*0.09), pct: pct(proc*0.09, point) },
    { cat: "    Electrical",          method: 4, usd: null, inr: null, total: round(proc*0.12), pct: pct(proc*0.12, point) },
    { cat: "    Instrumentation",     method: 4, usd: null, inr: null, total: round(proc*0.13), pct: pct(proc*0.13, point) },
    { cat: "    HSEF + Misc",         method: 4, usd: null, inr: null, total: round(proc*0.02), pct: pct(proc*0.02, point) },
    { cat: "C. LOGISTICS",            method: 5, usd: null, inr: null, total: round(logi), pct: pct(logi, point), bold: true },
    { cat: "D. CONSTRUCTION (INDIA)", method: 5, usd: null, inr: null, total: round(con),  pct: pct(con,  point), bold: true },
    { cat: "E. COMMISSIONING",        method: 5, usd: null, inr: null, total: round(com),  pct: pct(com,  point), bold: true },
    { cat: "F. OWNER'S COSTS",        method: 5, usd: null, inr: null, total: round(own),  pct: pct(own,  point), bold: true },
    { cat: "G. CONTINGENCY (11.5%)",  method: 5, usd: null, inr: null, total: round(cont), pct: pct(cont, point), bold: true },
  ];
}

function round(x: number): number {
  return Math.round(x * 10) / 10;
}
function pct(part: number, whole: number): number {
  return Math.round((part / whole) * 1000) / 10;
}

// Indicative ₹/KTPA factors for unknown specialty / petrochem products.
// Specialty chemicals lean higher; commodities lean lower.
const DEFAULT_PER_KTPA = 11.5; // ₹ Cr per KTPA — middle-of-road specialty/petrochem

export function genericCase(product: string, capacityLow: number, capacityHigh: number, location: string): Case {
  const capacityMid = Math.round((capacityLow + capacityHigh) / 2);
  const point = Math.round(capacityMid * DEFAULT_PER_KTPA);
  const low = Math.round(point * 0.86);
  const high = Math.round(point * 1.18);
  const userStated = Math.round(point * 1.03);

  return {
    id: "generic",
    product: product,
    matchKeywords: [],
    defaultCapacity: { low: capacityLow, high: capacityHigh },
    defaultLocation: location,
    researchHints: [
      `${product} India demand 2024-30`,
      `comparable ${product} capacity announcements`,
      `${location} cluster utility / land availability`,
    ],
    probes: genericProbes(product, capacityMid, location),
    report: {
      pdri: {
        overall: 740,
        strategy:   { score: 165, max: 250, label: "needs deepening" },
        technology: { score: 155, max: 250, label: "gap" },
        project:    { score: 195, max: 300, label: "largest gap" },
        finance:    { score: 145, max: 200, label: "depends on Project" },
      },
      capex: {
        low,
        point,
        high,
        userStated,
        userSource: "single EPC quote",
        variancePct: 3.0,
      },
      schedule: { userTarget: 30, p50: 35, p90: 40 },
      comparables: [
        {
          name: `Indian peer ${capacityMid - 30} KTPA, 2019`,
          original: Math.round((capacityMid - 30) * DEFAULT_PER_KTPA * 0.85),
          adjusted: Math.round(point * 0.94),
          adjustment: `Scope-adjusted to ${capacityMid} KTPA + ~18% inflation`,
        },
        {
          name: `Indian peer ${capacityMid + 40} KTPA, 2021`,
          original: Math.round((capacityMid + 40) * DEFAULT_PER_KTPA * 0.96),
          adjusted: Math.round(point * 0.97),
          adjustment: `Scale-adjusted down to ${capacityMid} KTPA`,
        },
        {
          name: `Anonymized Asian peer ${capacityMid + 50} KTPA, 2020`,
          original: Math.round((capacityMid + 50) * DEFAULT_PER_KTPA * 1.05),
          adjusted: Math.round(point * 0.96),
          adjustment: "Geography-adjusted to Indian execution cost base",
        },
      ],
      mismatch: {
        show: false,
        title: "",
        body: "",
      },
      capexRows: genericCapexRows(point),
      capexTotal: point,
      aaceDeliverables: [
        { name: "Project Scope Description",            status: "provided" },
        { name: "Plant Production / Facility Capacity", status: "provided" },
        { name: "Plant Location",                       status: "provided" },
        { name: "Block Flow Diagrams",                  status: "inferred" },
        { name: "Process Equipment List",               status: "inferred" },
        { name: "Soils & Hydrology",                    status: "missing" },
        { name: "Project Master Schedule",              status: "missing" },
        { name: "Escalation Strategy",                  status: "missing" },
        { name: "Work Breakdown Structure",             status: "missing" },
        { name: "Project Code of Accounts",             status: "missing" },
        { name: "Plot Plans",                           status: "missing" },
        { name: "Process Flow Diagrams",                status: "missing" },
        { name: "Heat & Material Balances",             status: "missing" },
        { name: "Utility Equipment List",               status: "missing" },
        { name: "Electrical One-Line",                  status: "missing" },
      ],
      narrative: {
        strategyRightToWin:
          `Right-to-win for ${product} at this scale typically rests on feedstock advantage, locked offtake, or geographic / logistics edge. We will sharpen this once you confirm your strategic posture.`,
        strategyRisks:
          `(1) Import-parity pressure from Asian competitors. (2) Demand inflection assumptions at COD. (3) Cost-driven vs schedule-driven posture not yet declared at board level.`,
        technologyMaturity:
          `For ${product} at ${capacityMid} KTPA there are typically 2–3 commercially proven licensors. Maturity must be confirmed before efficiency — an efficient unproven route is far riskier than a proven inefficient one.`,
        technologyEfficiency:
          `Yield, energy intensity, and effluent norms vary materially between licensors. We will populate reference-class values once licensor selection is confirmed.`,
        financeIrr:
          `12–17% at current capex range, P50 schedule, and base case pricing. Sensitivity to capex and schedule is roughly ±2 points per ±10% movement.`,
        financeBankability:
          `No formal model exists. Lenders will require feedstock supply commitment, at least one offtake LOI, and a Class-4 capex before commitment letter on a project of this scale.`,
        scheduleCriticalPath:
          `EIA clearance (8–10 months) → long-lead equipment fabrication (12–16 months) → site construction with monsoon overlap. Your 30-month target is 3–5 months optimistic against reference-class.`,
        capexCta:
          `Your AACE Class 5 panel shows 10+ missing deliverables. Your EPC quote sits in the upper end of the reference range. A capex review with named comparables typically tightens to ±10% and surfaces 5–10% of value engineering.`,
      },
      inferredStage: "FEL_1",
      userClaimedStage: "FEL_1",
      varianceFlags: {
        engineering: { value: pct(point * GENERIC_CAPEX_NORMS.engineering, point),   ok: true,  note: "within norm" },
        procurement: { value: pct(point * GENERIC_CAPEX_NORMS.procurement, point),   ok: false, note: "above norm — typical for FEL-1" },
        construction:{ value: pct(point * GENERIC_CAPEX_NORMS.construction, point),  ok: true,  note: "within norm" },
        contingency: { value: pct(point * GENERIC_CAPEX_NORMS.contingencyOnTotal,point), ok: false, note: "below FEL-1 norm (15–20%)" },
      },
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Router
// ─────────────────────────────────────────────────────────────────────────────

const CURATED_CASES: Case[] = [PHENOL_CASE, MEG_CASE];

export function getCase(
  product: string,
  capacityLow: number,
  capacityHigh: number,
  location: string,
): Case {
  const p = product.trim().toLowerCase();
  for (const c of CURATED_CASES) {
    if (c.matchKeywords.some((k) => p.includes(k))) return c;
  }
  return genericCase(product, capacityLow, capacityHigh, location);
}
