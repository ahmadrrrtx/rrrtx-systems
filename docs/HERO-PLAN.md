# HERO-PLAN.md — "The Live System" (RRRTX homepage hero)

**Phase:** P0 — study + plan. **Status: P0 APPROVED by owner (D1 = hero-scoped hexes, D2 = zero-increase). Proceeding to P1.**
**Branch:** `feat/hero-live-system` (cut from `72ff67f` on `redesign/editorial`).
**Gate definition:** `npm run check` = `lint && typecheck && test && build` — must pass at every commit.
**Scope:** homepage hero only + the four hero-adjacent fixes (§6 of the task). Nothing else.

---

## 0. Study takeaways (required sources → build rules)

### A. TOSS — *Lazy-load a Three.js scene without hurting LCP*
- A `<canvas>` is **not an LCP element** — but everything it drags in (bundle, shaders, assets)
  competes with the headline for bandwidth and main thread. LCP falls on the headline; the
  bundle can still make it late.
- **Poster-first:** a real poster paints in SSR HTML; three.js arrives later via dynamic
  `import()` and takes over with a crossfade (`opacity 0→1, 400ms`). The poster **stays
  mounted underneath** as the permanent fallback — WebGL failure = finished hero, never blank.
- Container gets **fixed dimensions (`aspect-ratio`)** so the canvas swap causes zero CLS.
- Loader gate: `prefers-reduced-motion`, `navigator.connection.saveData` → skip 3D;
  `IntersectionObserver(rootMargin: 200px)` to pre-trigger; `requestIdleCallback({timeout: 2000})`
  (with `setTimeout` fallback) so a busy page never blocks the scene forever.
- Render **one frame before revealing the canvas** (no blank flash). Cap DPR (some phones
  report 3). Verify in DevTools: three chunk must not appear in the first requests; LCP marker
  must land before the chunk finishes.
→ **Adopted verbatim as our loader chain (§5) and crossfade (§4).**

### B. Hontran (Awwwards juror) — *Best award-winning websites 2026*
- Winners hit three things at once: **art direction** (a point of view; static frames still
  look deliberate), **directed motion** (choreography with a director, not effects), and
  **performance** (beauty *at 60fps* on mid-range devices is the whole discipline).
- Jury test: screenshot the static frame — if it's weak, motion is hiding it; throttle CPU 4×
  + Fast 3G; watch transitions between states; **check the reduced-motion path** (a real
  craftsperson builds it; an amateur ships a broken one).
- WebGL used for **atmosphere/framing, not spectacle**; restraint reads as premium.
→ **Our static poster must win the screenshot test on its own (§6 matrix); every motion has a
named job (§4 timeline); RM path is a first-class deliverable, not an afterthought.**

### C. R3F docs — *Performance pitfalls*
- **Never `setState` in `useFrame`** — mutate refs; use **frame deltas** (refresh-rate
  independent); lerp/damp instead of fixed increments.
- Creating objects is expensive: **share geometries/materials**, don't mount/unmount
  mid-session (use `visible`), re-use scratch objects (no `new Vector3` per frame — GC).
- `useLoader` caches async assets; disposal matters ("disposing of things").
→ **All animation is `useFrame` + refs (§3 loop rules); one-shot state changes (degrade
tiers) are scheduled outside the render loop; explicit dispose list (§5).**

---

## 1. Ground-truth audit (spec vs. repository)

### 1.1 Brand tokens (task §1 says "already in globals.css — reuse, never invent")

| Token | Task §1 hex | Actual `globals.css` | Verdict |
|---|---|---|---|
| paper | `#FAF9F7` | `#faf9f7` | ✅ match |
| paper2 | `#F1EFEA` | `#f2f1ed` | ⚠️ negligible delta |
| ink | `#101210` | `#101210` | ✅ match |
| ink2 | `#4A4D48` | `#1b1e1b` | ❌ **material delta** (spec = mid-gray, actual = near-black) |
| line | `#E7E5E0` | `#e4e3df` | ⚠️ negligible delta |
| line-ink | (not in spec) | `#2a2d2a` | actual-only |
| green | `#0B7A55` | `#0b7a55` | ✅ match |
| green-soft | `#E6F2EC` | `#e2f0ea` | ⚠️ negligible delta |
| green-dark | `#34D399` | `#34d399` | ✅ match |

