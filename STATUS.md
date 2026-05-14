# TrustGrowth AI Project Navigator — Prototype Status

Last updated: 2026-05-14

A plain-English checklist of what's built, what's mocked, and what's still missing — measured against the Product Brief.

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
  - AACE Class 5 deliverables panel (provided / inferred / missing) — dynamically updated by document uploads.
  - Pluto-style CAPEX table with discipline breakdown.
  - Low / Point / High estimate with user-stated variance.
  - 3 named comparable projects.
  - Variance flags vs norms (Engineering / Procurement / Construction / Contingency).
  - L1 schedule chart with critical-path note.
  - Three consulting CTAs — primary CTA links to pre-call brief.
  - Subscription gate — Razorpay for India, Stripe for international.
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

### Document upload (§23)
- 4 upload zones in the report page: Market Research, CAPEX Study, Project Schedule, Org Chart.
- File metadata (name, size, category) saved to `Document` table. Binary not stored (prototype behaviour).
- AACE panel updates live on page refresh — `applyDocumentUploads()` in `lib/aace-rules.ts` upgrades statuses (missing → inferred → provided) based on uploaded categories.
- API: `GET / POST / DELETE /api/projects/[id]/documents`.

### Pre-call brief (§26.4)
- `/project/[id]/brief` — server-rendered page Harshit sees before any client call.
- 7 data sections: contact profile, project summary, PDRI snapshot, Entry Score with factor interpretations, Lead Heat, all probe answers, document maturity.
- 6 derived talking points selected by logic (governance gap, transition intensity, technology licensor status, schedule ambition, document gaps, edit engagement).
- Recommended service paragraph tailored to the factor profile.
- Copy-to-clipboard + pre-filled mailto. Template in `lib/brief-template.ts`.
- Primary consulting CTA in the report now links here instead of bare mailto.

### PDF download with watermark (§19)
- `GET /api/projects/[id]/report-pdf` — Node.js route, streams a real PDF using `@react-pdf/renderer`.
- 4 pages: cover (dark ink, CAPEX headline, FEL stage), PDRI + AACE panel, CAPEX discipline table + variance flags + comparables, schedule + all narrative summaries.
- Footer on every page: `GENERATED USING TRUSTGROWTH AI PROJECT NAVIGATOR — DATA MAY NOT BE CORRECT · PROTOTYPE · NOT FOR DISTRIBUTION`.
- "↓ Download PDF" button in the report header. `lib/pdf/report-document.tsx`.

### Razorpay subscription + GST invoice — India (§28)
- Full payment flow: create-order → Razorpay checkout (UPI / card / NetBanking) → HMAC signature verify → subscription activated → GST invoice PDF.
- Pricing: ₹16,600 base + 18% IGST = **₹19,588/month total**.
- Routes: `POST /api/subscribe/create-order`, `POST /api/subscribe/verify`, `POST /api/webhooks/razorpay` (backup), `GET /api/invoices/[id]`.
- On payment success: `User.subscriptionStatus → ACTIVE`, `Subscription` row upserted with `currentPeriodEnd`, `Invoice` row marked `PAID`.
- GST invoice PDF (`lib/pdf/invoice-document.tsx`): company header, bill-to, line item, totals with IGST 18%, PAID stamp, HSN 998314.
- Success page at `/subscribe/success` with invoice download button.

