# RRRTX Systems — Complete Redesign Plan

> Historical plan: the owner later requested a carefully backed-up GitHub push and
> Vercel deployment. The production code backup is `backup/old-site-0dc4bbd`;
> database backup/migration and other release checks remain separate gates.

**Branch:** `redesign/editorial` · **Status:** P0–P6 done (P6 = `8fe2046`, pending owner: `0004` on Turso, Lighthouse, JS budget, desk525) · **P7 page-by-page visual redesign in progress** — hero v2 "System Core" live 3D (intent-gated three.js + blueprint poster) + assistant built, research in `docs/RESEARCH-visual-2026-12.md` — preview on `:3000`
**Repo:** github.com/ahmadrrrtx/rrrtx-systems · **Live:** rrrtx-systems.com
**Positioning (locked):** RRRTX Systems — an engineering studio. Systems that answer, book, and sell.
Two doors: **RRRTX Desk** (desk.rrrtx-systems.com) · **Custom Systems** (worldwide).

> Gate rule: nothing merges to `main` without owner approval of this plan + the Phase 1 logo assets.
> Every phase ends with `npm run check` ✓, Playwright+axe ✓, and a Vercel preview URL posted for the owner.

---

## 0) Phase 0 audit — verified facts (nothing assumed)

### 0.1 Stack (verified against package.json + config files)

| Claim | Verified |
|---|---|
| Next ^16.2 App Router (Turbopack) | ✓ `next ^16.2.12`, `src/app/*`, `src/proxy.ts` (Next 16 request proxy, not `middleware.ts`) |
| React 19.2 | ✓ `react 19.2.4` / `react-dom 19.2.4` |
| Tailwind v4 (PostCSS) | ✓ `tailwindcss ^4` + `@tailwindcss/postcss` in `postcss.config.mjs`; `tailwind.config.ts` is legacy/dead (no `@config` directive in globals) |
| TypeScript | ✓ `tsconfig.json`, `npm run typecheck` |
| Turso via @libsql/client + drizzle-orm | ✓ `src/lib/db.ts` (`file:local.db` fallback), `src/lib/schema.ts` (drizzle sqlite-core) |
| framer-motion 12 | ✓ `^12.40.0` — imported by **18 files** (public client pages + dashboard/partner pages) |
| three ^0.185 (node graph) | ✓ `^0.185.1` — only `src/components/HeroScene.tsx` (+ `HeroSceneLoader`, used by `Hero.tsx`) |
| bcryptjs / qrcode / pdf-lib | ✓ see §0.4 dependency-disposition table |
| vitest + Playwright + @axe-core/playwright | ✓ `vitest ^4`, `@playwright/test ^1.62`, `@axe-core/playwright ^4.12` |
| `npm run check` = lint+typecheck+test+build | ✓ `scripts.check` |
| Content partly DB-driven | ✓ `turso_setup.sql`, `drizzle/0000…0003`, `HERO_SETTINGS_FIX.sql`, `BLOG_CTA_FIX.sql`, `src/lib/{schema,queries,seed}.ts` |

**Baseline:** `npm run check` on unmodified `main` — lint ✓, typecheck ✓, vitest **48/48 ✓**, `next build` ✓ (run in P0; re-run required before every commit).

### 0.2 Route + API inventory (mapped before touching anything)

**Pages found:** 61 `page.tsx` files — 38 public/marketing, 20 dashboard (private, noindex), 18 partner (delete), plus `/sign/[token]` (agreement signing — **keep**, see §0.5).

**API routes found:** 51 `route.ts` files — grouped in §0.5.

**Public pages that read Turso today** (via `src/lib/queries.ts`, all wrapped in try/catch with static fallbacks):

| Page | Reads |
|---|---|
| `/` | `site_settings` (hero/problem/stats/tech/about keys), `services`, `projects`, `posts` |
| `/work`, `/work/[slug]` | `projects` (DB row wins over static catalog; draft ⇒ 404) |
| `/blog`, `/blog/[slug]` | `posts` (DB row wins; 4 rows live — see §2.3) |
| `/pricing` | `pricing_tiers` |
| `/services`, `/services/[slug]` | `services` |
| `/resources` | `resources` (+ `gated_leads` on download) |
| `/search` | `posts`, `projects`, `resources`, `services` |
| every page (navbar/footer) | `site_settings` via `getPublicChrome()` — **nav/footer/social links are DB-overridable today** |
| `/verify/[certificateId]` | `partner_documents` (partner — delete) |
| `/audit` → `api/audit` | `audit_submissions` (keep) |
| `/contact` → `api/leads` | `leads` + `lead_notes` (keep) |
| `/roi` → `api/calculator` | `calculator_submissions` (keep) |
| `/dashboard/*` | `users`, all content tables (CRUD) |
| chatbot widget → `api/chatbot/data` | `site_settings` (chatbot keys), services, pricing, projects, testimonials, team, posts + partner constants |

Static-only pages (no DB): `/about`, `/contact` (page shell), `/faq`, `/process`, `/stack`, `/locations*`, `/partners*`, `/open-source`, `/audit` (page shell), `/roi` (page shell), `/privacy|terms|cookies|refunds`.

**Proxy (`src/proxy.ts`)** performs pre-stream existence checks (soft-404 prevention) for `/services/*`, `/work/*`, `/blog/*`, `/locations/*`, `/sign/*`, `/verify/*` and enforces partner/admin sessions — must be slimmed when routes are deleted (§P6).

### 0.3 Design-system audit (what must die)

