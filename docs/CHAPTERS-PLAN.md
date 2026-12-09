# HERO v2 + CAPABILITIES STAGE + TWO DOORS + SCROLL SYSTEM — build plan

**Status:** P1, P2 and the scoped P3 motion refinement were approved locally. The
owner later requested a carefully backed-up GitHub push and Vercel deployment;
production database backup/migration, LCP and deployed Lighthouse remain open.
**Branch:** `feat/home-chapters` (from `12e7194` = hero P1 on `feat/hero-live-system`)
**Gate every commit:** `npm run check` (lint && tsc && vitest && build)
**Preview:** local Arena preview per phase. The previous production code is
preserved on GitHub as `backup/old-site-0dc4bbd`. P3 verification is recorded in
`P3-DOORS-REVIEW.md` and `P3-MOTION-REFINEMENT-REVIEW.md`.
**Deps:** task says "three, @react-three/fiber, gsap+ScrollTrigger, lenis already installed;
add NO new dependencies" — audit result in §B. **Q1 RESOLVED:** scene = raw three.js
(owner: "choose best according to task" — the add-none rule wins; previously approved
scene at `72ff67f` was raw three as well). **Q2 RESOLVED:** preview per phase = local
`:3000`; the owner later requested a carefully backed-up release.

---

## A. Study takeaways (task §0 sources → enforceable rules)

### A1. gsap.com/resources/st-mistakes
1. **Never nest ScrollTriggers inside timeline tweens.** Child tweens of a timeline are
   controlled by the parent playhead — a child `scrollTrigger` fights it (cached start
   values, forward/backward conflicts). Rule for this build: **one ScrollTrigger per
   chapter** — either a timeline-level `scrollTrigger` (whole timeline scrubbed) or
   standalone `ScrollTrigger.create()` with `onUpdate` stepping discrete states.
   Inner animations = independent tweens/`gsap.to` without `scrollTrigger`.
2. **Two `to()`s on the same property with different STs** jump backwards (start values
   cached at creation). Rule: a property is animated by exactly one owner per element.
   Owner P2 review superseded the former hero y/opacity exit; its content stays opaque.
3. Debug discipline: get it working without ScrollTrigger first, then hook it up.

### A2. gsap.com/docs/v3/Plugins/ScrollTrigger
- Pin: `pin: true` + `end: "+=Npx"`; **`pinSpacing` default true** pushes siblings down
  (capabilities stage uses default true — chapter height = pin distance + section height).
- `scrub: 1` softens catch-up; capability card positions track scroll directly.
- `anticipatePin: 1` to kill the unpinned flash on fast scroll (rotator precedent).
- `invalidateOnRefresh: true` + `ScrollTrigger.refresh()` on font load/resize (rotator
  precedent already uses invalidateOnRefresh).
- `matchMedia()` / our `use-media` hooks for breakpoint-scoped setups; ST auto-recalcs
  on resize.
