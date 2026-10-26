# RRRTX Systems — Website Content Clarity & Conversion Proposal

> Status: implemented (see "Implementation record" at the end).
> Scope guardrail: this is a content-clarity upgrade of the existing website —
> NOT a redesign, NOT a rebrand. Brand, palette, typography, hero image,
> 3D particle scene, navigation structure, routes, and architecture are all
> preserved.

---

## 1. Executive summary — the biggest problems found

Audited against the live site (rrrtx-systems.com) and the repository
(`src/app/**`, `src/components/**`, `src/lib/service-data.ts`,
`src/lib/project-data.ts`, DB-driven settings). Five problems dominate:

1. **The hero doesn't say what RRRTX sells.** "We Build Systems That Attract
   Leads, Close Sales & Scale Your Business" is an outcome slogan; a
   non-technical visitor cannot tell in five seconds that RRRTX builds
   websites, ecommerce platforms, and AI automations.
2. **"We Build Systems. Not Websites."** is the default heading of the
   homepage people section and the About page H1 — it literally denies
   building websites, which contradicts the #1 service.
3. **The portfolio index claims "Not mockups or concepts"** while two of the
   four projects in the same grid are honestly labelled "Concept Demo" and
   "Public Demo & Blueprint" elsewhere. The grid contradicts its own cards.
4. **CTA wording conflicts with the destination.** Three different labels —
   "Book a Free Call" (navbar), "Get Your Free Strategy Call" (hero + closing
   CTA), "Book a Strategy Call" (pricing ×2, service pages, footer) — all
   route to the same contact form. "Call"/"Strategy Call" implies a booking
   calendar; the destination is an enquiry form that promises "a clear next
   step" by reply.
5. **Case-study metrics are labelled "Measured outcome"** even when they are
   build specifications (e.g. "56-item menu · 10 poster prints"), not measured
   results.