- `src/app/globals.css` = **1,315 lines** of the old **dark six-accent theme**: base `hsl(222 47% 3%)` / `#020617`, accents `--rrrtx-cyan #22d3ee`, `--rrrtx-blue #3b82f6`, `--rrrtx-violet #8b5cf6`, cyan/purple gradients (`text-gradient`, `glow-cyan`, `glow-purple`), glassmorphism (`glass`, `glass-card`), infinite marquees, network/node-graph styles (`net-*`, `pcircle`, `stack-face`).
- Old palette references leak into **94 files** (public pages, dashboard, partner, chatbot).
- Fonts today: **Google-hosted Inter** (`next/font/google` in `layout.tsx`) — violates the self-hosted requirement; `<html className="dark">`, `color-scheme: dark`, `theme-color #020617`.
- Cookie banner (`CookieConsent`, 223 lines + `lib/consent.ts`) gates **both** GA and Vercel Analytics.
- `three` hero scene, `framer-motion` everywhere, `HeroScene`/`IntegrationNetwork`/`NetworkInteractivity` node graph, `SmoothScrollProvider` (currently a no-op passthrough), `ScrollReveal` (CSS/IO-based, replaceable by GSAP reveals). *(The old three hero scene died in P6; P7 reintroduces a lean, intent-gated one — `components/home/system-scene.tsx`, research §5.)*
- Image inventory: `public/assets/` has gradient/holographic hero art, 6 location images, service webp set, partner hero, pricing-handshake, template/certificate art — most die with their pages (§P6).

### 0.4 Dependency disposition (verified usages)

| Dep | Used by (verified) | Decision |
|---|---|---|
| `three` | `HeroScene.tsx` only | **Remove** (node graph deleted) |
| `framer-motion` | 18 files: 9 public client pages, 5 partner pages, 4 dashboard pages | **Remove** — public pages rewritten in P2–P5; the 4 dashboard + login pages get a mechanical swap to CSS transitions in P6 |
| `qrcode` | `lib/partner-documents.ts`, `lib/partner-template-doc.ts` (+ `@types/qrcode`) | **Remove** with partner program |
| `pdf-lib` + `@pdf-lib/fontkit` | `lib/partner-template-doc.ts` **only** — **verified NOT used by `/audit`** (no pdf reference in `src/app/audit` or `api/audit`) | **Remove** with partner program |
| `bcryptjs` | ⚠️ `api/auth/login`, `api/auth/password` (**dashboard** auth + admin bootstrap), `lib/seed.ts`, **and** partner auth | ⚠️ **Flagged for owner:** the brief lists bcryptjs for removal, but dashboard login depends on it (users table + `ADMIN_PASSWORD` bootstrap). **Plan keeps `bcryptjs`** (≈10 KB, no user-facing cost). Alternative (optional, P6): migrate dashboard hashing to `node:crypto` scrypt and drop it. |
| `@vercel/analytics` | `VercelAnalytics` (cookieless) | **Keep** — loads unconditionally once banner is deleted |
| `lucide-react` (86 files), `react-markdown` + `remark-gfm` (insights), `sanitize-html` (legal pages), `clsx`/`tailwind-merge` | site-wide | **Keep** |
| `tailwindcss-animate` | only dead `tailwind.config.ts` | **Remove** with legacy config |

**New deps:** `gsap` (ScrollTrigger + SplitText), `lenis` (motion, lazy-loaded client-side). Dev: `@resvg/resvg-js` (logo/OG render tests).

### 0.5 API + feature disposition

- **Delete (partner program):** 19 `api/partner/*` routes, `/partners*`, `/partner/*` pages, `api/auth/*` partner paths… actually `api/auth/*` is dashboard — **keep**; `partner-session`, `partner-data`, `partner-logic`, `partner-documents`, `partner-agreement`, `partner-template-doc`, `partner-constants`, all `scripts/seed-partner*` + `render-partner-samples`, `tests/partner-*` + `tests/e2e/partner-*`, `dashboard/partners/*` pages, `verify*` pages/routes, `lib/route-existence.ts` partner checks.
- **Delete (resources/quizzes):** `/resources*` pages + `api/resources*`, `gated_leads` writers, `resources-seed*`, `prompt-bundles` public surface (dashboard tab + `api/prompt-bundles` — see §2.4).
- **Delete (locations):** `/locations*`, `lib/location-data.ts`, location assets, sitemap city entries.
- **Delete (stack / node graph):** `/stack`, `HeroScene*`, `IntegrationNetwork`, `NetworkInteractivity`, `AIToolkit`-adjacent graph styles in globals.
- **Delete (misc):** `/search`, `/faq`, `/process` pages (content folds into `/systems`), `CookieConsent` + banner wiring, old `api/chatbot/data` DB reader + `LazyChatbot` (chatbot **kept and redesigned** — owner decision, see flags; new widget is repo-owned in P2).
- **Keep:** `api/leads*` (contact), `api/audit`, `api/calculator`, `api/posts*` (insights), `api/auth*` (dashboard), `api/settings*` (until P6 settings trim), `api/agreements*` + `/sign/[token]` (**Agreement & Invoice Studio is not in the delete list** — it renders print-to-PDF via CSS, no pdf-lib), `api/health`, `api/github/assets` (open-source page imagery), robots/sitemap/indexnow.

### 0.6 Google site verification

`google6025cb1ef7f67e87.html` sits at **repo root**, not `public/` — **verified 404 on the live site** (fetch failed). P6: move to `public/` so it serves at `https://rrrtx-systems.com/google6025cb1ef7f67e87.html` (brief: "keep google verification file" — today it is broken; we make it work).

---

## (a) Motion inventory — Vivaldi Group patterns → RRRTX sections