- Snap optional — capabilities uses **scroll-driven steps, no snap** (task: "Scroll
  drives steps"); programmatic jumps via `scrollToY()` (lenis-registry, already exists).

### A3. r3f.docs.pmnd.rs/advanced/pitfalls (applies to our three.js loop, fiber or not)
- **Never setState per frame / in fast events** — mutate refs inside the render loop.
- Use **frame deltas** (`position.x += delta`), not fixed increments → refresh-rate
  independent (pulse timing, particle drift).
- **Share geometries/materials** (module scope / `useMemo`-equivalents) — every material
  compiles; avoid re-creating objects in loops (pre-allocate pulse/particle vectors).
- Prefer **visibility toggles over mount/unmount** (buffers recompile).
- Lerp/damp in the loop for parallax; dispose on unmount.
- No `new THREE.Vector3()` per frame — scratch vectors at module scope.

---

## B. Audit vs task premises (facts on `12e7194`)

| Task says | Reality | Resolution |
|---|---|---|
| `three` installed | ✓ `^0.187.0` (+ `@types/three`) | — |
| `gsap` + ScrollTrigger installed | ✓ `gsap ^3.15.1` (ScrollTrigger + SplitText ship in-package, free since 3.13) | — |
| `lenis` installed | ✓ `^1.3.30` | — |
| `@react-three/fiber` installed | ✗ **NOT in package.json** | **Q1 — owner decision** |
| "existing R3F scene", "pulse + verb-sync as shipped" | Scene **not on this branch** (P1 hero-live rebuilt poster-only; old `system-scene.tsx` had pulse but **no verb-sync** — grep `hero:verb` at `72ff67f` = empty) | Scene is **built inside this task's P1** (hero v2 §1 includes particles "inside the scene" + legibility fixes); choreography per §E below = the spec'd pulse+verb-sync, implemented here for the first time, then frozen |
| Lenis + ScrollTrigger synced, ticker, lagSmoothing(0) | **Already shipped**: `motion/lenis-provider.tsx` mounted in `layout.tsx` (dynamic `import("lenis")` + `loadMotion()`, `lenis.on("scroll", ScrollTrigger.update)`, `gsap.ticker.add(raf)`, `lagSmoothing(0)`, media-flip re-attach, route-change `ScrollTrigger.refresh()` = kill-all contract via `gsap.context`) | §4 remaining = progress bar + numbered kickers + 120px rhythm only |
| Lazy motion kernel | ✓ `use-gsap-effect.ts` = `loadMotion()` + `gsap.context` cleanup (M11) | new chapters reuse `useGsapEffect` |
| "Two doors" section exists | ✓ `components/home/two-doors.tsx` (bare: name/fact/cta only, heading "RRRTX Systems — an engineering studio.") | §I redesign, restore locked copy |
| "We build" section | = `RotatingWordSection` (pinned 5-word rotator, `01 / 05` counter) — page order comment: Hero → Rotating word → Two doors → Selected work → … | §H replaces it **in place** |
| Initial JS ≤170KB gz | **211.3 KB gz / 12 initial chunks** (measured `12e7194` build) | §L trim plan; hard gate at P3 QA (h) |

### B1. Bundle baseline (gzip level 9 over `script src` + `preload/modulepreload` chunks of
`.next/server/app/index.html`)

| KB gz | chunk role (content probes) |
|---|---|
| 69.1 | react-dom + scheduler + next runtime (floor) |
| 38.5 | ** unidentified app chunk — P1 must identify + split** |
| 36.4 | next framework |
| 13.9 | home client components (rotator/insights/selected-work/hero-stage strings; gsap = import glue) |
| 12.5 | unidentified — P1 identify |
| 9.1 | unidentified — P1 identify |
| 9.0 / 8.7 / 4.1 / 2.0 | next internals + turbopack runtime (floor) |
| 4.3 | motion loader + registry + launcher wrapper (LazyChatbot) |
| 3.8 | lucide icons |
| **211.3** | **12 chunks total** (0 async-only refs in HTML) |

This table and the ≈41 KiB reduction implied by it use the **original full-count**
method, including the legacy `noModule` chunk. They remain historical facts, not the
later owner-delegated gate. The chosen modern-browser accounting and the separately
reported legacy-inclusive figure are in §L and §P. Keep gsap/lenis/three async and
continue reporting both figures; do not present the original full count as passing.

---

## C. Hero v2 responsive matrix (hard requirement)

| | ≥768px | <768px |
|---|---|---|
| Layout | **exact desktop split: left 55% / right 45%**, gap 48 (same as today ≥1024 — the 768–1023 stacked variant from hero-P1 is **removed**) | single column, order **kicker → H1 → sub → CTAs → STAGE → proof strip** |
| Headline | `clamp(44px, 5.28vw, 76px)` → exactly 44 @768, 76 @1440 (current 6vw yields 46 @768 — corrected) | 44px floor |
| Stage | fixed `aspect-ratio: 4/3`, **lifted slightly to sit beside the headline** (owner P1 review; preserve the approved stage) | poster 240px tall, full-width, before proof |
| 3D | **enabled at ≥768 + `pointer:fine`** (was ≥1024), DPR cap 1.75, auto-degrade kept | still captured from the new scene |
| Touch tablet (≥768 + coarse) | still captured from the new scene | same |
| Nav | inline links ≥900, burger <900 (unchanged) | burger |
| Vertical fit | `min-height: 100svh` chapter, **top-anchored `padding-top: 96px` max** (kills the ~150px nav→kicker void; SCROLL cue stays bottom-anchored so tail space is used) | natural flow, **48px rhythm** between ordered blocks (no dead gaps) |
| Hero copy | unchanged (kicker, chip, H1, sub, CTAs, proof, SCROLL cue) | same |

