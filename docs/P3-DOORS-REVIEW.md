# P3 — owner review: card handoff, two doors and progress

> Historical pre-refinement snapshot: the owner requested additional hero and
> capabilities motion. See `P3-MOTION-REFINEMENT-PLAN.md` for the new scope.

**Status at this snapshot: ready for local design review, not a merge/deployment approval.** The LCP
and deployed Lighthouse gates remain open. P3 is uncommitted; no push or deployment
has been made.

## What changed

- The approved live animated R, headline entrance and rolling capabilities cards are
  retained. The former mid-scroll hero fade/scale is gone: the opaque capabilities
  chapter moves over the hero like a card, reversibly. A tall mobile hero can be
  scrolled fully before sticking. Covered hero links are revealed on keyboard focus;
  the live scene and ambient dots pause while fully covered. Reduced motion uses
  normal flow instead.
- The former separately animated SVG poster was replaced with a still captured from
  the **new** live scene. This preserves the poster-first, mobile, reduced-motion,
  save-data and WebGL-failure fallbacks without showing a different R design. The
  owner subsequently confirmed that this separate pre-animation/mobile poster was
  the older R target. The new live R itself has not been removed.
- Two Doors contains the specified Desk and Custom Systems descriptions, chips,
  bespoke visual bands, one whole-card link each, and the audit link. Cards are
  side by side from 768px and stacked below; keyboard focus is visible.
- The 2px global progress line follows the header, including its hide/show state and
  expanded mobile menu; it is transform-only, works under reduced motion, and has a
  native fallback if the lazy motion bundle is unavailable.
- The two existing capability and Selected Work pins use transform pinning to avoid
  browser-reported full-screen layout shifts at pin entry/exit. Their interactions,
  including the rolling cards and gallery, remain in place. No new dependency was
  added and no new hero pin or nested ScrollTrigger was introduced.

## Verification

- `NODE_OPTIONS=--max-old-space-size=512 npm run check`: **passed** — lint,
  typecheck, **113 unit/guard tests**, and the **38/38-page production build**.
  Lint and typecheck were rerun after the final browser-test timing adjustment.
- Full Playwright, one worker, no retries: **219 passed, 44 skipped, 3 failed**.
  The failures are the mobile strict LCP assertion at **1,080 ms** and the two
  previously accepted authenticated-dashboard axe contrast failures, one per
  browser profile (`#62748e` on `#020617`: 4.23:1 instead of 4.5:1). Homepage
  and Two Doors axe checks passed. Skips are profile-specific or matrix duplication.
- The P3 checks passed for the 390/768/810/1024/1440 width matrix, reversible
  opaque handoff, real touch, keyboard and focus recovery, card destinations,
  reduced motion, expanded mobile menu, global progress and its blocked-motion
  fallback. Capabilities control, media-change, delayed-loading and cleanup tests,
  plus the Selected Work tests, also passed.
- Hero handoff and **full-page bidirectional** CLS assertions passed below 0.05 on
  desktop and mobile. A separate downward full-scroll diagnostic measured **0.00069**
  at 1280×720 and **0.00150** at 390×844. The diagnostics observed zero shifts
  through the capabilities pin handoff with jump, wheel and incremental scrolling.
- The <1 second LCP gate is **not reliably met**. Five no-retry repeats on this
  build passed **1/5 mobile** and **0/5 desktop**; the failures ranged from
  **1,012–1,292 ms mobile** and **1,072–1,356 ms desktop**. The test records the
  browser's final LCP candidate without filtering. Local diagnostics identified the
  hero paragraph as the last candidate in their samples, not the headline. The
  approved entrance timing has not been changed merely to improve the measurement.
- A previously existing no-JavaScript limitation remains: Next's root streaming
  boundary leaves the homepage loading shell visible when JavaScript is entirely
  disabled. This differs from a failed lazy motion chunk, whose fallback is tested.

## Bundle accounting

`node scripts/report-home-bundle.mjs --check` uses gzip-9 over referenced homepage
assets. All referenced assets exist. The owner-delegated modern-browser gate passes,
with less than 1 KiB of headroom; it does not waive the separate LCP or Lighthouse
requirements.

| Measurement | KiB gz |
|---|---:|
| Modern referenced initial JS, excluding `noModule` (≤170) | **169.01** |
| All referenced initial JS, including `noModule` | **207.46** |
| Legacy-only `noModule` | 38.45 |
| CSS, separate from JS | 18.64 |
| Deferred WebGL renderer chunk (≤230) | 139.19 |

The original legacy-inclusive ≤170 KiB count does **not** pass.

## Preview and open release gates

Open the **Homepage review** live preview in Arena. It uses a schema-initialized,
empty local `preview.db`, not production content or credentials; form data in this
preview stays local and notifications are disabled. Its local proxy permits Arena
framing without changing production security headers. Responsive, handoff and
reduced-motion screenshots are in `/home/user/p3-shots/`, including
`transition-1440-half.png`, `doors-real-desktop.png`, and the
`doors-view-*-reduced-*` captures.

Deployed Lighthouse mobile ≥95 has not been run because deployment is blocked.
The 60 fps mid-laptop iGPU target was not validated on representative hardware in
this headless sandbox. Production Turso migration `0004`, the previously observed
Desk HTTP 525 and the accepted dashboard contrast issue remain launch follow-ups.
Design approval does not by itself clear those performance and release gates.