Studied by full-page fetch of vivaldigroup.com (desktop DOM, 5 chunks) cross-checked against the brief's scroll study. **Interaction patterns and flow only** — no code, no Scto Grotesk A, no blue palette, no images copied. Linear/Stripe contribute restraint: spacing rhythm, typography discipline, near-zero chrome.

| # | Vivaldi pattern (observed on live site) | RRRTX section (§3 of brief) | Implementation |
|---|---|---|---|
| M1 | Smooth scroll across the whole page | Global | Lenis, `lerp ≈ 0.1`, **desktop only**, disabled under `prefers-reduced-motion` |
| M2 | Line-mask headline reveal on hero ("We partner with bold leaders…") | **1 · HERO** — "Systems that answer, book, and sell." | GSAP SplitText lines, `y:110%→0`, 0.7 s, 90 ms stagger, on load; kicker + sub + CTAs fade after |
| M3 | Staggered section reveals throughout | All sections | fade-up 16 px, 0.5 s ease-out, 60–80 ms stagger, trigger at 80 % viewport, play once |
| M4 | Pinned "We build **EXPONENTIAL** [rotating word]" (Companies/Brands/Platforms/…), "slide 1 to 3 of 5" counter + prev/next + linked capability list | **2 · ROTATING WORD** — "We build" + Storefronts / Websites / AI agents / Automations / Dashboards | Pin ≈ 2.5 viewport heights; word swaps on scroll progress (5 steps); counter `01 / 05` (`aria-live="polite"`); prev/next buttons, keyboard-operable. **Mobile: no pin** — auto-rotate every 2.5 s, pausable, counter retained |
| M5 | Full-bleed media band (showreel video + creative carousel) | **4 · SELECTED WORK** gallery (and case-study hero media) | Pinned horizontal gallery (below) |
| M6 | Animated stat counters ("25+ years", "1000+ brands") with underlined figures | **6 · STAT COUNTERS** — 15 000+ / 7 / 4 | Count-up on enter, JetBrains Mono, "(brand-reported)" caveat always visible, instant under reduced motion |
| M7 | Horizontal case-study carousel: outcome-titled cards ("…raised Awareness by 31%", "…Revenue to $600 Million"), tag pills, "slide 1 to 2 of 6" + prev/next, View case study | **4 · SELECTED WORK** — 4 cards: label kicker → outcome title → mono facts → image | Desktop: pinned H-scroll (vertical scroll drives `x`, progress bar, drag + arrow keys). Mobile: native `snap-x` carousel |
| M8 | Insights carousel "slide 1 to 2 of 4" + Read Article links | **8 · INSIGHTS** — 2–4 post cards | Desktop carousel arrows, staggered reveal, keyboard-operable |
| M9 | Accessible slide counters + prev/next everywhere | Rotating word, work, insights | Visible focus, `aria-live` counters, arrow-key support |
| M10 | Header behavior + dense grid sections (people, logo walls) | Header; **3 · TWO DOORS**, **5 · PRINCIPLES+PROCESS**, **7 · FOUNDER** | Sticky header: hides on scroll-down, reveals on scroll-up, solid paper + 1 px line after 40 px; staggered card reveals |
| M11 | Page-transition fades between navigations | Global | 200 ms fade/slide; all GSAP triggers killed on route change |

**Hard rules carried into every phase:** reduced-motion ⇒ Lenis off, pins off, parallax off, counters instant, reveals instant; content fully visible without JS; transform/opacity only (CLS < 0.05); no scroll-jacking beyond the two pinned sections; all carousels keyboard-operable with visible focus.

**Micro-interactions:** buttons `y:-2px` hover; links animated underline; case images parallax ≤ 20 px.

---

## (b) Route + redirect table — 45 URLs → 16

Source of truth: the **live sitemap** (fetched, 45 `<url>` entries) + extra public URLs found in code. Implementation: `redirects()` in `next.config.ts` (301s), run in the proxy *before* existence checks where needed.

### b.1 KEEP / REBUILD (16 destinations — brief §4)

| # | URL | Action |
|---|---|---|
| 1 | `/` | Rebuild (9-section homepage, §3 of brief) |
| 2 | `/work` | Rebuild (index of 4) |
| 3 | `/systems` | **NEW** — "Three systems. One standard." + process + FAQ + don't-do |
| 4 | `/pricing` | Rebuild (locked prices) |
| 5 | `/about` | Rebuild ("An engineering studio, not an agency." + dark engineering section) |
| 6 | `/insights` | **NEW** (blog index) — posts keep slugs at `/insights/<slug>` |
| 7 | `/audit` | Rebuild |
| 8 | `/roi` | Rebuild |
| 9 | `/open-source` | Rebuild (Gemma + XR, license badges; delete legal-memo paragraph) |
| 10 | `/contact` | Rebuild (WhatsApp primary, locked form) |
| 11–14 | `/privacy` `/terms` `/cookies` `/refunds` | Keep, reskin, reconcile `/cookies` text with banner removal |
| + | `/work/<4 case slugs>` | Rebuild at **same slugs** (restructured existing text, locked titles) |
| + | `/insights/<4 post slugs>` | Posts moved, **slugs kept** |
| + | custom 404 | New `not-found.tsx` in brand |

Count: 14 named destinations + case-study family + custom 404 = the brief's **16** (8 detail slugs preserved: 4 cases + 4 posts).

### b.2 REDIRECTS (301 — all 45 old URLs resolve)