Grid restructure: hero inner becomes **3 children** — `text` (kicker…CTAs), `stage`,
`proof` — with grid areas `"text stage" / "proof stage"` ≥768 and `"text" / "stage" /
"proof"` <768 (proof is no longer inside the text column → stage lands before proof on
mobile with zero DOM hacks, zero CLS).

## D. Ambient background (3 layers, brand-safe)

1. **Dot grid** — CSS `radial-gradient` dots, 24px cell, `--color-ink` @5%, radial mask
   fading to transparent at edges. Zero JS. Pseudo-element on the hero section, behind
   content (`z` below text, above paper). Static always (RM/saveData-safe by nature).
2. **Signal particles** — inside the scene (§E): **one `THREE.Points`, ≤140 particles,
   ONE draw call**, single `PointsMaterial`-style material `opacity 0.22`,
   `vertexColors` (ink/green mix), soft circular sprite via **CanvasTexture**,
   `sizeAttenuation: true`. Drift **toward the core** (signal metaphor) at ~0.05 units/s
   using frame deltas; wrap at a bounding sphere/box (respawn at edge). Zero per-particle
   React state. **Poster fallback path: 8 CSS dots**, transform-only float keyframes,
   paused offscreen via IntersectionObserver; hidden under RM.
3. **Depth arcs** — two concentric SVG arcs behind the stage, `ink @3%`, static, `aria-hidden`.

RM/saveData: grid + arcs static (they already are), **particles hidden**, no drift,
CSS float dots hidden under RM.

## E. Scene (built in P1; choreography frozen after)

Base: three.js (see Q1) mounted by the existing loader gates in `hero-stage.tsx`,
poster stays mounted beneath, 400ms opacity crossfade after first frame. The former
separately animated SVG poster has been replaced with a still captured from the approved
live scene, including for mobile and reduced motion. The owner confirmed that the
separate pre-animation/mobile poster was the older R they wanted removed.

**Legibility deltas vs old scene spec:** core **scale ×1.25** (≈2.19 units tall),
extrude **depth 0.34, bevelSize 0.025** (green sides read as 3D), **base group
`rotation.y ≈ −0.18`** so depth shows at rest (idle ±0.06 rides on top of −0.18).
Cards: planes **+15% (1.955 × 1.0925)**, CanvasTexture 512×288, **mono ≥22px**,
paper bg / 1px ink border / green accents; positions ±1.55/1.55/1.05 unchanged (edge
reach 2.53 < stage half-width 2.61 at fov 35 / z 6.2 — fits).

**Choreography (unchanged, first-built-here):** connectors = QuadraticBezierCurve3 →
core, TubeGeometry r 0.008 green-soft; PULSE sphere r 0.035 rides A→core→B→core→C→
core ≈7s using deltas; **each arrival dispatches `CustomEvent("hero:verb", {detail:
"answer"|"book"|"sell"})`** → `HeroEffects` listener (already live) → 400ms underline
sweep + color shift on matching `[data-verb]`. Pointer parallax on the GROUP (±0.12x /
±0.06y, never camera), card hover tilt 3°, no OrbitControls.

**Loop rules:** animation only in the render loop via refs (A3), shared geometry/material
pools, scratch vectors, pause via IO + `visibilitychange`, dispose on unmount,
**≤26 draw calls** (core 1 + cards 3 + tubes 3 + pulse 1 + shadow plane 1 + particles 1
= 10 budgeted), ≤40k tris.

**Loader gates (updated):** kill-switch `NEXT_PUBLIC_HERO_3D!=off` first → viewport
**≥768** (was 1024) → `pointer:fine` → `!prefers-reduced-motion` → `!saveData` → IO
rootMargin 200px intersecting → `requestIdleCallback` timeout 2000 (setTimeout 200
fallback) → dynamic import. EMA auto-degrade kept: >22ms/60f → DPR 1 + rim off;
>26ms → unmount, poster remains. dpr [1, 1.75].

