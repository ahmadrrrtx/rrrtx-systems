# AGENTS.md — RRRTX Systems

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## What this repo is

RRRTX SYSTEMS company site (rrrtx-systems.com): Next.js App Router + TypeScript +
Tailwind, Turso (libSQL) via drizzle-orm for leads/agreements/posts/projects,
Playwright e2e + vitest guards. The editorial redesign lives on
`redesign/editorial` — never push to `main`; the owner approves each Vercel
preview before merge.

## Architecture rules (post-redesign, P6)

- **Typed copy is the source of truth.** Public copy lives in typed modules:
  `src/lib/{work,process-stages,faq-content,project-data,post-data,site-config,legal-content,location-data}.ts`
  and the page/component files under `src/app/{systems,pricing,about,…}`.
  Edit with a deploy — there is no CMS reader for public pages. `content_pages`
  rows are cleared by migration `drizzle/0004_redesign_content.sql` (owner-run on
  Turso); `LegalPage` falls back to the typed content when the DB has no row.
- **DB-backed surfaces:** leads (+ notes), audit/ROI submissions, posts,
  projects, users/sessions, client agreements (`/sign/:token`), chatbot
  settings keys (`chatbot_*`, `contact_email`). Everything else was dropped by
  `0004` — do not reintroduce tables for copy that belongs in code.
- **The IA is 16 URLs** (plan §b): `/`, `/systems`, `/work`, `/pricing`,
  `/insights`, `/about`, `/contact`, `/audit`, `/roi`, `/open-source`, legal
  pages, plus dashboard/sign-in. All 45 legacy URLs 301 via `redirects()` in
  `next.config.ts` — never recreate a retired route (`/services`, `/blog`,
  `/partners`, `/partner/*`, `/process`, `/faq`, `/stack`, `/resources`,
  `/locations`, `/search`, `/verify`).
- **Brand tokens are locked:** paper `#FAF9F7`, ink `#101210`, green `#0B7A55`,
  Hanken Grotesk + JetBrains Mono (self-hosted). No gradients, no glass
  (`backdrop-blur`), no stock imagery, no framer-motion/three (gsap + lenis
  only, guarded by `tests/home-motion-guard.test.ts`). The dark operator theme
  exists only inside `/dashboard` (+ `DashboardLayout`), excluded from
  `tests/brand-grep.test.ts`.
- **Copy is locked** (plan §e.2): never invent stats, prices, or claims.
  Restructure existing case text only. Canonical numbers: WhatsApp
  +92 313 778 1543, reply within 24 hours Mon–Sat, audit $250 credited,
  builds $2,500–$8,000, retainer $300+/mo.
- **Chatbot is kept** (owner decision): context comes from
  `/api/chatbot/data` (settings + posts + projects + pricing rows). It must not
  link to retired routes.
- **Proxy (`src/proxy.ts`)** guards only `/dashboard/*` (session) and
  `/sign/:token` (existence + private headers). Other legacy existence checks
  were removed with the routes they served.

## Commands

- `npm run check` — lint + typecheck + vitest + build (the phase gate).
- `npm run test` — vitest guards (brand-grep, pricing, work, p5, home-motion,
  security, seo, safe-next, agreement-docs, content-parsers, brand-assets).
- `npm run test:e2e` — Playwright (fresh `e2e.db`, no seed; redirects spec
  asserts the full 301 map).

## Migrations

SQL lives in `drizzle/`. `0004_redesign_content.sql` must be run manually on
Turso by the owner before the redesign ships to production (local/e2e DBs are
created from the updated `src/lib/schema.ts` and do not need it).