| Old URL(s) (count) | → Target |
|---|---|
| `/services` (1) | `/systems` |
| `/services/ecommerce`, `/services/ai-automation`, `/services/automation-workflow-engineering`, `/services/lead-generation`, `/services/graphic-design`, `/services/rebuilds`, `/services/chatbots`, `/services/seo` (8) | `/systems` |
| `/blog` (1) | `/insights` |
| `/blog/website-development-cost-pakistan`, `/blog/operational-workflow-automation`, `/blog/custom-ecommerce-vs-templates`, `/blog/improve-website-conversion-rate` (4) | `/insights/<same-slug>` (pattern rule `/blog/:path*` → `/insights/:path*`) |
| `/stack` (1) | `/about#engineering` |
| `/process` (1) | `/systems#process` |
| `/faq` (1) | `/systems#faq` |
| `/resources` (1) | `/audit` |
| `/resources/automation-readiness-check` (1) | `/audit` |
| `/resources/ai-opportunity-mapper` (1) | `/audit` |
| `/locations` (1) | `/` |
| `/locations/sialkot`, `/locations/faisalabad`, `/locations/chiniot`, `/locations/sargodha`, `/locations/jhang`, `/locations/toba-tek-singh` (6) | `/` |
| `/partners` (1) | `/` |
| `/partners/apply` (1) | `/` |
| `/search` (1) | `/` |
| `/verify` (1) | `/` |
| `/verify/:certificateId` (wildcard) | `/` |
| `/partner/login`, `/partner/activate`, `/partner/agreement`, `/partner/:path*` (wildcards, belt-and-braces) | `/` |

Kept unchanged: `/work`, `/work/<4>`, `/pricing`, `/about`, `/open-source`, `/audit`, `/roi`, `/contact`, legal ×4, `/dashboard/*` (private), `/sign/<token>` (private), `/api/*` (trimmed set), `/robots.txt`, `/sitemap.xml`.

**Sitemap:** regenerated from only the new URLs (static list + 4 case slugs from the typed catalog + 4 insight slugs from `posts`), `force-dynamic` retained or switched to static — decided in P6. **E2E test:** every old URL in the table above asserts `301` + correct `Location` (runs against `next start` build).

---

## (c) DB content audit + migration decisions

### c.1 Table-by-table decisions (no tables dropped — brief hard rule)

| Table | Public use today | Decision |
|---|---|---|
| `leads`, `lead_notes` | contact form → dashboard | **KEEP** — code-owned form copy; `budget` free-text now receives the new options (Under $2.5k · $2.5–8k · $8k+ · Not sure). No schema change. |
| `audit_submissions` | `/audit` → `api/audit` | **KEEP** as-is |
| `calculator_submissions` | `/roi` → `api/calculator` | **KEEP** as-is |
| `posts` (4 rows live) | `/blog*` → `/insights*` | **KEEP, DB-owned.** Fix via migration `drizzle/0004_redesign_content.sql` (§c.2). Dashboard `posts` tab stays. |
| `site_settings` | hero, nav, footer, stats, chatbot… | **DELETE obsolete keys** via `0004` (§c.3) — new copy is typed in the repo so DB can never override it back to the old site. |
| `projects` (4 case rows likely seeded) | `/work*` | **Typed TS becomes authoritative** (`src/lib/project-data.ts` already holds the full text; P3 rewrites titles to the locked copy). Public pages stop reading the table ⇒ old titles can't leak. Rows stay (not dropped). |
| `services`, `pricing_tiers`, `testimonials`, `team_members` | `/services*`, `/pricing`, home | **Typed TS authoritative** — `/systems` + `/pricing` + home sections are code-owned with locked copy. Tables retained; dashboard tabs for them removed in P6 (they would silently write rows nothing reads). |
| `resources`, `gated_leads`, `prompt_bundles` | `/resources*` (deleted) | **Stop reading** (feature removed). Tables retained. Dashboard tabs + APIs removed in P6. |
| `content_pages` | dashboard CRUD only (no public reader found) | Stop reading; tab removed P6; table retained. |
| `users` | dashboard auth | **KEEP** (bcryptjs — see §0.4 flag) |
| `client_agreements` (+ related) | Agreement & Invoice Studio | **KEEP** (not in delete list; print-to-PDF needs no pdf-lib) |
| `partner_*` (7 tables incl. applications, documents, commissions…) | partner program (deleted) | **Code deleted; tables retained** (brief: do not drop). Certificate `/verify` dies with redirects. |

**Why typed TS for projects/services/pricing:** the brief requires locked copy and "no old palette/copy surviving anywhere, including DB-rendered content". Repo-owned content makes that structurally impossible to regress, and the merge model (DB row wins) is exactly how old titles would survive. Posts stay DB-owned because they are long-form, owner-edited through the dashboard, and the `/blog/* → /insights/*` pattern redirect handles the move without touching slugs.

### c.2 `drizzle/0004_redesign_content.sql` (new, idempotent, owner-runnable)

1. **Posts content fixes (DB-owned):**
   - Rewrite internal links: `/services/<slug>` → `/systems` (or the matching new section anchor), `/locations/<…>` → `/`, `/resources/<…>` → `/audit`, `/blog/<slug>` → `/insights/<slug>`, `/process` → `/systems#process`, `/stack` → `/about#engineering`, `/faq` → `/systems#faq`.
   - Fix price contradictions in `website-development-cost-pakistan`: old "Discovery & Strategy $100–$300 · builds $500–$10,000 · retainers $500/month" → **Discovery $250 (credited) · Custom builds $2,500–8,000 · Care & growth $300+/mo**.
   - **Remove the "Building a business in Punjab?" CTA** from any post content that carries it (the index-page copy of it lives in code at `src/app/blog/page.tsx:126` and dies with the page; the sweep covers DB content too).
   - Ensure the Pakistan-cost post carries the **`Pakistan`** tag (static catalog already does; verify the live row).
