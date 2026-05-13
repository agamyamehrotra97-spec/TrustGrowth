# TrustGrowth · AI Project Navigator

Decision intelligence for industrial capital projects. A Next.js 14 prototype implementing the FEL-1 first-pass assessment flow specified in the TrustGrowth product brief.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind · Clerk (auth) · Prisma · Supabase Postgres · Framer Motion

---

## What this prototype does

A verified corporate user signs up, completes onboarding, creates a project (product / capacity / location), and is taken through:

1. **Active research** — a simulated background research animation
2. **Seven probe sets** in strict foundation-hierarchy order: Strategy → Technology → Project → Finance (IRR last)
3. **Report generation** — a streaming animation of the four pathways being composed
4. **FEL-1 first-pass report** — PDRI score with plain-English thresholds, maturity-mismatch warning, AACE Class 5 deliverables panel (green/amber/red), Pluto-style CAPEX table with named comparables, L1 schedule with critical path, three consulting CTAs

The canonical demo case is **Phenol, 200–300 KTPA, Dahej** — every number traces back to Appendix C of the brief.

LLM generation is currently mocked from the canonical data file at `lib/data/phenol.ts`. To wire in real Claude API calls, replace the static `PHENOL_REPORT` reference in `app/project/[id]/probes/actions.ts` (`completeProbes` function) with an Anthropic SDK call that produces the same payload shape.

---

## Quick start — local dev (≈10 minutes)

### Prerequisites
- Node.js 18.18 or newer
- A free Clerk account → https://clerk.com
- A free Supabase project → https://supabase.com

### 1. Install dependencies

```bash
cd trustgrowth
npm install
```

### 2. Set up Clerk

1. Go to https://dashboard.clerk.com → create a new application
2. Name it whatever you like; enable **Email** as a sign-in option (you can disable social providers if you want a clean look)
3. Open **API Keys** in the left sidebar
4. Copy the **Publishable key** and **Secret key**

### 3. Set up Supabase

1. Go to https://supabase.com/dashboard → New project
2. Pick a name, region (closest to you), and a strong database password — save it
3. Wait ~2 minutes for the project to provision
4. Go to **Project Settings → Database**
5. Scroll to **Connection string** and pick the **URI** tab. You need two:
   - **Connection pooling** mode (port 6543) → use as `DATABASE_URL`
   - **Direct connection** (port 5432) → use as `DIRECT_URL`
6. Replace `[YOUR-PASSWORD]` in both strings with the password you set

### 4. Create your environment file

```bash
cp .env.example .env.local
```

Open `.env.local` and fill in the values you just collected:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...   # optional in local dev — see step 6
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding

DATABASE_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-region.pooler.supabase.com:5432/postgres"

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Push the database schema

```bash
npx prisma db push
```

This creates the User, Project, ProbeAnswer, Report, and Subscription tables in your Supabase Postgres. You can inspect them in Supabase Studio → Table Editor.

### 6. (Optional) Clerk webhook for production-grade user sync

In local dev, `lib/auth.ts` upserts users on every authed request, so this is **not required to run the prototype**. Skip to step 7 unless you want webhooks now.

To enable webhooks:
1. Install ngrok or use `vercel dev` / Cloudflare Tunnel to expose `localhost:3000`
2. In Clerk Dashboard → **Webhooks** → **Add Endpoint**
3. URL: `https://your-tunnel-url/api/webhooks/clerk`
4. Subscribe to: `user.created`, `user.updated`, `user.deleted`
5. Copy the **Signing secret** into `CLERK_WEBHOOK_SECRET` in `.env.local`

### 7. Run it

```bash
npm run dev
```

Open http://localhost:3000

### Try the full flow