## F. Proof strip (hero)

Three balanced stat blocks: `flex flex-wrap` container; **each stat = one unit** —
leading green number + unit (`15K+ orders`, `$7/mo`, `4 shipped systems`) held
`whitespace-nowrap`, descriptor text allowed to wrap **inside its own block only**;
wrap points **between stats** (at 390px the full stat-1 line is ~413px > 342px
available, so descriptor-wrap is the only physically unbreakable-unit rendering that
avoids overflow — visual QA at 390 in §M). Mono 13px, green numbers, 1px top border,
22px vertical padding. Copy unchanged.

## G. Pin timelines (task §0 "pin timeline")

### G1. Hero → capabilities card handoff (P2 owner correction)
- The former 60vh GSAP exit fade/scale is removed. The hero remains fully opaque as
  the next chapter's rounded edge scrolls over it; the transition is reversible.
- CSS sticky lives only inside the opening chapter wrapper, with a measured negative
  top when the hero is taller than the viewport. This allows mobile visitors to see
  the entire hero before it sticks. No additional ScrollTrigger pin is introduced.
- Late hydration/media opt-in does not pull an already-scrolled hero back into view.
  Focused hero links are revealed if covered, and the live scene/ambient dots pause
  once the next card completely covers them. Reduced motion uses normal flow.

### G2. Capabilities stage — pin (desktop ≥1024, and 768–1023 per task)
- Section `min-height: 100vh`, `ScrollTrigger.create({trigger, start: "top top",
  end: "+=150vh", pin: true, pinType: "transform", pinSpacing: true (default),
  anticipatePin: 1, invalidateOnRefresh: true, onUpdate})` → **chapter occupies ≈250vh total**
  (100vh section + 150vh pin distance).
- `onUpdate`: `step = min(4, floor(progress * 5))` → update active semantics only
  when the step changes; visual transforms track scroll without React state per frame.
- Owner P1 review asks for a more **rolling-card feel**: a continuous, reversible
  scroll-driven stack uses transform/opacity, holding each readable card before it rolls
  into the next. The active step changes only at boundaries; no React state per frame.
  **No ScrollTrigger on any inner tween** (A1.1). The word underline sweeps with a
  transform on `.is-active`. If the motion kernel arrives after the visitor has already
  reached the section, preserve the complete static list rather than collapsing it
  in view; arm the pin only when the chapter is fully below the viewport again.
- Controls (words/rail/prev/next) → `scrollToY(pinStart + ((i + 0.5) / 5) * pinDistance)`
  via `lenis-registry` (smooth-scroll pipeline). Reduced motion omits these controls
  and shows every card in the static list.
- Refresh: `ScrollTrigger.refresh()` after fonts load + on resize (LenisProvider route
  refresh already covers SPA nav); cleanup uses `gsap.context` plus an explicit kill
  for a pin created later by the visibility observer. The existing Selected Work pin
  also uses transform pinning internally to avoid full-screen CLS on entering/exiting;
  its existing gallery, content, keyboard and animation behavior remain intact.

## H. "We build" → pinned evidence stage (replaces `RotatingWordSection` entirely)

- Kicker: **"01 — WHAT WE BUILD"** (numbered mono kicker style).
- Desktop ≥1024: pinned chapter (G2). Left: 5 words stacked display type
  `clamp(28px, 3vw, 44px)`/800 — Storefronts / Websites / AI agents / Automations /
  Dashboards. Active = ink + green underline sweep; inactive = contrast-safe muted ink
  (rather than 40% opacity, which failed text contrast). **Words are `<button>`s** (click → scroll to step; keyboard operable, visible focus).
- Right: evidence panel per word, **scroll-driven rolling stack** (owner P1 review). Each panel = bespoke CSS/SVG
  mini-mock (brand tokens, 1px lines, mono labels, **zero image requests**) + 3 spec
  chips + proof link:

| # | Panel (exact task copy) | Link |
|---|---|---|
| 1 Storefronts | Janjua mock: product row `Cricket Bat · Eng — Rs 8,500`, COD badge, green `Order on WhatsApp →` button. Chips: `7 category storefronts` · `COD-first checkout` · `15K+ orders (brand-reported)` | `/work/janjua-sports-ecommerce` |
| 2 Websites | Love Bites mock: branch tabs (Chiniot/Sargodha/Faisalabad), 2 menu rows, `IRL. No carts.` line. Chips: `3 branch pages` · `56-item menu per city` · `0 checkout buttons` | `/work/lovebites-restaurant-website` |
| 3 AI agents | dark-ink terminal mock, green mono: `feeds: 25 · signal: 12 · noise: 329 → slack #dev-news ✓ · api cost: $0.00`. Chips: `25+ feeds / 6h` · `$0 API cost` · `$7/mo infra` | `/work/gemma-rss-intelligence-agent` |
| 4 Automations | blueprint mock: 3 nodes `[Sheets]→[HTTP]→[Gmail]`, 1px connectors + scheduled-trigger chip. Chips: `3-module scenario` · `scheduled polling` · `blueprint published` | `/work/make-automation-agent` |
| 5 Dashboards | owner-digest mock: `Today: 11 inquiries · 4 booked · ≈ AED 1,400 captured` + 2 green bars. Chips: `daily owner digest` · `revenue captured` · `human handoff log` | `https://desk.rrrtx-systems.com` |

- Controls: vertical progress rail (5 ticks), mono counter `01 / 05`, prev/next buttons,
  `aria-live="polite"` region announcing step changes. Scroll drives steps; controls
  drive scroll (same `scrollToY` targets).
- **768–1023:** same split, pin allowed, panels scaled down (type/chips tighten).
- **<768:** **NO pin** — horizontal `scroll-snap-x` carousel of the 5 evidence cards +
  tab chips (the 5 words as chips) + counter; chips scroll the carousel; counter updates
  from scroll position (plain throttled scroll handler, no ScrollTrigger).
- **Reduced-motion:** no pin anywhere — **static stacked list of all 5 panels**
  (words as headings, all panels visible, fully readable, no crossfades).
- Engineering: independent tweens only (A1); mocks pure CSS/SVG; `useGsapEffect` for the
  pin (kill-all on unmount/route change); component file replaces rotator, rotator file
  deleted.

## I. Two doors → decision cards

- Kicker: **"02 — TWO WAYS WE WORK"**; H2: **"Two ways we work."** (locked copy
  restored; current heading "RRRTX Systems — an engineering studio." replaced).
  Keep `id="doors"` + `aria-label="Two doors"` (e2e SECTION_LABELS depends on it).
- Two cards, side-by-side ≥768 (stack below), whole card = one `<a>` (visible focus
  ring), hover: border → ink, `translateY(−4px)`, visual band parallax 4px
  (transform-only).
- **Visual header band ≈180px, bespoke CSS/SVG:**
  - Desk: WhatsApp thread — customer bubble `AC not cooling — Business Bay`, green AI
    bubble `Booked · Tue 10:00 ✓`, chip `reply in 8s · EN·AR·HI·UR`.
  - Custom: split storefront/code mock — product row + 3 mono code lines, green syntax
    accents.
- Tag (mono, green-soft bg): `PRODUCT · GULF` / `STUDIO · WORLDWIDE`.
- Title: `RRRTX Desk` / `Custom Systems`.
- **Descriptions (EXACT, currently missing — restore):**
  - Desk: "The AI front desk for Gulf service businesses. Every WhatsApp answered in
    seconds, every job booked — in English, Arabic, Hindi and Urdu. Installed in 7 days.
    Owned by you, run by us."
  - Custom: "Commerce platforms, business websites, and AI agents built around your
    logic — not a template with different colors. Real integrations, clean architecture,
    full ownership."
- 3 chips each: Desk = `WhatsApp-native` · `4 languages` · `daily revenue digest`;
  Custom = `Next.js + Turso` · `real integrations` · `source owned`.