2. **`site_settings` key deletion** (§c.3).
3. Idempotent (`WHERE` guards / `ON CONFLICT`-safe), commented, committed under `drizzle/`.

### c.3 `site_settings` keys to DELETE (so typed defaults win)

`hero_title`, `hero_subtitle`, `hero_cta_text`, `hero_cta_link`, `problem_title`, `problem_desc`, `problem_bullets`, `trusted_integrations`, `homepage_stats`, `homepage_stats_verified`, `tech_stack`, `about_heading`, `about_description`, `navbar_links`, `footer_services_links`, `footer_company_links`, `footer_partner_links`, `social_profiles`, `contact_email`, `chatbot_enabled`, `chatbot_name`, `chatbot_welcome`, `chatbot_about`, `chatbot_contact_cta`.

> ⚠️ Until these rows are deleted, `getSettings()`/`getPublicChrome()` will keep overriding the new nav/hero with the old IA (`/services`, `/partners`, `/blog`…). Running `0004` is a **P6 launch blocker**, not optional.
> `HERO_SETTINGS_FIX.sql` and `BLOG_CTA_FIX.sql` become **harmful** (they re-pin old copy) → moved to `docs/legacy/` with a warning header in P6.

### c.4 Old six-accent theme in DB-rendered output

Post-`0004`, nothing DB-owned renders old IA/copy; everything that *does* render (insights posts) renders inside the new components/tokens in P5. Dashboard content tabs for dead tables are removed in P6, so no admin surface can reintroduce six-accent-era entries. Zero references requirement is asserted by a P6 grep test (see §e.3).

---

## (d) Component list

### P1 — layout primitives (brand layer)
`SiteHeader` (sticky hide/show + 40 px paper/line state) · `SiteFooter` (dark, big lockup, mono legal) · `Button` (primary / ghost / on-ink variants, `y:-2px` hover) · `Kicker` (mono 12 px uppercase +8 % green) · `SectionHeading` (h1 display / h2 clamp per tokens) · `Container` (1160 px / 24 px gutters) · `Card` (1 px `--line`, radius 8, hover border→ink) · `LinkUnderline` · `Reveal` (fade-up wrapper, GSAP-driven) · `SkipLink` · `Logo` / `Mark` (inline SVG components consuming `public/brand/*`) · `Meta` (per-page metadata helper on `createMetadata`).

### P2 — motion system + homepage
`LenisProvider` (desktop-only, reduced-motion guard) · `useMotionLifecycle` (init client-side, **kill all triggers on route change**) · `LineMaskHeadline` (SplitText) · `StatCounter` · `RotatingWordSection` (pin + counter + prev/next + aria-live; mobile auto-rotate) · `TwoDoors` · `SelectedWorkGallery` (pinned horizontal + progress bar + drag + arrow keys; mobile snap-x) · `PrinciplesProcess` · `FounderSection` · `InsightsTeaser` · `CTABand` (dark) · `ProofStrip` (mono hero proof line) · `PageTransition` (200 ms).

### P3 — work
`WorkIndex` · `CaseStudyPage` template (kicker label → locked outcome title → mono facts → body restructured from `project-data.ts`) · `CaseMedia` (screenshot / CSS mockup / generated abstract — priority order per brief §6) · per-case OG generator.

### P4 — systems / pricing / about
`SystemsPage` (3 system cards: Front Desk → desk subdomain, Commerce & Web Systems, AI Agents & Automation; each: includes / proof link / starting price / CTA) · `ProcessStrip` (Audit→Build→Ship→Tune, folds `/process`) · `FaqList` (folds `/faq`) · `DontDoList` · `PricingPage` (Discovery $250 credited · builds $2,500–8,000 · care $300+/mo · Desk on subdomain; no $500–10,000, no $50k+ dropdown) · `AboutPage` + dark `EngineeringSection` (only the ~12 tools actually used) · `NotFound` (custom 404).

### P5 — insights / contact / tools / legal
`InsightsIndex` + `PostPage` (react-markdown + gfm, mono dates, `Pakistan` tag styling) · `ContactPage` (WhatsApp primary +92 313 778 1543, email ghost, locked form fields, "Reply within 24 hours, Mon–Sat.") · `AuditPage` · `RoiPage` · `OpenSourcePage` (Gemma + XR, repo links, license badges) · `LegalPage` reskin (privacy/terms/cookies/refunds) · `WhatsappButton` (site-wide number source: `site-config` display flipped to `+92 313 778 1543`).

### P6 — infra/tests/cleanup
`redirects()` map · sitemap regen · `tests/e2e/redirects.spec.ts` (every old URL → mapped target) · axe coverage for every new page + reduced-motion mode · brand grep guards (no `#22d3ee`/`text-gradient`/`glass`/`framer-motion`/`three`/`0313 ` etc.) · dashboard trim (remove dead content tabs) · `docs/legacy/` moves · `AGENTS.md` rewrite.

**Homepage section order (locked, §3 of brief):** Hero → Rotating word → Two doors → Selected work → Principles+Process → Stats → Founder → Insights → CTA band (footer dark).

---

## (e) Phase plan + gates

