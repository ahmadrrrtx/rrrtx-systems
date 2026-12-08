# Visual redesign research — hero + assistant (P7)

**Date:** 2026-12-07 · **Status:** research → plan → build · **Scope:** homepage hero first, then page-by-page; replace the old chatbot launcher/panel with a theme-matched assistant.

All color decisions apply **within the locked brand tokens** (paper `#FAF9F7`, paper-2 `#F2F1ED`, ink `#101210`, ink-2 `#1B1E1B`, line `#2A2D2A`, green `#0B7A55`, green-soft `#E2F0EA`, green-dark `#34D399`; Hanken Grotesk + JetBrains Mono). No gradients, no glass, no stock photography — those remain hard rules.

---

## 1. Hero research (famous sites, what actually ships)

**Sources:** [regards.design — Hero Sections by the Numbers (276 award heroes)](https://regards.design/blog/hero-sections-by-the-numbers), [premastlab — 16 Awwwards first screens](https://premastlab.com/blog/25-inspiring-web-design-ideas-awwwards), [aidesigner.ai — hero anatomy + NN/g heuristics](https://aidesigner.ai/blog/hero-page-anatomy), [muffingroup — hero patterns](https://www.muffingroup.com/inspiration/website-design-ideas-hero-sections), [vivaldigroup](https://vivaldigroup.com) (already mined → PLAN §M1–M11).

**Data points that drive our decisions:**

| Finding | Source | So what for RRRTX |
|---|---|---|
| 12% light / 5% dark heroes; light-at-top is the dominant "good site" pattern | regards.design | Paper hero already correct — keep light |
| 35% of award heroes move (and they win awards *because* of the motion, not despite it) | regards.design | Line-mask reveal (M2) is the right motion — keep the contract |
| Oversized type in 38% of heroes (vs 20% below fold) | regards.design | Display type stays at the token max; the split gives type room |
| Visuals: photos 36% · product screens 28% · abstract graphics 9% · 3D 8% · illustration 5% | regards.design | **Abstract graphic is the research-aligned choice**: photos are banned by our brand rules; product screens = fake screenshots; 3D on the home path is forbidden by `home-motion-guard` and would blow the JS budget (already 214KB vs 170KB) |
| Split layout (text left / visual right) = the workhorse; one big thing per hero | muffingroup, regards.design | Two-column hero: type stack left, framed figure right |
| Clear value prop + one primary CTA + one secondary; CTA visible at 375px without scrolling | aidesigner.ai (NN/g) | Locked CTA pair unchanged; mobile stacks copy before figure |
| Trust/proof inside the hero beats below-the-fold logos | ConversionXL via aidesigner.ai | Proof strip stays inside the hero, verbatim |
| Examples: R/GA four-line capitals, Collins one line + awards row, Luma centered + posters, Actual Source full-bleed + one link | regards.design | We take Collins/RGA discipline (type-led) + Luma's single supporting graphic |

**Rejected for the hero:**
- **3D scene** — permitted by owner, but `tests/home-motion-guard.test.ts` forbids `three` on the home path, the JS budget is already over, LCP < 1s is a gate, and 3D is only 8% of award heroes. Image generation is the research-matched, budget-safe substitute.
- **Full-bleed photo** — stock photography is banned; owner-approved custom abstract art is used instead.
- **Centered poster hero** — our locked two-CTA + proof-strip stack reads better left-aligned (NN/g scannability).

## 2. Color-combination theory (applied inside locked tokens)

**Sources:** [kordu.tools — 60-30-10](https://kordu.tools/blog/website-color-scheme-combinations-60-30-10-rule), [levntools.com — 60-30-10](https://levntools.com/en/blog/60-30-10-rule-in-design-how-to-apply-it-to-your-website), [skyryedesign.com — color harmony](https://www.skyryedesign.com/post/how-to-choose-color-combinations-for-website-design), [uxpilot.ai — 2025 web color](https://uxpilot.ai/blog/web-color-trends-2025).

- **60-30-10:** paper dominates (~60%), ink carries type and dark bands (~30%), green is the single accent (~10%: kickers, CTAs, active states, the one green endpoint in the figure). Our token set already implements this — the redesign *increases green's precision*, never its area.
- **One dominant hue + tints for state:** green-soft `#E2F0EA` for subtle fills, green `#0B7A55` for actions, green-dark `#34D399` for accents on ink (contrast on ink ≈ 9:1 ✓).
- **Warm neutral + deep ink text = the 2025-26 editorial trend** (uxpilot) — our paper/ink pairing is already on-trend; no token changes.
- **WCAG:** green `#0B7A55` on paper passes AA at the mono-label sizes already used site-wide (axe has been green with the kicker since P1); every new string reuses `text-ink`, `text-ink-2`, `text-green`, or `text-paper` on `bg-ink` only.
- **≤7 hues, neutral buffer:** the assistant panel uses paper/paper-2/ink/line/green only — zero new colors ship.

## 3. Assistant (chatbot) UI research

**Sources:** [setproduct.com — AI chat interface design](https://setproduct.com/blog/ai-chat-interface-ui-design), [designpixil.com — chatbot UI patterns](https://designpixil.com/blog/ai-chatbot-interface-design), [tidio.com — chatbot UI](https://www.tidio.com/blog/chatbot-ui/), [Reddit r/userexperience — assistant widget UX](https://www.reddit.com/r/userexperience/comments/1k4vpyg/i_dont_like_chatbots_how_do_i_improve_the_ux_of_ai/).

**Patterns adopted:**
1. **Quiet scoped launcher with a text label** — beats a bare icon for assistants (setproduct). New launcher: ink pill, mono uppercase "Assistant", custom sparkle glyph, no `animate-ping` beacon.
2. **Panel 360-420px, 60-70vh desktop, near-full-width mobile** (tidio) — 400px / `min(560px, 100dvh - 11rem)`.
3. **Greeting = scope + limits + first move** (designpixil) — welcome copy states it answers *from this site's pages*, then asks what to know.
4. **Page-aware starter chips** (setproduct, Reddit thread) — chips change on `/pricing`, `/work`, `/systems`, `/contact`.
5. **Honest AI disclosure + human handoff** (designpixil, EU AI Act note) — header chip "AI", footer strip "answers from site content · no personal data", contact answer carries the locked "Reply within 24 hours, Mon–Sat." + WhatsApp handoff link.
6. **Sources as first-class UI** (setproduct) — every answer's CTA links to the actual site page it came from; answers are composed from the static typed payload (settings, systems, pricing, work catalog, posts).
7. **Focus management** (Reddit, WCAG 2.4.11) — Esc closes, focus returns to launcher, input focused on open, `role="dialog"` + `aria-live="polite"` message log.
8. **Own tokens, not vendor look** (setproduct) — panel is paper/ink/line with rounded-md (the brand radius), green focus ring; zero slate/blue-purple/cyan, zero gradients.

**Positioning:** WhatsApp float (locked, site-config, z-40, bottom-5 right-5) keeps the corner; the assistant launcher sits directly above it (`bottom-24`, z-50) so the two entry points never overlap.

## 4. Page queue (one by one, after hero + assistant)

1. **Hero (this pass)** → 2. home remaining sections → 3. `/systems` → 4. `/pricing` → 5. `/work` + cases → 6. `/insights` → 7. `/contact` + tools → 8. `/about` → 9. legal → 10. `/sign` + AgreementDocument (still carry legacy blue-purple — queued) → 11. dashboard (stays dark by design).

Each page passes the same gates: `npm run check`, Playwright + axe, preview → owner approval.

---

## 5. Hero v2 — owner feedback → agency theme → reference teardown → approach compare (2026-12-07)

**Owner verdict on v1:** the framed figure was rejected — *"you just placed an image behind hero section"* — and the new directive: **plan the agency theme, study the attached award-hero references carefully, compare approaches, and design the hero with 3D better than anyone.**

### 5.1 Agency theme (single source of truth for every page)

**"Editorial Engineering"** — a print studio that ships machines.
- **Canvas:** warm paper (#FAF9F7), ink typography (#101210), one green signal (#0B7A55) — 60/30/10.
- **Voice:** oversized Hanken display + JetBrains mono labels/rules; hairline dividers like print furniture.
- **Illustration language:** geometry as diagram — nodes, channels, primitives (circle/square/triangle), never photography.
- **Motion:** restrained and mechanical — line-mask reveals, slow drift, nothing bouncy.
- **Premium comes from material + lighting + composition, never from color noise** (no gradients, neon, glass, dark canvas — all locked out).

### 5.2 Reference teardown (owner's 8 award heroes)

Shared DNA across all eight: **(1)** one dominant visual owning ≥50% of the frame; **(2)** headline *integrated* with that visual — never a picture boxed beside text; **(3)** floating stat/badge chips; **(4)** studio-lit materials (chrome, ceramic, soft shadows); **(5)** exactly one accent hue; **(6)** generous negative space.

| Take | Reject (brand lock) |
|---|---|
| Full-bleed scene bleeding off the right edge | Framed/boxed imagery |
| Type on empty paper, scene owns the other half | Gradients, neon, glow |
| Floating primitives drifting into the type margin | Dark full-canvas heroes |
| One green accent inside the scene (the "live" signal) | Stock photography, glassmorphism |

### 5.3 Approach comparison

| Approach | Weight / risk | Verdict |
|---|---|---|
| **Live WebGL (three.js), procedural geometry, no model files** | lazy chunk only; poster-first; intent-gated boot keeps LCP on the headline; fully brand-exact materials | ✅ **chosen** — true 3D, interactive, unique, zero asset downloads |
| Pre-rendered turntable (video / image sequence) | 500 KB–3 MB, not interactive, LCP risk | ❌ heavy and static |
| AI-generated still + CSS parallax | LCP weight; owner already rejected the static-image hero; not real 3D | ❌ |
| CSS-only pseudo-3D transforms | cannot reach the reference bar | ❌ not actually 3D |

### 5.4 Chosen design — **"System Core"**

The locked headline *"Systems that answer, book, and sell."* becomes literal: three input primitives (sphere / box / tetra — the Fig. 01 glyphs) feed via thin ink tubes into a central ink-metal ring with a pulsing green heart, then branch to three output spheres (one green = the sold/booked/answered outcome). Composition: scene full-bleed right, type left on empty paper; two faint paper satellites drift behind the type margin.

**Engineering contract (research §3D best practices):**
1. **Poster first** — an inline SVG blueprint of the topology paints with the HTML (not an LCP candidate); canvas fades in over it.
2. **Intent-gated boot** — WebGL only mounts after first scroll/key/pointer/touch (all of which finalize LCP on the server-rendered headline). No interaction → headline stays LCP forever.
3. **Reduced motion** → single static frame immediately, no loop, no parallax.
4. **No WebGL / failure** → poster stays (designed state, not an error).
5. Pause off-screen (IntersectionObserver) + tab hidden; dispose everything on unmount; DPR ≤ 2 (1 on small); ACES tone mapping; one key + one fill + hemisphere + code-only RoomEnvironment (no HDR file).
6. Mobile (below `lg`) serves the clean text hero by design — decorative3D on a phone is a battery tax, per research.
7. `aria-hidden` canvas; locked copy, section order, motion guards, axe, LCP/CLS budgets all unchanged.

**Guards:** `three` may exist only via dynamic `import()` inside `src/components/home/system-scene.tsx`; `p7-visual-guard.test.ts` enforces this + the poster/intent/RM/pause/dispose contract.
