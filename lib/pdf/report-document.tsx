// React-PDF document for the FEL-1 first-pass report.
// Uses built-in PDF fonts (Helvetica, Times-Roman) — no external font embedding required.

import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
} from "@react-pdf/renderer";
import type { ReportPayload, AACEItem } from "@/lib/data/cases";

// ─── Design tokens (matching tailwind.config.ts) ──────────────────────────────
const C = {
  ink:        "#1a1612",
  ink2:       "#3a342d",
  ink3:       "#6b6358",
  paper:      "#f5f0e8",
  paper2:     "#ebe4d6",
  paper3:     "#ddd3bf",
  accent:     "#b8471f",
  green:      "#3d6b3a",
  bgGreen:    "#e6efe5",
  amber:      "#a8761c",
  bgAmber:    "#fbeed3",
  red:        "#992b1a",
  bgRed:      "#fce8e3",
};

const s = StyleSheet.create({
  // Pages
  page: {
    backgroundColor: C.paper,
    paddingTop: 44,
    paddingBottom: 56,
    paddingHorizontal: 48,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink,
  },
  coverPage: {
    backgroundColor: C.ink,
    paddingTop: 64,
    paddingBottom: 56,
    paddingHorizontal: 56,
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.paper,
    flexDirection: "column",
    justifyContent: "space-between",
  },

  // Footer / watermark
  footer: {
    position: "absolute",
    bottom: 20,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 0.5,
    borderTopColor: C.paper3,
    paddingTop: 6,
  },
  footerText: {
    fontFamily: "Helvetica",
    fontSize: 6.5,
    color: C.ink3,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // Typography
  eyebrow: {
    fontFamily: "Helvetica",
    fontSize: 7,
    color: C.accent,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  eyebrowDark: {
    fontFamily: "Helvetica",
    fontSize: 7,
    color: C.paper3,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  h1: {
    fontFamily: "Times-Roman",
    fontSize: 36,
    color: C.paper,
    marginBottom: 6,
    lineHeight: 1.1,
  },
  h2: {
    fontFamily: "Times-Roman",
    fontSize: 20,
    color: C.ink,
    marginBottom: 4,
    lineHeight: 1.15,
  },
  h3: {
    fontFamily: "Times-Bold",
    fontSize: 10,
    color: C.ink,
    marginBottom: 3,
  },
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: C.ink,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.ink3,
    marginBottom: 10,
  },
  body: {
    fontFamily: "Helvetica",
    fontSize: 9,
    color: C.ink2,
    lineHeight: 1.55,
  },
  mono: {
    fontFamily: "Courier",
    fontSize: 8,
    color: C.ink3,
  },
  label: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: C.ink3,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 1,
  },

  // Layout
  row: { flexDirection: "row", gap: 8 },
  col: { flex: 1 },
  mb4:  { marginBottom: 4 },
  mb8:  { marginBottom: 8 },
  mb16: { marginBottom: 16 },
  mb24: { marginBottom: 24 },

  // Boxes
  inkBox: {
    backgroundColor: C.ink,
    padding: 12,
    marginBottom: 8,
  },
  paper2Box: {
    backgroundColor: C.paper2,
    padding: 12,
    marginBottom: 8,
  },
  accentBorder: {
    borderLeftWidth: 3,
    borderLeftColor: C.accent,
    paddingLeft: 10,
    paddingVertical: 6,
    marginBottom: 8,
  },
  amberBorder: {
    borderLeftWidth: 3,
    borderLeftColor: C.amber,
    paddingLeft: 10,
    paddingVertical: 6,
    marginBottom: 8,
  },

  // PDRI score
  pdriScore: {
    fontFamily: "Times-Roman",
    fontSize: 64,
    color: C.amber,
    lineHeight: 1,
  },

  // Table
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: C.paper3,
    paddingVertical: 5,
    alignItems: "center",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: C.ink,
    paddingVertical: 5,
    paddingHorizontal: 4,
  },
  tableHeaderText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 6.5,
    color: C.paper,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tableCell: {
    fontFamily: "Courier",
    fontSize: 8,
    color: C.ink,
  },
  tableCellRight: {
    fontFamily: "Courier",
    fontSize: 8,
    color: C.ink,
    textAlign: "right",
  },

  // AACE
  aaceBox: {
    padding: 10,
    flex: 1,
  },
  aaceCount: {
    fontFamily: "Times-Roman",
    fontSize: 26,
    lineHeight: 1,
    marginBottom: 4,
  },
  aaceItem: {
    fontFamily: "Helvetica",
    fontSize: 7.5,
    color: C.ink2,
    marginBottom: 2,
  },

  // Pathway bar
  pathwayRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  pathwayLabel: {
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.ink2,
    width: 70,
  },
  pathwayBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: C.paper3,
  },
  pathwayBarFill: {
    height: 6,
    backgroundColor: C.accent,
  },
  pathwayScore: {
    fontFamily: "Courier-Bold",
    fontSize: 8,
    color: C.ink,
    width: 40,
    textAlign: "right",
  },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function PageFooter({ pageNum, total }: { pageNum: number; total: number }) {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerText}>
        GENERATED USING TRUSTGROWTH AI PROJECT NAVIGATOR — DATA MAY NOT BE CORRECT · hk2223@cornell.edu
      </Text>
      <Text style={s.footerText}>
        {pageNum} / {total}  ·  PROTOTYPE · NOT FOR DISTRIBUTION
      </Text>
    </View>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={s.mb16}>
      <Text style={s.sectionTitle}>{title}</Text>
      <Text style={s.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function PathwayBar({
  name, score, max, label, highlight,
}: {
  name: string; score: number; max: number; label: string; highlight?: boolean;
}) {
  const pct = Math.min(score / max, 1);
  return (
    <View style={s.pathwayRow}>
      <Text style={[s.pathwayLabel, highlight ? { color: C.accent, fontFamily: "Helvetica-Bold" } : {}]}>
        {name}
      </Text>
      <View style={s.pathwayBarBg}>
        <View style={[s.pathwayBarFill, { width: `${Math.round(pct * 100)}%`, backgroundColor: highlight ? C.accent : C.ink3 }]} />
      </View>
      <Text style={[s.pathwayScore, highlight ? { color: C.accent } : {}]}>
        {score}/{max}
      </Text>
      <Text style={[s.mono, { width: 60 }]}>{label}</Text>
    </View>
  );
}

function AACEColumn({ status, items, bg, color }: {
  status: string; items: AACEItem[]; bg: string; color: string;
}) {
  const filtered = items.filter((i) => i.status === status);
  return (
    <View style={[s.aaceBox, { backgroundColor: bg }]}>
      <Text style={[s.label, { color, marginBottom: 2 }]}>{status}</Text>
      <Text style={[s.aaceCount, { color }]}>{filtered.length}</Text>
      {filtered.map((item) => (
        <Text key={item.name} style={s.aaceItem}>· {item.name}</Text>
      ))}
    </View>
  );
}

// ─── Document ─────────────────────────────────────────────────────────────────

export type PDFReportProps = {
  product: string;
  capacityLow: number;
  capacityHigh: number;
  capacityUnit: string;
  location: string;
  company: string;
  generatedAt: string;
  userStage: string;
  data: ReportPayload;
  aaceItems: AACEItem[];
};

export function ReportPDFDocument({
  product, capacityLow, capacityHigh, capacityUnit, location,
  company, generatedAt, userStage, data, aaceItems,
}: PDFReportProps) {
  const total = 4;

  return (
    <Document
      title={`TrustGrowth FEL-1 Report — ${product} Plant`}
      author="TrustGrowth AI Project Navigator"
      subject="FEL-1 First-Pass Assessment"
      creator="TrustGrowth"
    >
      {/* ── PAGE 1: COVER ── */}
      <Page size="A4" style={s.coverPage}>
        {/* Top */}
        <View>
          <Text style={s.eyebrowDark}>TrustGrowth AI Project Navigator</Text>
          <Text style={[s.eyebrowDark, { marginBottom: 20 }]}>FEL-1 First-Pass Assessment Report</Text>
          <Text style={s.h1}>{product} Plant</Text>
          <Text style={[s.body, { color: C.paper3, fontSize: 13, fontFamily: "Times-Italic", marginBottom: 24 }]}>
            {capacityLow}–{capacityHigh} {capacityUnit} · {location}
          </Text>

          {/* Stage grid */}
          <View style={[s.row, { marginBottom: 24 }]}>
            <View style={[s.col, { backgroundColor: "#ffffff15", padding: 12 }]}>
              <Text style={s.eyebrowDark}>Inferred FEL stage</Text>
              <Text style={{ fontFamily: "Times-Roman", fontSize: 18, color: C.paper }}>
                {(data.inferredStage ?? "FEL_1").replace("_", "-")}
              </Text>
            </View>
            <View style={[s.col, { backgroundColor: "#ffffff10", padding: 12 }]}>
              <Text style={s.eyebrowDark}>User claim</Text>
              <Text style={{ fontFamily: "Times-Roman", fontSize: 18, color: C.paper }}>
                {userStage.replace("_", "-")}
              </Text>
            </View>
            <View style={[s.col, { backgroundColor: "#ffffff10", padding: 12 }]}>
              <Text style={s.eyebrowDark}>PDRI score</Text>
              <Text style={{ fontFamily: "Times-Roman", fontSize: 18, color: C.amber }}>
                {data.pdri.overall}
              </Text>
            </View>
          </View>

          {/* CAPEX headline */}
          <View style={{ borderTopWidth: 0.5, borderTopColor: "#ffffff30", paddingTop: 16, marginBottom: 16 }}>
            <Text style={s.eyebrowDark}>Class-5 CAPEX point estimate</Text>
            <Text style={{ fontFamily: "Times-Roman", fontSize: 28, color: C.paper, marginBottom: 4 }}>
              ₹ {data.capex.point.toLocaleString()} Cr
            </Text>
            <Text style={[s.mono, { color: C.paper3, fontSize: 7 }]}>
              LOW ₹{data.capex.low.toLocaleString()} Cr  ·  HIGH ₹{data.capex.high.toLocaleString()} Cr  ·  ±19% Class-5 range
            </Text>
          </View>
        </View>

        {/* Bottom */}
        <View>
          <View style={{ borderTopWidth: 0.5, borderTopColor: "#ffffff30", paddingTop: 12 }}>
            <Text style={[s.mono, { color: C.paper3, fontSize: 7, marginBottom: 3 }]}>
              PREPARED FOR: {company.toUpperCase()}
            </Text>
            <Text style={[s.mono, { color: C.paper3, fontSize: 7, marginBottom: 3 }]}>
              GENERATED: {generatedAt}
            </Text>
            <Text style={[s.mono, { color: C.accent, fontSize: 7 }]}>
              PROTOTYPE · DATA MAY NOT BE CORRECT · GENERATED USING TRUSTGROWTH AI PROJECT NAVIGATOR
            </Text>
          </View>
        </View>
      </Page>

      {/* ── PAGE 2: PDRI + AACE ── */}
      <Page size="A4" style={s.page}>
        <PageFooter pageNum={2} total={total} />

        {/* PDRI */}
        <SectionHeader
          title="PDRI Score & Pathway Breakdown"
          subtitle="Project Definition Rating Index — AACE International RP 113-20"
        />
        <View style={[s.row, { marginBottom: 20 }]}>
          <View style={[s.col, s.amberBorder]}>
            <Text style={s.label}>Overall PDRI</Text>
            <Text style={s.pdriScore}>{data.pdri.overall}</Text>
            <Text style={[s.mono, { marginTop: 4 }]}>FEL-1 target &lt; 600</Text>
            <View style={{ marginTop: 8 }}>
              <Text style={[s.mono, { fontSize: 7, marginBottom: 2 }]}>PDRI &lt; 600 → detail engineering</Text>
              <Text style={[s.mono, { fontSize: 7, marginBottom: 2 }]}>PDRI &lt; 300 → order long-lead equipment</Text>
              <Text style={[s.mono, { fontSize: 7 }]}>PDRI &lt; 200 → construction</Text>
            </View>
          </View>
          <View style={s.col}>
            <Text style={[s.label, { marginBottom: 8 }]}>Pathway scores</Text>
            <PathwayBar name="Strategy"   score={data.pdri.strategy.score}   max={data.pdri.strategy.max}   label={data.pdri.strategy.label} />
            <PathwayBar name="Technology" score={data.pdri.technology.score} max={data.pdri.technology.max} label={data.pdri.technology.label} />
            <PathwayBar name="Project"    score={data.pdri.project.score}    max={data.pdri.project.max}    label={data.pdri.project.label}    highlight />
            <PathwayBar name="Finance"    score={data.pdri.finance.score}    max={data.pdri.finance.max}    label={data.pdri.finance.label} />
          </View>
        </View>

        {/* Mismatch */}
        {data.mismatch.show && (
          <View style={[s.accentBorder, { marginBottom: 20 }]}>
            <Text style={[s.eyebrow, { marginBottom: 3 }]}>⚠ Maturity mismatch detected</Text>
            <Text style={s.h3}>{data.mismatch.title}</Text>
            <Text style={s.body}>{data.mismatch.body}</Text>
          </View>
        )}

        {/* AACE */}
        <SectionHeader
          title="AACE Class 5 Deliverables"
          subtitle="AACE International Recommended Practice 18R-97 — What the standard expects at FEL-1"
        />
        <View style={[s.row, { gap: 6 }]}>
          <AACEColumn status="provided" items={aaceItems} bg={C.bgGreen} color={C.green} />
          <AACEColumn status="inferred" items={aaceItems} bg={C.bgAmber} color={C.amber} />
          <AACEColumn status="missing"  items={aaceItems} bg={C.bgRed}   color={C.red} />
        </View>
        <Text style={[s.mono, { marginTop: 8, fontSize: 7 }]}>
          Source: AACE International RP 18R-97 · Statuses reflect uploaded documents and AI inference.
        </Text>
      </Page>

      {/* ── PAGE 3: CAPEX ── */}
      <Page size="A4" style={s.page}>
        <PageFooter pageNum={3} total={total} />

        <SectionHeader
          title="Project Pathway · Class-5 CAPEX Estimate"
          subtitle="Pluto-style breakdown with discipline detail · Every line traceable to a named comparable"
        />

        {/* Low / Point / High */}
        <View style={[s.row, { marginBottom: 12 }]}>
          {[
            { l: "LOW",   v: `₹ ${data.capex.low.toLocaleString()} Cr`,   em: false },
            { l: "POINT", v: `₹ ${data.capex.point.toLocaleString()} Cr`, em: true  },
            { l: "HIGH",  v: `₹ ${data.capex.high.toLocaleString()} Cr`,  em: false },
          ].map((x) => (
            <View
              key={x.l}
              style={[s.col, {
                padding: 10,
                backgroundColor: x.em ? C.ink : C.paper2,
                borderWidth: x.em ? 0 : 0.5,
                borderColor: C.paper3,
              }]}
            >
              <Text style={[s.label, { color: x.em ? C.paper3 : C.ink3, marginBottom: 3 }]}>{x.l}</Text>
              <Text style={{ fontFamily: "Times-Roman", fontSize: 18, color: x.em ? C.accent : C.ink }}>
                {x.v}
              </Text>
            </View>
          ))}
        </View>

        {/* CAPEX table */}
        <View style={s.tableHeader}>
          {["Discipline", "Method (₹ Cr)", "USD (M)", "INR (₹ Cr)", "Total (₹ Cr)", "% Split"].map((h, i) => (
            <Text key={h} style={[s.tableHeaderText, { flex: i === 0 ? 2 : 1, textAlign: i === 0 ? "left" : "right", paddingHorizontal: 4 }]}>
              {h}
            </Text>
          ))}
        </View>
        {data.capexRows.map((row, i) => (
          <View
            key={i}
            style={[s.tableRow, {
              backgroundColor: row.bold ? C.ink : i % 2 === 0 ? C.paper : C.paper2,
            }]}
          >
            <Text style={[s.tableCell, { flex: 2, paddingHorizontal: 4, color: row.bold ? C.paper : C.ink, fontFamily: row.bold ? "Helvetica-Bold" : "Helvetica", fontSize: 8 }]}>
              {row.cat}
            </Text>
            <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: row.bold ? C.paper : C.ink }]}>
              {row.method.toLocaleString()}
            </Text>
            <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: row.bold ? C.paper3 : C.ink3 }]}>
              {row.usd != null ? row.usd.toFixed(1) : "—"}
            </Text>
            <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: row.bold ? C.paper3 : C.ink3 }]}>
              {row.inr != null ? row.inr.toLocaleString() : "—"}
            </Text>
            <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: row.bold ? C.accent : C.ink }]}>
              {row.total.toLocaleString()}
            </Text>
            <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: row.bold ? C.paper3 : C.ink3 }]}>
              {row.pct}%
            </Text>
          </View>
        ))}

        {/* Variance flags */}
        <View style={[s.inkBox, { marginTop: 12 }]}>
          <Text style={[s.eyebrow, { marginBottom: 6 }]}>Your estimate vs norms — variance flags</Text>
          <View style={s.row}>
            {(["engineering", "procurement", "construction", "contingency"] as const).map((k) => {
              const f = data.varianceFlags[k];
              return (
                <View key={k} style={s.col}>
                  <Text style={[s.mono, { color: f.ok ? C.green : C.amber, fontSize: 7.5 }]}>
                    {f.ok ? "✓" : "⚠"} {k.charAt(0).toUpperCase() + k.slice(1)}
                  </Text>
                  <Text style={[s.mono, { color: C.paper3, fontSize: 7 }]}>{f.value.toFixed(1)}% · {f.note}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Comparables */}
        <View style={{ marginTop: 10 }}>
          <Text style={[s.label, { marginBottom: 6 }]}>Basis — named comparables</Text>
          {data.comparables.map((c, i) => (
            <View key={i} style={[s.tableRow, { backgroundColor: i % 2 === 0 ? C.paper : C.paper2 }]}>
              <Text style={[s.body, { flex: 2, fontSize: 8, paddingHorizontal: 4 }]}>
                {c.name}
              </Text>
              <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4 }]}>
                ₹{c.original.toLocaleString()} Cr
              </Text>
              <Text style={[s.body, { flex: 2, fontSize: 7.5, color: C.ink3, paddingHorizontal: 4 }]}>
                {c.adjustment}
              </Text>
              <Text style={[s.tableCellRight, { flex: 1, paddingHorizontal: 4, color: C.accent, fontFamily: "Courier-Bold" }]}>
                ₹{c.adjusted.toLocaleString()} Cr
              </Text>
            </View>
          ))}
        </View>
      </Page>

      {/* ── PAGE 4: SCHEDULE + NARRATIVES ── */}
      <Page size="A4" style={s.page}>
        <PageFooter pageNum={4} total={total} />

        {/* Schedule */}
        <SectionHeader
          title="L1 Schedule · FID to COD"
          subtitle="Reference-class forecasting against comparable projects"
        />
        <View style={[s.row, { marginBottom: 8 }]}>
          {[
            { l: "User target", v: `${data.schedule.userTarget} months` },
            { l: "P50 (reference class)", v: `${data.schedule.p50} months` },
            { l: "P90 (reference class)", v: `${data.schedule.p90} months` },
          ].map((x) => (
            <View key={x.l} style={[s.col, s.paper2Box]}>
              <Text style={s.label}>{x.l}</Text>
              <Text style={{ fontFamily: "Times-Roman", fontSize: 16, color: C.ink }}>{x.v}</Text>
            </View>
          ))}
        </View>
        <View style={s.amberBorder}>
          <Text style={s.label}>Critical path</Text>
          <Text style={s.body}>{data.narrative.scheduleCriticalPath}</Text>
        </View>

        <View style={{ marginTop: 16, marginBottom: 20, borderTopWidth: 0.5, borderTopColor: C.paper3 }} />

        {/* Narrative summaries */}
        <SectionHeader
          title="Strategic Assessment Summaries"
          subtitle="AI-generated drafts — may reflect user edits where noted"
        />
        <View style={s.row}>
          <View style={s.col}>
            <Text style={s.h3}>Strategy Pathway</Text>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>Right-to-win</Text>
              <Text style={s.body}>{data.narrative.strategyRightToWin}</Text>
            </View>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>Strategic risks</Text>
              <Text style={s.body}>{data.narrative.strategyRisks}</Text>
            </View>
          </View>
          <View style={s.col}>
            <Text style={s.h3}>Technology Pathway</Text>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>Maturity</Text>
              <Text style={s.body}>{data.narrative.technologyMaturity}</Text>
            </View>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>Efficiency</Text>
              <Text style={s.body}>{data.narrative.technologyEfficiency}</Text>
            </View>
          </View>
        </View>
        <View style={[s.row, { marginTop: 8 }]}>
          <View style={s.col}>
            <Text style={s.h3}>Finance Pathway</Text>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>First-pass IRR</Text>
              <Text style={s.body}>{data.narrative.financeIrr}</Text>
            </View>
            <View style={s.mb8}>
              <Text style={[s.label, { color: C.ink3 }]}>Bankability flags</Text>
              <Text style={s.body}>{data.narrative.financeBankability}</Text>
            </View>
          </View>
          <View style={[s.col, s.inkBox, { alignSelf: "flex-start" }]}>
            <Text style={[s.eyebrow, { marginBottom: 6 }]}>Next step</Text>
            <Text style={[s.body, { color: C.paper2 }]}>{data.narrative.capexCta}</Text>
            <Text style={[s.mono, { color: C.accent, marginTop: 8, fontSize: 7 }]}>
              hk2223@cornell.edu
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