- CTA: `Explore Desk →` → `https://desk.rrrtx-systems.com` (whole card links here) /
  `Scope a build →` → `/contact` (whole card links here). (CTA text inside card is
  visual; the card anchor carries the href — one link per card, no nested links.)
- Below cards: mono line `What we don't do: template resells · logo-only projects ·
  ad-spend management · crypto builds.` + tertiary link `Not sure? Start with a free
  audit →` → `/audit`.
- Section: numbered kicker 02, 120px vertical rhythm (§J).

## J. Global scroll system (task §4)

- **Progress bar:** 2px, green, fixed directly under the header, `transform: scaleX()`
  only (no width/layout), updated from a standalone `ScrollTrigger` progress (global,
  created in a small client component mounted in `layout.tsx` near LenisProvider —
  Lenis already feeds `ScrollTrigger.update`). A native scroll/resize fallback keeps
  the fraction correct when streaming/pin spacing changes the document height or the
  motion chunk fails. It follows the header's hide/show edge and measured height,
  including the expanded mobile menu. Under RM: keep the bar (scroll-state indicator,
  transform-only, no transition).
- **Numbered chapter kickers:** `01 — WHAT WE BUILD`, `02 — TWO WAYS WE WORK` (§H/§I);
  hero keeps its existing un-numbered kicker row.
- **Rhythm:** 120px vertical padding on the two in-scope chapters. The pinned stage
  compacts only where short viewports otherwise clip controls; other section spacing
  is unchanged.
- Lenis + ST sync / ticker / lagSmoothing(0): **already shipped** (§B) — no change.
- All new motion transform/opacity only; CLS < 0.05.

## K. Consolidated fallback matrix

| Condition | Result |
|---|---|
| ≥768 + fine pointer + ok | 3D scene + particles + verb-sync |
| ≥768 + coarse (touch tablet) | still of approved scene + 8-dot CSS particles |
| <768 | still of approved scene, 240px stage + 8-dot CSS particles |
| prefers-reduced-motion | static poster, **no particles/drift/float/exit/pin**, entrance instant, capabilities = static stacked list, chapter content complete |
| saveData / no WebGL / context lost / kill switch `NEXT_PUBLIC_HERO_3D=off` | poster remains, never blank; grid + arcs still visible |
| scene EMA >26ms | unmount scene, poster stays |

## L. Performance budgets (enforced)

- Initial route JS **≤170 KiB gz** for the **modern-browser** referenced initial JS
  (gzip-9 over homepage script/preload references, excluding `noModule`). The owner
  delegated the counting decision and we chose the bytes a current browser actually
  requests; local Chromium confirmed it does not request the legacy polyfill. Always
  report the original legacy-inclusive count separately: P1 was **167.52 KiB modern**
  vs **205.97 KiB including legacy**, so the original full-count gate did **not** pass.
  This accounting change does not waive the separate LCP or Lighthouse gates.
  Reproduce after a build with `node scripts/report-home-bundle.mjs --check`
  (system `gzip -9n`; the script also verifies every referenced asset exists).
- Lazy 3D chunk ≤230KB gz post-LCP; LCP <1s (headline); CLS <0.05; Lighthouse mobile
  ≥95; 60fps mid-laptop iGPU; particles 1 draw call; scene ≤26 draw calls total.
- Poster-first intact; kill switch intact; gsap/lenis/three remain async (verify).

## M. QA shots + assertions (task §6)

Screenshots: **390 / 768 / 810 / 1024 / 1440** + **reduced-motion 390 & 1440**.

| # | Assertion | Where |
|---|---|---|
| a | split layout present at 768 & 810 (no stack) | e2e: stage bounding box x > text bounding box x at both widths |
| b | mobile stage visible **before** proof strip (390) | e2e: stage y < proof y |
| c | capabilities pin works desktop (pin-spacer + step change on scroll) & carousel works mobile (snap container scrolls, counter updates) | e2e |
| d | verb-sync pulse still fires | e2e: with 3D enabled, wait ≤10s for `[data-verb].is-active`-style state (class name finalized at build) |
| e | no CLS on canvas swap | e2e: PerformanceObserver `layout-shift` entries ≈ 0 across scene mount |
| f | axe 0 violations | e2e (home suite, existing pattern) |
| g | **no nested ScrollTriggers (lint)** | AST-based vitest guard on home/motion: fail if a tween *controlled by a timeline* contains its own `scrollTrigger`, or a file contains >1 `pin: true`. A timeline-level `scrollTrigger` is valid; it is not a nested child trigger. The corrected hero transition has no trigger or opacity scrub. |
| h | bundle report within budget | vitest-adjacent script (gzip method) asserting initial ≤170KB gz; run as part of P3 QA |

