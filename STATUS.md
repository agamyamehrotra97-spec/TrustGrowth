# TrustGrowth AI Project Navigator — Prototype Status

Last updated: 2026-05-13

A plain-English checklist of what's built, what's mocked, and what's still missing — measured against the [Product Brief](../Downloads/TrustGrowth_Product_Brief_1%20(1).docx).

---

## What works today

### Landing page
- Hero, two-causes section, pathways band, how-it-works, pricing, who-we-are, final CTA — full marketing site live.

### Sign-in & accounts
- Clerk auth wired up.
- Corporate-email-only gate enforced in three layers (middleware, server auth, Clerk webhook). Gmail / Yahoo / iCloud etc. are blocked.
- Onboarding form captures company name, job title, country.
- Free-tier limit: 1 project per user enforced server-side.

### Project flow (end-to-end, no AI)
- **New project**: product / capacity range / location form.
- **Active research screen**: animated console-style lines, personalized with the user's company name and the case-specific signals.
- **7 probe sets** in foundation-hierarchy order (Strategy → Technology → Project → Finance). "Confirm or correct our hypothesis" pattern with `MATCHES RESEARCH` highlight.
- **Generation screen**: animated progress.
- **FEL-1 report** renders with everything the brief asks for:
  - FEL stage banner + user-claim comparison.
  - Maturity-mismatch warning (when applicable).
  - PDRI score with plain-English thresholds (< 600 detail engineering, < 300 ordering, < 200 construction) per §20.
  - 4 pathway sub-scores with Project highlighted as "main gap".
  - AACE Class 5 deliverables panel (provided / inferred / missing).
  - Pluto-style CAPEX table with discipline breakdown.
  - Low / Point / High estimate with user-stated variance.
  - 3 named comparable projects.
  - Variance flags vs norms (Engineering / Procurement / Construction / Contingency).
  - L1 schedule chart with critical-path note.
  - Three consulting CTAs (mailto).
  - Subscription gate at the bottom.
- Watermark banner persistent on every page.