Secondary: the homepage runs 16 sections with the technical stack marquee and
AI-tool marquee placed above people/proof/pricing; the services index
sub-headline promises outcomes ("converts better, works faster, and scales
without breaking"); service pages repeat identical generic bottom sections.

What is already honest and was deliberately kept: project classifications
(Client / Concept Demo / Open Source) inside `project-data.ts`, the
"(brand-reported)" annotation on Janjua Sports' order figure, the audit page's
"this form requests a review; it does not trigger an automated crawl"
disclosure, the ROI calculator's "directional estimates, not guaranteed
outcomes" framing, the pricing page's honest FAQ, and the single live
testimonial (a real Make.com automation client).

## 2. Target customers and their buying concerns

- **SME owners / DTC brands (Pakistan-first, remote globally):** need an
  online store or business website that sells; fear template lock-in, plugin
  bills, and agencies that disappear. Concerns: cost, ownership, COD/WhatsApp
  buying behaviour, timelines.
- **Service businesses / B2B agencies drowning in manual ops:** need lead
  capture, routing, and follow-up automation. Concerns: reliability, what
  happens when an automation fails, who maintains it.
- **Owners with an existing underperforming site:** need improvement, not a
  pitch for a full rebuild. Concerns: losing what works, SEO rankings, cost
  control.

All three share one meta-concern: *will I understand what I'm buying and what
it costs?* That is what this upgrade answers.

## 3. Positioning statement

> **RRRTX Systems builds custom websites and ecommerce platforms, AI
> assistants, and automated workflows — engineered for businesses that want to
> sell more online and stop doing repetitive work by hand. You own everything
> that is built.**

## 4. Proposed homepage section order (implemented)

| # | Section | Change |
|---|---------|--------|
| 1 | Hero (image + particles preserved) | New headline/sub/CTAs + proof line |
| 2 | IntegrationNetwork | unchanged |
| 3 | ProblemSection ("Templates Aren't Systems.") | unchanged |
| 4 | ServicesGrid | new plain-English intro framing the three offer groups |
| 5 | FeaturedWork | **moved up** — proof before process |
| 6 | ProcessStrip | unchanged |
| 7 | PeopleSection | heading fixed to "…Not Just Websites." |
| 8 | TestimonialsSection | unchanged (single genuine testimonial) |
| 9 | PricingSection | heading + CTA de-"call"ed |
| 10 | ToolsCapsules (free resources) | unchanged |
| 11 | TechStack | **moved down** — technical detail after the sales journey |
| 12 | AIToolkit | **moved down** with TechStack |
| 13 | BlogTeaser | unchanged |
| 14 | HomeFAQSection | unchanged |
| 15 | CTASection | copy + CTA fixed |
| 16 | Footer | CTA label fixed |

No section was deleted. The journey is now: what we build → why templates
fail → the offers → proof → how it works → who we are → pricing → free tools →
(technical depth for those who want it) → FAQ → CTA.

## 5. Before → after copy (the important ones)

**Hero H1**
- Before: "We Build Systems That Attract Leads, Close Sales & Scale Your Business"
- After: **"Websites, Ecommerce & AI Automations Built Around Your Business"**

**Hero sub**
- Before: "Custom ecommerce websites and AI systems built to convert. We build
  premium sites from scratch with dashboards, automations, and AI tools that
  help your brand sell better, work faster, and scale globally."
- After: **"Custom websites and online stores, AI assistants, and workflow
  automations — for businesses that want to sell more online and stop doing
  repetitive work by hand. Founder-led engineering, full ownership, no
  templates."**

**Hero CTAs**
- Before: "Get Your Free Strategy Call" (→ contact form) / "View Our Work"
- After: **"Discuss Your Project"** (→ /contact, whose copy accurately
  describes the form) / **"Explore Our Work"** (→ /work)
- New proof line under CTAs: "Founder-led engineering · Remote delivery ·
  Clear project scope" (each element is factually supportable).

**Homepage people-section / About H1**
- Before: "We Build Systems. Not Websites."
- After: **"We Build Systems. Not Just Websites."** — keeps the brand voice,
  removes the self-contradiction.

**Portfolio index intro**
- Before: "Real projects. Real code. Real results. Not mockups or concepts —
  systems that are running in production right now."
- After: **"Client work, open-source systems, and clearly-labelled concept
  demos — every project is a real, working build with its evidence linked.
  The label on each card tells you exactly what it is."**

**Case-study metrics label**
- Before: "Measured outcome" (used for build specs)
- After: **"At a glance"** — neutral for both build highlights and
  brand-annotated figures; "Measured results" is reserved for genuinely
  measured metrics, of which there are none published yet.

**Closing CTA copy**
- Before: "No template hacks. No bolt-on AI gimmicks. Just clean engineering,
  custom architecture, and a system that converts visitors into revenue."
- After: "No template hacks. No bolt-on AI gimmicks. Just clean engineering
  and a system built around how your business actually sells."
  ("converts visitors into revenue" was an outcome promise.)

**Services index intro**
- Before: "Built for Revenue. Not Decoration. / Every service is built around
  one outcome: your system converts better, works faster, and scales without
  breaking."
- After: **"Custom Websites, Ecommerce & AI Automation. / Three ways we help:
  sell online with a custom website or store, automate repetitive work with
  AI and integrations, and improve the site you already have. Each engagement
  is scoped to your actual problem."**

## 6. Hero composition plan (image + particles preserved)

- `/assets/hero-holographic-hand.webp` stays, same container, same floating
  cards, same `object-contain` treatment; only the "autopilot" micro-copy on
  one floating card is softened ("Get qualified leads on autopilot" → "Leads
  captured and qualified automatically").
- `HeroSceneLoader` (three.js particle scene) is untouched — no changes to the
  scene, geometry, or loader. The existing top gradient scrim (which keeps
  particles from colliding with the navbar) and `z-[10]` content layering are
  preserved.
- The headline is 4 lines instead of 6, which shortens the text column and
  gives the image/particles more breathing room at every breakpoint; mobile
  composition is unchanged structurally (image already hidden below `md`).
- Verified after implementation at 390 / 768 / 1440 with screenshots.

## 7. Service hierarchy and navigation

Three customer-facing groups (already encoded as the `family` tags in
`ServicesGrid`: build / automate / grow / design):

1. **Websites & Ecommerce** — `ecommerce` (+ `graphic-design` supports it)
2. **AI & Automation** — `ai-automation`, `automation-workflow-engineering`, `chatbots`
3. **Improvement & Growth** — `rebuilds`, `seo`, `lead-generation`

No URLs change; navigation untouched; the groups are explained in the
ServicesGrid intro and the services index intro instead of restructured
routes (existing service URLs preserved per constraints).

## 8. Portfolio evidence approach

- Classifications stay as authored in `project-data.ts`: Janjua Sports
  (client project), Love Bites (Concept Demo), Gemma RSS agent (Open Source),
  Make.com agent (Public Demo & Blueprint).
- The "(brand-reported)" annotation on Janjua's 15K+ orders stays — brand's
  own figure, not claimed as RRRTX's result.
- Grid-level wording no longer contradicts the card-level labels.
- "At a glance" replaces "Measured outcome" as the metrics label until
  genuinely measured results exist.

## 9. Key changes by page family

| Family | Changes |
|---|---|
| Homepage | hero copy/CTAs + proof line; section reorder; 3-group framing; "Not Just Websites"; CTASection copy |
| Services (×8) | per-service plain-English descriptions in `service-data.ts`; closing CTA wording; cross-link card label |
| Services index | honest intro + three-groups framing |
| Work index + case studies | honest intro; "At a glance" label |
| Pricing | section heading/CTA wording only (tier data is DB-driven and already honest) |
| About | H1 fix; body unchanged |
| Contact | unchanged (already accurate) |
| Audit / ROI / FAQ / Blog / Legal / Locations | unchanged — already honest (verified this session) |
| Stack / Open-source / Partners | unchanged (intentionally technical audiences) |

## 10. Claims requiring owner verification

1. The single live testimonial ("Alex", Make.com form-leads automation) —
   confirm it is authorized and attributable; remove if not.
2. "15,000+ orders delivered" (Janjua Sports) — currently shown as
   brand-reported; keep the annotation.
3. Google review card (5.0 · 1 review) and Trustpilot CTA in the footer —
   verified earlier sessions; keep as-is.
4. Pricing tier ranges ($100–300 discovery / $500–10,000 build / retainer) —
   DB-owned; confirm they match current quotes.

## 11. SEO / accessibility / performance / regression safeguards

- No URL, canonical, sitemap, or structured-data changes; titles/metas only
  where copy changed (homepage title kept, service metas derive from
  descriptions).
- e2e suite asserts canonicals/og/h1 on public routes — must stay green.
- A11y: heading order unchanged (h1→h2→h3 preserved in all edits), CTA links
  keep accessible names, contrast untouched (existing classes).
- Performance: no new dependencies, no new images, no layout thrash — pure
  copy/DOM-order changes plus one added `<p>` in the hero.
- Full gates: lint, tsc, vitest, Playwright e2e, build, then browser checks
  at three widths plus CTA-destination checks.

## 12. Implementation record

Implemented in a single commit on top of `c7fb216`. Files changed:

- Homepage: `src/app/page.tsx` (section order + metadata), Hero.tsx,
  ServicesGrid.tsx, PeopleSection.tsx, AboutPreview.tsx, PricingSection.tsx,
  CTASection.tsx
- CTA consistency: Navbar.tsx, MobileNavigation.tsx, Footer.tsx,
  ChatbotWidget.tsx (default contact CTA label), dashboard settings defaults
- Services: `src/lib/service-data.ts` (6 of 8 descriptions — chatbots and
  graphic-design were already clear), services index intro, service template
  closing CTA
- Portfolio: work index intro, case-study metrics label ("At a glance")
- Other pages: about H1, pricing tier card CTAs, contact metadata title,
  locations CTA, search empty-state link, FAQ closing CTA, ROI page CTA copy
- Blog: `blog-seed.ts` future-proofed; live article CTAs live in the database
  and need the optional `BLOG_CTA_FIX.sql` (owner-run) to match.

Gates: lint ✓ tsc ✓ unit 48/48 ✓ e2e 36/36 ✓ build 99 pages ✓.
Browser verification: hero image present+visible, particle canvas live
(≥768px, pre-existing mobile perf optimization preserved), section order
confirmed (services → work → process → people → pricing → stack), mobile H1
and primary CTA above the fold at 390px, zero page errors.