## N. Guard / test impact map

- `tests/home-motion-guard.test.ts` L71 `<RotatingWordSection />` → new component name;
  L119 `Storefronts` word list → new stage source; hero structure asserts unchanged.
- `tests/e2e/home-motion.spec.ts`: SECTION_LABELS — keep `Two doors` aria-label (§I);
  counter `^\d{2} / 05$` + pin-spacer tests **port to capabilities** (same `01 / 05`
  format, same pin pattern); test titles/names mentioning "rotator" reworded; RM test
  `initial === "Storefronts"` still holds (static list starts with Storefronts); add
  assertions a/b/d/e; hero entrance/verb/proof tests keep.
- `tests/p7-visual-guard.test.ts`: stage contract (poster/aspect/no-static-three)
  extended for ambient layers + loader gate ≥768; hero structure for grid areas.
- `tests/p5-guard.test.ts`: single-float + WhatsApp asserts unaffected; check for
  section-count assumptions at P2.
- brand-grep: `three`-import rule needs `src/components/hero-live/` (or
  `home/hero-scene.*`) exemption when the scene lands (P1) — same one-line change
  originally deferred to old-P2.
- New guard: §M(g) nested-ST lint.

## O. Phases (owner approves each on preview)

1. **P0** — this document → STOP. (study sources fetched; audit measured)
2. **P1 hero v2** — §C matrix rework (incl. 768 split + mobile order + top-offset),
   §D ambient (grid + arcs + 8-dot fallback), §E scene build (legibility + pulse +
   verb-sync + particles + loader ≥768), §F proof strip, §G1 hero exit, bundle trim
   first pass (§B1) → `npm run check` → preview + shots → STOP.
3. **P2 capabilities** — §H stage replacing rotator + guard/e2e map (§N) → check →
   preview + shots → STOP.
4. **P3 doors + scroll + QA** — §I two-doors, §J progress bar/kickers/rhythm, §M QA
   suite (a–h incl. bundle ≤170) → check → preview + shots → STOP → merge gate.

## P. Resolved questions (owner, P0 review)

- **Q1 RESOLVED — raw three.js.** `@react-three/fiber` is not installed and the task
  bans new dependencies; owner: "choose best according to task" → build the scene with
  raw three.js (same approach as the approved `72ff67f` scene). R3F pitfalls study (§A3)
  still governs loop discipline.
- **Q2 RESOLVED — local preview per phase**, Vercel push remains blocked. The local
  Arena preview uses a same-origin frame-permitting proxy; production headers stay intact.
- **Q3 RESOLVED — modern initial-JS accounting.** Owner delegated the decision; the
  170 KiB gate counts gzip-9 referenced modern-browser JS, excluding `noModule`. The
  legacy-inclusive total remains separately reported, not represented as passing.
  LCP <1s and deployed Lighthouse remain separate, unresolved gates.
- **P1 review:** approved, with the animated R to move a little upward beside the
  headline. P2 was authorized to feel like smoothly rolling cards.
- **P2 review:** approved. Owner asks to keep the new animated R and rolling cards,
  remove the mid-scroll hero fade, and remove only the older R animation—not other
  animations. Separate legacy scenes had already been deleted; the former animated SVG
  poster was replaced with a still of the new approved scene so fallbacks stay intact.
  The owner subsequently confirmed that this separate poster was the older R target.
- **P3 refinement:** owner requested card-over-card scrolling, an opaque handoff to
  the following chapter, and orbit, float and cursor motion on the existing new R.
  The implementation and checks are tracked in `P3-MOTION-REFINEMENT-PLAN.md`.