### Multi-product cases (no AI needed)
- **Phenol** — canonical Appendix C / E data, full Pluto CAPEX.
- **MEG** (Mono Ethylene Glycol) — own probes, own capex (OMEGA package), own narrative, IRR-vs-Strategy mismatch.
- **Generic fallback** — any unknown product gets a scale-calibrated Class-5 report (₹11.5 cr/KTPA, scaled to user's capacity input).
- Fuzzy product matching routes to the right case.

### Edit-behavior tracking (§24)
- 6 narrative panels in the report are editable textareas with debounced auto-save.
- Visual cues: pencil icon, dashed border, "click to edit" hint, status badge (`AI draft → saving → ✓ your edit`).
- Edits stored per-section in `NarrativeEdit` table with edit count + depth.
- Deep rewrites flagged (≥150 chars changed).

### Return tracking (§25)
- Every visit to a report page logs a `ReturnVisit` row.
- De-duped within 5-minute windows so a single page load doesn't double-count.

### Entry Score (§22)
- Deterministic 5-factor scorer (EC × TI × GG × II × DPC, geometric mean) mapping probe answers + capacity + job title → score 1.0–5.0.
- Computed at probe-flow completion. Stored on the project with factor breakdown.

### Lead Heat (§24.4 / §25.4)
- Formula `Entry × log(1 + returns) × (1 + edit_mult)` computed on the fly.
- Edit multiplier capped at 0.5 per the brief.
- Tiers: Critical (>8) / Active (4–8) / Standard (1–4) / Cold (<1).

### Operator console — `/admin`
- Separate URL-only route. Gated by `ADMIN_EMAILS` env allowlist.
- Dark-themed `AdminShell` so it visually feels separate from the user app.
- **Lead Heat leaderboard**: all projects sorted, tier counters at top, full signal columns.
- **Per-user detail page** (`/admin/user/[id]`):
  - Lead Heat score + tier badge.
  - Entry Score with all 5 factor sub-scores (EC, TI, GG, II, DPC).
  - Return count + log term.
  - Edit engagement count + deep-rewrite count + multiplier.
  - PDRI breakdown per pathway.
  - All probe answers the user gave.
  - **Edit history with original AI draft vs user edit side-by-side** — the calibration gold per §22.4.

### Performance
- `getCurrentUser` wrapped in React `cache()` so multiple call sites in one request share one round-trip.
- `requireUserFast` skips the Clerk HTTP fetch — server actions and hot pages use it (20–50ms vs 800–1500ms).
- Read-first user upsert: only writes to DB when fields drift.

---

## What's mocked (looks real, isn't)

- **Research screen lines** are a fixed-time animation. No real web search is happening.
- **Generation screen lines** are a fixed-time animation. No real LLM call.
- **Probe options** are hard-coded per case. The "MATCHES RESEARCH" label always points to a pre-chosen index.
- **Comparable projects** in reports are pre-written, not retrieved.
- **AACE panel statuses** are static per case. They do not yet flip based on document uploads (because uploads aren't built).

---

## What's left to build for a full prototype

### High-impact next steps (no AI required)
1. **Document upload (§23)** — 4 categories (market research, capex, schedule, org chart). Real file upload, mock extraction. AACE panel statuses flip from `missing → inferred → provided` deterministically based on uploaded filename keywords.
2. **Pre-call brief generator (§26.4)** — templated string filling in the user's probe answers + Entry Score + Lead Heat. Email link in the consulting CTA pre-fills the brief. Looks AI-generated; it's `mustache`.
3. **PDF / DOCX download with watermark (§19)** — `react-pdf` or `docx-js`. The brief gives the exact watermark text.
4. **Razorpay India sandbox + GST invoice template (§28)** — Razorpay's test mode is free and has a real-looking UPI / card / NetBanking flow with GST PDF generation. Subscription state machine in our DB.
5. **Calendly embeds (§26)** — replace the mailto CTAs with real Calendly slots; the booking webhook fires the pre-call brief generator.
6. **Org-chart RACI gap analysis** — when the user uploads an org chart, extract role names (mock with regex), compare against a Pluto-style template, output the gap. This is the Funnel 2 wedge per §9.2.

### Requires real AI (Anthropic API + a web search provider)
7. **Live company research** — replace the animation with real web searches (Tavily free tier covers 1,000 / month). Find the company's revenue, leadership, capacity history, fed into probe context.
8. **Per-project probe generation** — currently probes are hard-coded per case. With an LLM, generate probes from research findings.
9. **Per-project report generation** — replace the canned case payloads with LLM-generated narratives. Provenance / citation layer per §29.5.
10. **Adaptive probe depth after edits (§24.3)** — once a user starts editing seriously, the next probe gets more specific.

### Operator console — more views
11. **Bookings calendar** (view 3 from §27).
12. **Funnel analytics** — conversion rates by funnel and Lead Heat tier (view 4).
13. **Calibration panel** — AI vs Harshit-manual scoring comparison (view 5).
14. **Subscription analytics** — free-to-paid conversion, ARPU, churn, LTV by Entry Score tier (view 6).
15. **Real-time alerts** — daily digest email + Slack webhook for Lead Heat > 8 and edit-threshold crossings.

### Infrastructure / commerce
16. **Subscription enforcement** — block report generation past free-tier caps.
17. **Token cap enforcement (§10.5)** — per-call accounting, soft warning at 70/90/100%, hard stop.
18. **GST registration & invoicing pipeline** — sequential invoice numbers, HSN code 998314, IGST vs CGST/SGST split, PDF + email.
19. **Domain allowlist learning (§15 Step 4)** — promote a domain to "trusted" after 3+ verified users.
20. **Stripe** — international payments path.
21. **SOC 2 prep + audit log** — every document access / export / payment logged.

---

## Notes for the next session

- Recommended order: **document upload → pre-call brief → PDF download** before touching real AI. These unlock the most demo-perceptible features without burning tokens.
- The Anthropic API + Tavily can be added on top of the existing case shape — the LLM just needs to produce a `ReportPayload`. Everything downstream already works.
- `.env.local` controls all the gates (`ADMIN_EMAILS`, etc.). Keep secrets out of git.
- Production build (`npm run build && npm start`) cuts dev-mode latency by 50–70% — useful for any speed-sensitive showcase.