| Phase | Scope | Exit criteria (all required) |
|---|---|---|
| **P0** Audit + study | This document | ✅ Stack verified, routes/DB mapped, Vivaldi inventory done — **STOP for owner review with logo assets** |
| **P1** Brand foundation | Logo assets = **owner-provided SVGs** (`docs/brand-src/owner-svg/`, source of truth): verbatim mark/favicon + 260×64 horizontal lockups with Hanken Grotesk 800/500 outlined to paths (outline IoU 0.998/0.955 vs source render; mark lineage IoU 0.945 vs approved raster) + tokens (`@theme` in globals: paper/paper-2/ink/ink-2/line/green/green-soft/green-dark), Hanken Grotesk 400/500/700/800 + JetBrains Mono 400/500 self-hosted subsetted woff2 via `next/font/local` (no Google Fonts), layout primitives (header/footer/buttons/cards/container), light base + dark ink sections | ✅ Built: subsetted woff2 (Hanken 36KB + JetBrains Mono 40KB, `next/font/local`), `@theme` tokens, `src/components/site/*` primitives (header/footer/button/kicker/heading/card/link/reveal/logo), light base + on-ink sections, `/preview` kitchen-sink (noindex), GA + cookie banner unmounted (resolved flags), old six-accent globals replaced · `npm run check` ✓ · axe 6/6 ✓ (mobile+desktop, reduced-motion) · preview → owner |
| **P2** Motion + homepage | Install gsap+lenis; remove three/framer-motion usages from home path; code-split motion, client init, trigger kill on route change; 9 homepage sections per brief §3; reduced-motion mode | ✅ Built: `gsap ^3.15.1` (ScrollTrigger+SplitText) + `lenis ^1.3.30` — **lazy-loaded** via `motion/gsap-loader.ts` (kernel never in initial script tags); `LenisProvider` (lerp 0.1, desktop-only, RM-off, route-change `ScrollTrigger.refresh`); `useGsapEffect` (gsap.context revert = kill-all-on-unmount); `LineMaskHeadline` (SplitText mask, 0.7 s/90 ms, fonts.ready-gated, `motion-ready` head pre-hide + 3 s `motion-fallback`); `StatCounter`; header M10 hide/show + RM guard; reveal 0.5 s; 9 sections in locked order (Hero+ProofStrip → Rotating word pin 2.5vh/`01/05` aria-live/mobile 2.5 s auto → Two doors → Selected work pinned H-gallery + drag + arrow keys + ≤20 px parallax / mobile snap-x → Principles+Process → Stats 15000+·$7/mo·4 (brand-reported) → Founder → Insights → CTA band) · `src/app/page.tsx` rewritten (typed work from `project-data`, posts via `getPublicPosts` static supplement; no DB dependency for structure) · three/framer absent from home path (guarded) · `tests/home-motion-guard.test.ts` + `tests/e2e/home-motion.spec.ts` (sections, axe, pin/split, RM, **LCP<1s/CLS<0.05 e2e**) · check ✓ · preview → owner |
| **P3** Work + 4 case studies | `/work` index + pinned gallery + 4 case pages at same slugs, locked titles, images per §6 priority (Playwright screenshots of `janjua-sports.vercel.app`, `lovebites-nine.vercel.app`, GitHub/LinkedIn demos → CSS mockups → generated abstracts) | ✅ Built: typed authority `src/lib/work.ts` (locked labels Client work×2/Concept demo/Open source — owner corrected make-automation to Client work + client-Instagram evidence; titles+body from `project-data` only) · `/work` = header → reused pinned gallery (arrow-key carousel test ✓) → `WorkIndexList` index · 4 case pages SSG (`generateStaticParams` + `dynamicParams=false`, zero DB reads, legacy `work-client.tsx` deleted) with kicker→title→mono facts→challenge/system/result→tags→CTA→prev/next · §6 evidence: Playwright captures 1672×941 of janjua/lovebites/gemma (LinkedIn logged-out serves an auth wall ⇒ Make.com case shipped as CSS mockup of the scenario), webp41–84KB replacing `work-*.webp` · per-case OG generator `work/[slug]/opengraph-image/route.tsx` (node runtime, brand tokens + owner mark; satori rejects woff2 ⇒ pinned static TTFs in `src/fonts/og/`) · tests: `work-guard.test.ts` (4: labels/slugs/no-DB/static-params) + `e2e/work.spec.ts` (index, keyboard carousel, axe, 4 cases, OG png, 404) · check ✓ (vitest **83/83**, build 105/105) · e2e **73P/6F** — 6F = documented legacy set · preview → owner |
| **P4** Systems + pricing + about | `/systems` (incl. process + FAQ + don't-do), `/pricing` locked, `/about` + dark engineering section | ✅ Built: `/systems` = locked h1 “Three systems. One standard.” + 3 system cards (Front Desk → desk subdomain — no invented includes, repo has no Desk copy · Commerce & Web Systems + AI Agents & Automation with includes/proof-to-cases/from-$2,500/CTA) · `ProcessStrip` #process folds `/process` (shared `src/lib/process-stages.ts`, same 4 stages as home rail) · `FaqList` #faq = 7 verbatim `faq-content` entries + JSON-LD + existing CTA copy · `DontDoList` locked line · `/pricing` rewritten typed/static (no DB): Discovery **$250** credited · Custom Builds **$2,500–8,000** · Care & Growth **$300+/mo** · Desk strip → subdomain · legacy FAQ JSON-LD kept; `pricing-client` (framer + `$500–$10,000`) deleted · `/about` rewritten (existing intro/values/risk copy) + dark `#engineering` section with exactly the 12 real tools (long-tail stack cut) · custom `not-found.tsx` (brand tokens, links → `/` + `/systems`) · tests: `pricing-guard.test.ts` (6: locked ranges present, legacy ranges/50k/legacy theme absent, structure, about-12, 404) + `e2e/systems-pricing-about.spec.ts` (content, locked-price text, axe on all four,404) + `/systems` added to public-site routes · check ✓ (vitest **89/89**, build 107/107) · e2e **89P/6F** = documented legacy set · ⚠️ `desk.rrrtx-systems.com` serves **525 SSL handshake failed** — owner: fix DNS/cert (Desk CTAs link there) · preview → owner |
| **P5** Insights + contact + tools + legal + 404 | `/insights` + 4 posts moved, `/contact`, `/audit`, `/roi`, `/open-source`, legal reskins, custom 404, WhatsApp `+92` fix site-wide, delete cookie banner (keep `/cookies`) | ✅ Built: `/insights` index (DB-owned posts, category filter, mono dates, **Pakistan tag** = green pill, locked h1 “Systems & Insights.”) + `/insights/[slug]` (react-markdown+gfm with brand component map incl. tables, TOC, related, BlogPosting JSON-LD, unchanged slugs) · `/contact` WhatsApp primary (wa.me + display +92 313 778 1543) + email ghost + locked fields → `/api/leads` (dashboard capture kept) + “Reply within 24 hours, Mon–Sat.” · `/audit` + `/roi` reskinned, APIs unchanged (`/api/audit`, `/api/calculator` — e2e runs a live calculation) · `/open-source` Gemma (Apache-2.0) + **XR** (MIT, github.com/ahmadrrrtx/xr) with license badges; website-repo legal memo deleted · `LegalPage` reskinned (sanitize + CMS/fallback model unchanged; `.legal-content` typography added to globals) covering privacy/terms/cookies/refunds · `WhatsappButton` floating landmark mounted site-wide from `site-config` (display flipped `0313…` → **+92 313 778 1543**, `CONTACT_EMAIL` added, footer derives from config) · static post copy price-locked ($100–$300/$500–$10,000/$500-month → $250/$2,500–8,000/$300-month; DB row still fixed by 0004 in P6) · cookie banner already unmounted (P1) · tests: `p5-guard.test.ts` (12) + `e2e/insights-contact-tools.spec.ts` (14 incl. axe on every new page) + public-site routes extended · check ✓ (vitest **13 files**, build 107/107) · e2e **115P/6F** = documented legacy set · preview → owner |
| **P6** Redirects + DB fixes + SEO + cleanup | `0004` (rows only — posts link/price fixes, §c.3 site_settings keys, content_pages rows; **no drops**) run against Turso, `redirects()` + e2e 301 suite, sitemap regen (14 destinations + typed slugs), google verification → `public/`, partner/locations/stack/services/blog code + dep removal (`framer-motion`, `three`, `@types/three`), proxy trim (dashboard + sign only), dashboard content-tab trim + settings→security, chatbot data route repo-owned (static typed payload), VercelAnalytics unconditional, `docs/legacy/` moves, `AGENTS.md` rewrite, `tests/brand-grep.test.ts`, public-site routes→16 | check ✓ · Playwright+axe ✓ · all 45 old URLs 301 ✓ · budgets met ✓ · **owner approves preview → merge `main` → production** |
| **P7** Page-by-page visual redesign (research → hero → assistant → per page) | Deep research first (`docs/RESEARCH-visual-2026-12.md`: regards.design hero data, 60-30-10 color theory within locked tokens, assistant UI patterns) → hero v2 **"System Core" live 3D** (owner rejected the framed webp figure: locked type stack left + full-bleed scene right in `system-scene.tsx` — dynamic-only `three`, inline-SVG blueprint poster first, intent-gated boot + 1.2 s fallback, RM static frame, IO/tab pause, full dispose, mobile <lg clean type hero, research §5) → old chatbot launcher/panel deleted (blue-purple/cyan/slate/MessageSquare/animate-ping all gone) → new theme-matched assistant (ink pill launcher above WhatsApp, paper panel, ink header + AI chip, page-aware starters, typing indicator, Esc/focus return, aria-live, honest AI disclosure, static typed payload only) → `tests/p7-visual-guard.test.ts` (20: assistant + hero + scene contract) | check ✓ (lint/tsc/vitest **106/106**) · build ✓ 38p · e2e ✓ (P7a full run: transient `page.goto` stalls → `--last-failed` **39P/2F**, 2F = documented dashboard `color-contrast`; hero v2 `home-motion` **9P** incl. LCP/CLS budget ✓) · preview ✓ · **owner approves each page before the next** |

**Per-phase mechanics:** one commit per phase on `redesign/editorial`, `npm run check` must pass before the commit, Vercel preview posted, owner approval before the next phase gate (P0 gate = this plan + logo assets). Never push to `main`.

### e.1 Performance / a11y / SEO budgets (enforced every phase)

LCP < 1 s on 4 G · CLS < 0.05 · initial JS ≤ 170 KB gz (motion lazy) · HTML < 100 KB · Lighthouse mobile ≥ 95 ×4 · axe 0 serious/critical on every page incl. reduced-motion · semantic landmarks + skip link + visible focus + AA contrast · per-page metadata + OG (default `og-default.png`) · sitemap only new URLs · `@vercel/analytics` kept (cookieless, unconditional), cookie banner deleted.

**P2 measurements (home route, `next start`, gzip):** HTML **15.1 KB** ✓ · initial JS **214.5 KB gz** (13 chunks) ✗ vs 170 KB — breakdown: React+Next runtime floor ≈ 180 KB gz (react-dom 71 + webpack/turbopack/next runtimes ~110), app-authored initial ≈ 29 KB gz (home components 12 + LenisProvider/hooks 5.7 + tw-merge 10.8). Motion kernel is fully lazy (`gsap+ScrollTrigger+SplitText` 47.1 KB gz + `lenis` 6.3 KB gz load post-hydration, not in script tags). LCP/CLS asserted in `tests/e2e/home-motion.spec.ts` (both viewports, **passing**). ⚠️ **Flagged for owner:** the 170 KB initial-JS figure is below the Next 16 + React 19 eager floor — either accept the framework floor, or re-scope the budget to app-authored JS (currently ≈29 KB initial / ≈82 KB incl. lazy motion). Lighthouse mobile ≥95 not runnable in this sandbox — measure on the Vercel preview (P6 gate).

**Known red e2e (pre-existing legacy, not P2):** `partner-apply`/`partner-network` a11y and the authenticated `dashboard` a11y assertions fail on `color-contrast` — slate-500 `#62748e` on slate-950 `#020617` (4.23:1) inside untouched legacy components (`src/app/partners/apply/apply-client.tsx`, dashboard chrome). Partners are deleted in P6; dashboard contrast goes with the P6 dashboard trim — until then those 6 e2e cases stay red by scope, everything else in `tests/e2e` is green. (Specs also swapped `waitUntil:"networkidle"` → `"load"` + 800 ms settle — networkidle never settles with the chatbot/analytics keepalives.)

### e.2 Content locks applied everywhere (no contradictions)

- Hero: "Systems that answer, book, and sell." + proof strip `15K+ orders (brand-reported) · $7/mo agent in production · 4 shipped systems`.
- Don't-do line: "template resells · logo-only projects · ad-spend management · crypto builds."
- Work titles (locked, labels: Client work / Concept demo / Open source — **owner correction 2026-12-06:** `make-automation-agent` was built for a client ⇒ label **Client work** (was Public demo), evidence link = client Instagram `instagram.com/out_of_mind_323/`) — restructured from existing `project-data.ts` text only.
- Pricing: Discovery **$250** fixed (credited toward build) · Custom builds **$2,500–8,000** · Care & growth **$300+/mo** · Desk pricing on subdomain.
- Contact: WhatsApp `https://wa.me/923137781543` displayed as **+92 313 778 1543** (every `0313` occurrence — currently 7 files, incl. `site-config.WHATSAPP_DISPLAY` — fixed); email `hello@rrrtx-systems.com`; "Reply within 24 hours, Mon–Sat."
- Founder: Muhammad Ahmad, 18, Punjab PK → XR (github.com/ahmadrrrtx/xr); "Based in Punjab, serving worldwide."
- Footer line: "We engineer with AI tools. Humans own the architecture, the review, and the outcome."
- Stats: 15000+ · 7 · 4 with "(brand-reported)" caveat — **never invent stats**.

### e.3 Automated guards added across phases

- `tests/brand-assets.test.ts` — 25 tests: logo deliverables (files exist, no raster/watermark, `currentColor` mark, renders at 16 px, one-color black, reverse on ink, OG 1200×630 + palette, apple-touch 180 opaque) **+ owner-source guards** (mark paths byte-identical to `docs/brand-src/owner-svg/`; lockups 260×64 with wordmark boxes at the owner's measured positions ±1.5 px; mark lineage IoU ≥ 0.93 vs `tests/fixtures/mark-reference-mask.png`).
- `tests/e2e/brand-primitives.spec.ts` — axe (WCAG 2.1 AA) on `/preview`, both viewports, + reduced-motion pass (reveal never hides content) + noindex guard. Lands with the P1 foundation.
- `tests/e2e/redirects.spec.ts` — all 45 old URLs → mapped targets.
- `tests/e2e/a11y.spec.ts` — axe on every new route + reduced-motion pass.
- `tests/seo.test.ts` extended — canonicals/OG per new page; sitemap contains only new URLs.
- Brand grep guard (vitest) — repo must not contain `#22d3ee`, `text-gradient`, `glass-card`, `glow-cyan`, `framer-motion`, `from "three"`, `0313 778`, `Building a business in Punjab`, `$500–$10,000`, `$50k` dropdown value, `Scto Grotesk`.
- `tests/home-motion-guard.test.ts` (lands with P2) — home path (page + `components/home` + `components/motion` + layout) must not import `three`/`framer-motion`/`HeroScene`, must keep gsap+lenis behind `gsap-loader` (no eager kernel imports), must keep the locked §3 section order, hero/proof/stats/capability copy anchors.

---

## Flagged for owner at this gate — RESOLVED (owner decisions 2026-12-06)

1. **`bcryptjs`** — ✅ **KEEP** (owner: "maybe keep it"). `/dashboard` login + admin seeding stay on bcryptjs; the optional scrypt swap in P6 is dropped.
2. **Chatbot widget** — ✅ **KEEP + redesign** (owner reversed the delete recommendation). New chatbot is repo-owned: typed copy, new tokens, no partner-table feeds; old `api/chatbot/data` + `site_settings` chatbot keys still die in `0004` (they would render old copy otherwise).
3. **Google Analytics (GTM)** — plan stands: remove the GA loader (no cookie banner = consent never given), keep cookieless Vercel Analytics unconditional. Not explicitly addressed by owner; flag stays visible for preview review.
4. **Dashboard** — ✅ **KEEP** (owner still needs it for capturing leads). Leads / Posts / Agreements / auth unchanged; content tabs for tables that no longer feed the public site (`services`, `testimonials`, `team`, `pricing`, `prompt-bundles`, `resources`, `partners`×5, gated-downloads sub-tab) are removed per §c.1 so the admin surface cannot reintroduce old copy — their APIs go with them. **Tables are never dropped** (§c.1 brief hard rule); `0004` only deletes/updates rows. Settings page keeps Password & Security only (site_settings keys die in §c.3).

*Generated in P0 by the redesign agent — 2026-12-06; flags resolved + logo redone 1:1 same day. Next up (after approval): P1 tokens/fonts/layout with these logo assets wired into the app.*