**D1 — RESOLVED (owner): apply the task hexes to the hero only, not globally.**
Mechanism: Tailwind v4 utilities resolve to `var(--color-*)`, so re-declaring the four
variables on the hero `<section>` (class `.hero-scope`) re-themes the entire hero subtree
through normal CSS inheritance — zero changes outside the hero:

```css
.hero-scope {
  --color-paper-2: #f1efea;
  --color-ink-2: #4a4d48;   /* the material one — sub/proof go mid-gray */
  --color-line: #e7e5e0;
  --color-green-soft: #e6f2ec;
}
```

paper/ink/green/green-dark already match the task exactly. Borders, text, and fills inside
the hero pick up the scoped values; every other page keeps the committed tokens.
Fonts confirmed: Hanken Grotesk var + JetBrains Mono var, self-hosted `next/font/local` ✅.

### 1.2 Copy deltas (hero-only; all other pages untouched)

| Element | Current (committed) | New (task §2, exact) |
|---|---|---|
| Kicker | `Engineering studio` | `ENGINEERING STUDIO · PUNJAB → WORLDWIDE` + availability chip `● Accepting engagements` (mono 11px, right-aligned) |
| H1 | one flowing string | three line-blocks: `Systems that` / `answer, book,` / `and sell.` with `<span data-verb>` on *answer, book, sell*; hero-scoped `clamp(44px,6vw,76px)/1.02/800/-0.02em` (overrides `--text-display` **in the hero only**) |
| Sub | "RRRTX Systems builds custom websites…" (old meta copy) | "We build the websites, stores, and AI agents that run your business's front line — engineered from scratch, proven with shipped work, and owned by you. Every line of code." (19px/1.65 ink-2/60ch) |
| CTA 2 | `See selected work` → `#work` | `See the work` → `/work` (primary `Start a project` → `/contact` unchanged, gains magnetic hover ≤4px) |
| Proof | `15K+ orders (brand-reported) · $7/mo agent in production · 4 shipped systems` | `15K+ orders on a storefront we built (brand-reported) · $7/mo AI agent in production · 4 shipped systems, source-linked` — mono 13px ink-2, **numbers green**, 1px line top border + 22px vertical padding |
| Aria | `aria-label="Introduction"` | **kept** (e2e + guards depend on it; spec doesn't remove it) |

### 1.3 Baseline measurements (P0, current HEAD build)

- Initial route JS for `/`: **212 KB gz** (12 chunks) · CSS 13 KB gz.
- Three.js not in initial chunks ✅ (verified at `72ff67f`).
→ feeds the bundle report (§7) and decision **D2** (task budgets ≤170 KB gz "unchanged",
but the repo is already at 212 KB from earlier phases — see D2).

---

## 2. Layout + chrome (task §2, §6)

**Breakpoints (stage container = fixed `aspect-ratio: 4/3`, zero CLS):**

| Width | Layout |
|---|---|
| ≥1024px | asymmetric split: left **55%** column / right **45%** stage, in the shared `Container` (max-w 1160, px-6) |
| 768–1023px | stage **below** text, **320px** tall, poster + CSS card float (no WebGL) |
| <768px | poster **260px** below text, static or ≤6px float |

**Left column top→bottom:** kicker row (kicker + chip) → H1 line-blocks → sub → CTA row →
proof strip (border-top, py-22px). **Scroll cue** (`SCROLL` mono + 1×48px vertical line)
pinned bottom-left; fades on first scroll (JS class toggle; visible without JS).

**§6 hero-adjacent fixes:**
1. Sub copy replaced (§1.2). ✅ scoped to hero.
2. Nav breakpoint: `site-header.tsx` `lg:` (1024) → `min-[900px]:` for inline links, header
   CTA, burger, and mobile panel (inline ≥900, burger <900).
3. **Single floating action:** delete `whatsapp-button.tsx` + its `layout.tsx` mount/import;
   restyle the assistant pill in **both** `LazyChatbot.tsx` and `ChatbotWidget.tsx`:
   paper bg, 1px ink border, green dot (replaces sparkle icon), mono uppercase label,
   one corner position `bottom-5 right-5 z-50`. WhatsApp remains in contact band
   (`contact-form.tsx`) + footer (`site-footer.tsx`) — both already link `whatsappLink()` ✅.
   (Header has no WhatsApp link today — see D3.)
4. Proof strip gets border-top + 22px padding so it never touches the viewport bottom.

---

## 3. Scene graph — "THE LIVE SYSTEM" (task §3)

**Stack:** `three` (already installed, 0.187) + `@react-three/fiber` v9 (React 19 compatible).
**No drei.** Transparent canvas over paper. Camera: `fov 35`, position `[0, 0.4, 6.2]`,
lookAt origin. Visible half-extent at z=0 ≈ **±1.95y / ±2.60x** (stage 4:3) — all nodes fit
inside with margin.

| Node | Spec | Proposed placement (tuned in P2 against poster) |
|---|---|---|
| **CORE** | extruded R-mark from `public/brand/mark.svg` via `SVGLoader` (`three/addons`, dynamic chunk), `ExtrudeGeometry` depth **0.30**, bevel 0.02 / 2 segments, `Box3`-centered | normalized to ≈1.75 units tall at origin; **material array**: `[inkMat front/back (#161816, rough .5, metal .1), greenMat sides (#0B7A55)]` → ink face, green extruded edge; idle `rotation.y = ±0.06·sin(t)` |
| **Card A** (customer) | plane 1.7×0.95, CanvasTexture 512×288 | `[-1.55, 0.78, -0.30]`, rotY `+0.32` — text `AC not cooling — Business Bay` / mono `19:12` |
| **Card B** (agent) | " | `[1.55, 0.62, 0.28]`, rotY `−0.32` — `Booked · Tue 10:00 ✓` / `reply in 8s · EN·AR·HI·UR` |
| **Card C** (owner) | " | `[1.05, −1.02, −0.42]`, rotY `−0.22` — `Today: 11 inquiries · 4 booked` / `≈ AED 1,400 captured` |
| **Connectors** | `QuadraticBezierCurve3` card→core, `TubeGeometry` r **0.008**, green-soft | control point bulged `+z` (toward camera); 3 tubes |
| **PULSE** | sphere r **0.035**, green-dark, travels A→core→B→core→C→core, **~7s/loop** | rides the connector curves via `getPointAt`; segment timing tuned to 7.0s total |
| **Lights** | ambient **.75**; key directional `[3,4,5]` **1.1** white; rim directional `[−4,2,−3]` **green .35** | no shadow maps |
| **Contact shadow** | plane + radial-gradient **CanvasTexture** (alpha) | y = −1.62, 5.6×2.6, black core → transparent |

**CanvasTexture drawing (code-only, no AI/raster):** 512×288, paper `#FAF9F7` fill, 1px ink
border (2px at texture scale for crispness), mono text (`'JetBrains Mono', ui-monospace,
monospace` after a `document.fonts.load` attempt — generic mono is an acceptable fallback),
green accent line/dot per card. Text content is **verbatim from the task spec** (scene UI
mock copy, not page statistics).

**Budgets:** draw calls ≈ **10** (mark 2 groups + 3 cards + 3 tubes + pulse + shadow) ≤ 25 ✅;
triangles ≈ **10–14k** (extrude+bevel dominant) ≤ 40k ✅.

**Interaction:** pointer parallax on the **group** (lerp ±0.12 x / ±0.06 y — never the
camera); card hover → 3° tilt toward camera (ref flag + lerp in `useFrame`, no state);
**no OrbitControls** (scroll conflict).

**Loop rules (from R3F pitfalls):** everything animates in `useFrame` via refs with **frame
deltas**; zero per-frame `setState`; scratch `Vector3` reused; geometries/materials shared
and disposed on unmount (JSX objects auto-dispose in R3F; manual: SVGLoader outputs,
CanvasTextures, contact-shadow texture). Pause = `frameloop` toggled by IntersectionObserver
+ `visibilitychange` (discrete state change, not per-frame).

---

## 4. Motion timeline (task §7 + pulse/verb sync)

### Entrance — CSS-only, SSR-safe, no JS required (LCP protection)
| Element | Animation | Duration | Delay |
|---|---|---|---|
| H1 line-blocks ×3 | `clip-path: inset(0 0 100% 0) → inset(0)` + `translateY(24px→0)` | 600ms | 0 / 90 / 180ms |
| Kicker + chip | fade-up 12px | 400ms | 250ms |
| Sub | " | 400ms | 330ms |
| CTA row | " | 400ms | 410ms |
| Proof strip | " | 400ms | 490ms |
| Poster | opacity 0→1 | 500ms | 300ms |
| Scroll cue | fade | 400ms | 700ms |

Total ≤ **1.1s**. Keyframes added to `globals.css` as an **additive block** (no token
changes). `prefers-reduced-motion: reduce` → all entrance animations `none`, final states
instant.

### Live scene
- **Idle:** core `rotation.y ±0.06` sine; cards float ±0.05 sine (staggered phases).
- **Pulse loop (~7s):** A→core (1.4s) → dwell (0.3s) → core→B (1.4s) → dwell (0.3s) →
  B→core (1.0s) → dwell (0.3s) → core→C (1.4s) → dwell (0.3s) → C→core (1.3s).
- **Verb sync (signature move):** on arrival dispatch `CustomEvent('hero:verb')`:
  arrive **core (from A) → `'answer'`**, arrive **B → `'book'`**, arrive **C → `'sell'`**
  (return-leg core dwells silent). A client listener (mounted only while the scene is live)
  hits `[data-verb="…"]` → 400ms green underline sweep (`::after` scaleX) + color shift,
  then resets.
- **Magnetic primary CTA:** ≤4px pull toward pointer, spring back (rAF lerp); RM → off.

### Exit — GSAP ScrollTrigger (already installed)
Hero, `scrub`, first **70vh**: text column `y: −30, opacity → .15`; stage `scale → .97`.
**No pin, no scroll-jack** (creates no `.pin-spacer` — existing rotator e2e unaffected).
Loaded via **dynamic `import("gsap")`** inside `motion/hero-exit.tsx` (keeps the home-path
"no eager gsap" guard passing); killed on unmount; skipped under RM.

---

## 5. Loading architecture + performance engineering (task §4)

**Loader chain (ALL must pass, evaluated in the client `HeroStage` before any import):**
1. `process.env.NEXT_PUBLIC_HERO_3D !== 'off'` (kill switch — checked first, so `off`
   means **zero three bytes** ever requested);
2. `matchMedia('(min-width: 1024px)')`;
3. `matchMedia('(pointer: fine)')`;
4. `!matchMedia('(prefers-reduced-motion: reduce)')`;
5. `navigator.connection?.saveData !== true`;
6. `IntersectionObserver(rootMargin: '200px')` intersecting;
7. `requestIdleCallback(fn, { timeout: 2000 })` (→ `setTimeout(fn, 200)` fallback).

Only then: `next/dynamic` (client component, `ssr: false`) pulls `hero-live/live-system`
→ R3F `<Canvas>`. Canvas fades in **400ms over the poster** after the first frame renders;
poster stays mounted underneath, permanently.

**Canvas config:** `dpr={[1, 1.75]}`; `antialias` only when `devicePixelRatio < 2`
(evaluated once at mount); `powerPreference: 'high-performance'`; `alpha: true`.

**Auto-degrade (EMA frame time):** `ema = ema·0.98 + delta·1000·0.02` in `useFrame`.
- EMA **>22ms over 60 frames** → DPR → 1 + rim light off (one-shot, scheduled **outside**
  the render loop via rAF so no `setState` inside `useFrame`).
- still **>26ms** → unmount canvas, keep poster. Dev-only `console.info` of the decision.

**Pause/dispose:** IO + `visibilitychange` → `frameloop` off/on; full disposal on unmount
(R3F JSX auto + manual list in §3).

**Hard budgets:** initial route JS **≤170KB gz "unchanged"** (see D2 — baseline is 212KB),
lazy hero-3D chunk **≤230KB gz**, CLS <0.05, LCP <1s (local e2e: `<1000ms`),
Lighthouse mobile ≥95 on the poster path, 60fps at DPR 1.75 on mid iGPU.

---

## 6. Fallback matrix (task §5) — every branch looks finished

| Condition | Behavior | Implementation |
|---|---|---|
| ≥1024 + fine pointer + all gates | **Full 3D + verb sync** | loader chain §5 |
| 768–1023 **or** touch (any width ≥768) | SVG poster + **CSS transform float** on cards (no WebGL) | poster `<g class="poster-card">` keyframes; loader gate fails → no import |
| <768 | SVG poster, static or ≤6px CSS float | same, reduced amplitude |
| `prefers-reduced-motion` | **Static poster**, no loops, no verb sync, all text instant | gates 3+4 fail; entrance CSS neutralized |
| saveData / no WebGL / context lost | Poster remains, never blank | gates 5 / try-catch / `webglcontextlost` → show poster |
| `NEXT_PUBLIC_HERO_3D=off` | Poster everywhere, **no three import** | gate 1 before dynamic import |

**Poster** = hand-built **inline SVG** (zero network, ships in SSR HTML): isometric view of
the same composition — R-mark core (paths inlined from `public/brand/mark.svg`), 3 outlined
cards with mono line placeholders, green-soft connector curves, static green pulse dots —
brand palette only. It must pass Hontran's screenshot test standing alone.

---

## 7. Bundle report plan (P0 deliverable — actuals filled at P2/P3)

**Method (reproducible):**
```bash
# initial route JS/CSS (gz) — scripts referenced by the prerendered home HTML
python3 scripts/… (gzip level 9 over .next/server/app/index.html script+link tags)
# lazy hero chunk (gz) — identify by marker strings (SVGLoader / CanvasTexture / fiber)
grep -l "SVGLoader" .next/static/chunks/*.js | xargs gzip -9 -c | wc -c
```

| Metric | Budget | P0 baseline | P2 actual | P3 final |
|---|---|---|---|---|
| Initial `/` JS (gz) | **no increase vs 212KB** (D2; 170KB = separate task) | **212KB** | | |
| Initial `/` CSS (gz) | — | 13KB | | |
| Hero-3D lazy chunk (gz) | ≤230KB | n/a (not present) | | |
| CLS (e2e) | <0.05 | ✅ passing | | |
| LCP (e2e, local) | <1000ms | ✅ passing | | |
| Lighthouse mobile (poster path) | ≥95 | — | — | |
| Draw calls / triangles | ≤25 / ≤40k | — | ≈10 / ≈12k (est.) | |

Expected split: three core ≈150KB gz + fiber ≈45KB gz + SVGLoader/app ≈20KB gz ≈ **215KB**
— inside 230KB but tight; measured at P2, trimmed (tree-shaking, no drei) if over.

---

## 8. Guard & test impact map (every file the hero touches)

| File | Change | Phase |
|---|---|---|
| `src/components/home/home-hero.tsx` | full rewrite (server): new column, line-blocks + `data-verb`, poster SVG, mounts client leaves, ProofStrip restyle, cue; **drops `<LineMaskHeadline>`** (component file kept — no other importers) | P1 |
| `src/components/home/hero-stage.tsx` *(new, client)* | loader gates, `next/dynamic ssr:false`, crossfade, first-scroll cue hide, verb listener, magnetic CTA | P1 (chrome) / P2 (scene import) |
| `src/components/hero-live/*` *(new, OUTSIDE home path)* | R3F scene module — static `three`/`@react-three/fiber` imports live **here only**, behind the dynamic boundary | P2 |
| `src/components/motion/hero-exit.tsx` *(new)* | ScrollTrigger exit, dynamic gsap, RM-gated | P2 |
| `src/app/globals.css` | additive keyframes block (entrance/float/cue/verb/magnet) — **no token edits** | P1 |
| `src/app/layout.tsx` | remove `WhatsappButton` import + mount | P1 |
| `src/components/site/site-header.tsx` | `lg:` → `min-[900px]:` (nav, CTA, burger, panel) | P1 |
| `src/components/site/whatsapp-button.tsx` | **delete** | P1 |
| `LazyChatbot.tsx` + `ChatbotWidget.tsx` | launcher restyle (paper/ink border/green dot/mono uppercase, single float) | P1 |
| `tests/home-motion-guard.test.ts` | hero anchors → 3 line-block strings; proof → new exact ×2 (`15K+ orders on a storefront…`, `$7/mo AI agent…`) | P1 |
| `tests/p7-visual-guard.test.ts` | hero copy block → §1.2 exact; `LineMaskHeadline` → `.hero-line`/`data-verb` asserts; `href="#work"` → `/work`; scene-contract describe → loader/kill-switch/poster contract (P2); launcher class string → restyle; WhatsApp bottom-5/z-40 test → single-float test | P1 + P2 |
| `tests/p5-guard.test.ts` | drop `layout contains <WhatsappButton />` + `whatsapp-button.tsx` reads → assert layout has **no** float mount; footer/form keep `whatsappLink(` | P1 |
| `tests/brand-grep.test.ts` | exempt `src/components/hero-live/**` from `from "three"` (task §3/§4 sanctions three+fiber there) — dashboards-style path exclusion | P2 |
| `tests/e2e/home-motion.spec.ts` | proof locator → new string; line-mask test → CSS entrance asserts (`.hero-line` visible + stagger, rotator-pin half kept); budget/axe/section-labels unchanged | P1–P3 |
| `tests/e2e/hero-live.spec.ts` *(new)* | P3: (a) hero text present in **pre-JS HTML**, (b) poster fallback when WebGL blocked, (c) reduced-motion screenshot stable, (d) no CLS on canvas swap, (e) axe 0 on home | P3 |

Untouched (§10): all other sections, `/work` `/systems` `/pricing` `/about`, DB/Turso,
footer beyond the float dedupe, deps beyond `three` + `@react-three/fiber`.

---

## 9. Phases & gates (task §9)

| Phase | Deliverable | Gate |
|---|---|---|
| **P0** | this file | **STOP — owner review (current step)** |
| **P1** | static hero: markup + exact copy + layout/breakpoints + entrance CSS + inline poster + §6 fixes (sub, nav 900, single float, proof border) + guard updates | `npm run check` ✓ → local preview (`:3000`) → owner check |
| **P2** | `hero-live` scene + verb sync + loader/perf (kill switch, degrade, pause/dispose) + exit ScrollTrigger + OG image (§8) + bundle actuals | `npm run check` ✓ → bundle report rows filled → preview → owner check |
| **P3** | Playwright (a)–(e) + updated home-motion e2e + fallback-matrix verification + screenshots + Lighthouse | all budgets met, matrix verified, single float, **owner approves → merge** |

**Note on previews:** push creds are currently blocked in this sandbox, so "Vercel preview"
runs as the local preview process per phase; the branch is commit-ready for Vercel the moment
creds are available.

**OG image (§8):** one `generate_image` call — 1200×630, flat geometry, paper/ink/green,
**no text** (avoids artifacts), saved `public/brand/og-hero.png`, wired into the homepage
`openGraph.images` (currently `/brand/og-default.png`). No other asset generation; card
textures are drawn in code; mark stays the existing vector.

---

## 10. Open decisions for owner

- **D1 — RESOLVED:** task hexes applied **hero-scoped only** via `.hero-scope` variable
  overrides (see §1.1). No global token edits.
- **D2 — RESOLVED (owner: "choose best"):** this PR's criterion = **zero increase** over the
  212KB baseline (hero adds 0 initial bytes: inline poster + lazy scene). Reaching 170KB
  remains the separate pending JS-trim work, unchanged by this PR.
- **D3 — header WhatsApp:** task §6.3 lists "header CTA" as a WhatsApp home, but the header
  currently only has `Start a project`. Default = leave header as-is (WhatsApp lives in
  contact band + footer). Say the word if you want a header WhatsApp link.

## 11. Risks & mitigations

| Risk | Mitigation |
|---|---|
| three+fiber chunk >230KB gz | measured at P2; no drei, tree-shake SVGLoader only; fallback = negotiate budget with owner before P3 |
| Entrance animation delays LCP | CSS-only, starts at paint; h1 reveal done ≤780ms; e2e budget test gates every phase |
| Guard edits look like "weakening tests" | every exemption is path-scoped, commented, and mirrors the task's explicit sanctions (§3/§4) |
| Lighthouse ≥95 unverifiable without deploy | run `npx lighthouse` (ephemeral, not saved) against local `:3000` at P3; Vercel re-check when creds return |
| Card copy contains illustrative figures (AED 1,400, 11 inquiries…) | verbatim from your spec — scene UI mock content, not published site statistics; flagged here for visibility |