1. Click **Start your assessment** on the landing page
2. Sign up with a **corporate email** — `gmail.com` etc. will be rejected
3. (Clerk will email a verification code; check your inbox)
4. Fill out onboarding — company name, job title, country
5. On the dashboard, click **Begin research** with the pre-filled phenol defaults
6. Watch the research animation, answer the 7 probes, watch report generation
7. Land on the FEL-1 report with full PDRI, AACE panel, CAPEX table, schedule chart

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create trustgrowth --private --source=. --push
# or push manually to a new GitHub repo
```

### 2. Import to Vercel

1. Go to https://vercel.com/new
2. Import the repo
3. Framework preset: **Next.js** (auto-detected)
4. Add all environment variables from your `.env.local` — Vercel has an "Import .env" button
5. Click **Deploy**

The build will fail the first time if you forgot any env vars — Vercel will tell you which.

### 3. Update Clerk for production

1. In Clerk Dashboard, switch to **Production** mode (or stay in dev — your call)
2. Add your Vercel domain to **Allowed origins** under Domains
3. Update the webhook URL if you set one up: `https://yourdomain.vercel.app/api/webhooks/clerk`

### 4. Update Supabase (optional)

For production load, increase the connection pool size in Supabase → Settings → Database → Connection pooling.

---

## Project structure

```
trustgrowth/
├── app/
│   ├── (root)
│   │   ├── page.tsx                          Landing page
│   │   ├── layout.tsx                        ClerkProvider, fonts, watermark
│   │   ├── globals.css                       Tailwind + theme + Clerk overrides
│   │   └── not-found.tsx                     Custom 404
│   ├── sign-in/[[...sign-in]]/page.tsx       Clerk sign-in (catch-all)
│   ├── sign-up/[[...sign-up]]/page.tsx       Clerk sign-up (catch-all)
│   ├── onboarding/
│   │   ├── page.tsx                          Capture company/title/country
│   │   ├── form.tsx                          Client form
│   │   └── actions.ts                        Server action → Clerk + Postgres
│   ├── dashboard/
│   │   ├── page.tsx                          Project list + new-project form
│   │   ├── new-project-form.tsx
│   │   └── actions.ts                        createProject, deleteProject
│   ├── project/[id]/
│   │   ├── probes/
│   │   │   ├── page.tsx                      Loads project + answers
│   │   │   ├── flow.tsx                      Research → probes → generating
│   │   │   └── actions.ts                    saveAnswer, completeProbes
│   │   └── report/page.tsx                   The FEL-1 first-pass report
│   └── api/webhooks/clerk/route.ts           Svix-verified user sync
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── typography.tsx                    Eyebrow, SectionHeader
│   ├── marketing/                            Landing page sections
│   ├── report/                               Pathway bar, CAPEX table, AACE, schedule
│   ├── app-shell.tsx                         Authed nav shell
│   ├── logo.tsx
│   └── watermark-banner.tsx
├── lib/
│   ├── auth.ts                               requireUser, getCurrentUser
│   ├── prisma.ts                             Prisma client singleton
│   ├── utils.ts                              cn() helper
│   └── data/phenol.ts                        Canonical Appendix C data
├── prisma/schema.prisma                      Full data model
├── middleware.ts                             Clerk route protection
├── tailwind.config.ts                        Design tokens
└── package.json
```

---

## Design system

**Aesthetic:** Editorial-engineering. Cormorant Garamond serif for headlines, Inter Tight sans for UI, JetBrains Mono for numbers. Warm off-white paper (`#f5f0e8`), deep ink (`#1a1612`), oxidized industrial orange accent (`#b8471f`). Subtle paper-grain overlay via SVG noise.

**Tokens** are in `tailwind.config.ts` — `ink`, `paper`, `accent`, and `signal.{green,amber,red}` color families.

**Components** are deliberately not shadcn-default — they're styled to feel like an industry publication, not a SaaS dashboard.

**Watermark** persists across every page via the footer banner (`components/watermark-banner.tsx`), implementing Section 19 of the brief.

---

## Key implementation notes

### Corporate email enforcement (defense in depth)

Three layers reject free email providers:

1. **`lib/data/phenol.ts`** exports `FREE_EMAIL_DOMAINS` and `isCorporateEmail()`
2. **`lib/auth.ts`** `getCurrentUser()` checks every authed request and redirects to `/sign-up?error=corporate-email-required` if a free domain slipped through
3. **`app/api/webhooks/clerk/route.ts`** skips DB upsert for free-domain users so they can't accumulate state

You can **also** enforce this in Clerk itself: Dashboard → Restrictions → Block list, paste the free-domain list there. Belt and suspenders.

### Foundation hierarchy enforcement

The 7 probe sets in `lib/data/phenol.ts` are ordered Strategy → Strategy → Technology → Project (capex) → Project (schedule) → Project (org) → Finance. The probe flow component (`app/project/[id]/probes/flow.tsx`) advances strictly in array order — there's no way to skip ahead. The sidebar shows pathway-level progress with the brief's exact "Probes follow the foundation order" copy.

### Free-tier gate

`app/dashboard/actions.ts → createProject` checks `prisma.project.count()` against `user.subscriptionStatus === "FREE"` and blocks a second project with a friendly message. The dashboard surface also conditionally renders either the new-project form or the subscribe gate based on `projectsRemaining`.

### Maturity mismatch detection

Currently hardcoded for the phenol case (`isPhenol` check in the report page). To make it dynamic, compute it in `completeProbes` based on actual probe answers — e.g. if user picked the "Cumene/Hock — proven but no licensor selected" option (probe 3 option B), that's the FEL-2 maturity gap.

### Real LLM integration

When you're ready to swap in Claude:

1. Add `@anthropic-ai/sdk` to dependencies
2. Add `ANTHROPIC_API_KEY` to env
3. Replace the static payload in `completeProbes` (`app/project/[id]/probes/actions.ts`) with an Anthropic call that takes the probe answers and produces a JSON object matching the `ReportPayload` type from `lib/data/phenol.ts`
4. Stream the generation to the client and remove the fake 9-step animation in `flow.tsx`

The data shape is already exactly what the LLM should be prompted to populate, so this is a single-function swap.

---

## Common issues

**`PrismaClientInitializationError: Can't reach database server`**
Your `DATABASE_URL` is wrong, or Supabase is paused (free tier pauses after 7 days idle). Wake it from the Supabase dashboard.

**Clerk redirects loop after sign-up**
Make sure `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/onboarding` is set. If it's `/dashboard`, the user lands there without a `companyName` and gets bounced.

**Tailwind classes not applying**
Stop the dev server, delete `.next/`, and `npm run dev` again. Tailwind's content scan sometimes misses files added during dev.

**`Module not found: Can't resolve '@/lib/...'`**
Path aliases require `tsconfig.json` and `next.config.js` both to be valid. They are by default in this repo — but if you copy files elsewhere, check the `paths` config.

**Webhook signature failures**
Make sure `CLERK_WEBHOOK_SECRET` matches the **signing secret** for the specific endpoint, not the API key.

---

## What's not implemented (Phase 2+)

These were intentionally scoped out per the original prototype brief:

- **Entry Score / Lead Heat computation** — the internal-only scoring for Harshit's dashboard
- **Internal admin dashboard** — Lead Heat leaderboard, user detail pages, calibration UI
- **Edit-behavior tracking** — detecting when users modify AI content
- **Return tracking** — session counts and intensity signals
- **Document upload + AACE panel updates from uploads** — the maturation flow
- **Payment integration** — Razorpay India + Stripe, GST invoicing
- **Real LLM generation** — see "Real LLM integration" above
- **Pre-call brief generator** — for the consulting funnels
- **Calendly handoffs** — the three consulting funnels currently link nowhere

The data model in `prisma/schema.prisma` already includes `Subscription`, but the billing flow is stubbed. The `Project.entryScore` field exists but is never written to.

---

## License

Confidential — TrustGrowth / Harshit Kapoor. Not for redistribution.

For questions: hk2223@cornell.edu