### Stripe subscription — International (§28)
- Full payment flow: create Stripe Checkout Session → hosted Stripe checkout → `checkout.session.completed` webhook → subscription activated → receipt PDF.
- Pricing: **$250/month** (no GST for international).
- Routes: `POST /api/stripe/create-checkout`, `POST /api/webhooks/stripe`.
- On payment success: same DB transaction as Razorpay — `User.subscriptionStatus → ACTIVE`, `Subscription` upserted, `Invoice` marked `PAID`.
- Receipt PDF reuses `lib/pdf/invoice-document.tsx` — renders as "RECEIPT" in USD with no GST section when `provider = STRIPE`.
- Success page handles both `?invoiceId=` (Razorpay) and `?session_id=` (Stripe) redirects.
- **Country-based routing**: payment gate shows Razorpay for `country = "India"`, Stripe for all other countries. Copy and pricing adapt to match.
- `Invoice.provider` field (RAZORPAY | STRIPE) tracks which path was used.
- Test keys in `.env.local`. Test card: `4242 4242 4242 4242`, any future expiry, any CVV.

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
- **Document extraction** is metadata-only. Files are not read or parsed — AACE flips are based on upload category, not file contents.
- **GSTIN** on the invoice is illustrative. Real GST registration required before production billing.
- **Stripe webhook** (`STRIPE_WEBHOOK_SECRET`) is a placeholder in dev — subscription activates via success-page redirect instead. Configure the webhook for production.

---

## What's left to build for a full prototype

### High-impact next steps (no AI required)
1. **Calendly embeds (§26)** — replace the mailto CTAs with real Calendly slots; the booking webhook fires the pre-call brief generator.
2. **Org-chart RACI gap analysis** — when the user uploads an org chart, extract role names (mock with regex), compare against a Pluto-style template, output the gap. This is the Funnel 2 wedge per §9.2.

### Requires real AI (Anthropic API + a web search provider)
3. **Live company research** — replace the animation with real web searches (Tavily free tier covers 1,000 / month). Find the company's revenue, leadership, capacity history, fed into probe context.
4. **Per-project probe generation** — currently probes are hard-coded per case. With an LLM, generate probes from research findings.
5. **Per-project report generation** — replace the canned case payloads with LLM-generated narratives. Provenance / citation layer per §29.5.
6. **Adaptive probe depth after edits (§24.3)** — once a user starts editing seriously, the next probe gets more specific.

### Operator console — more views
7. **Bookings calendar** (view 3 from §27).
8. **Funnel analytics** — conversion rates by funnel and Lead Heat tier (view 4).
9. **Calibration panel** — AI vs Harshit-manual scoring comparison (view 5).
10. **Subscription analytics** — free-to-paid conversion, ARPU, churn, LTV by Entry Score tier (view 6).
11. **Real-time alerts** — daily digest email + Slack webhook for Lead Heat > 8 and edit-threshold crossings.

### Infrastructure / commerce
12. **Subscription enforcement** — block report generation past free-tier caps once subscription lapses.
13. **Token cap enforcement (§10.5)** — per-call accounting, soft warning at 70/90/100%, hard stop.
14. **Real GSTIN + invoicing pipeline** — sequential invoice numbers, IGST vs CGST/SGST split by state, PDF email delivery.
15. **Domain allowlist learning (§15 Step 4)** — promote a domain to "trusted" after 3+ verified users.
16. **SOC 2 prep + audit log** — every document access / export / payment logged.
17. **Stripe webhook for production** — configure endpoint in Stripe dashboard, set `STRIPE_WEBHOOK_SECRET` in env.

---

## Notes for next session

- Recommended order: **Calendly → RACI gap analysis → real AI (Anthropic + Tavily)**.
- The Anthropic API can slot in at `completeProbes()` in `app/project/[id]/probes/actions.ts` — the LLM just needs to produce a `ReportPayload`. Everything downstream already works.
- Razorpay test keys are in `.env.local`. Test card: `4111 1111 1111 1111`, any future expiry, any CVV. UPI: `success@razorpay`.
- Stripe test keys are in `.env.local`. Test card: `4242 4242 4242 4242`, any future expiry, any CVV.
- Stripe webhook for local testing: install Stripe CLI → `stripe listen --forward-to localhost:3000/api/webhooks/stripe` → copy printed secret into `STRIPE_WEBHOOK_SECRET`.
- `.env.local` controls all gates (`ADMIN_EMAILS`, Razorpay keys, Stripe keys). Keep secrets out of git.
- Production build (`npm run build && npm start`) cuts dev-mode latency by 50–70%.
