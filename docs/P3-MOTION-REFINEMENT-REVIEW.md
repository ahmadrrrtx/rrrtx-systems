# P3 owner review — hero and capabilities motion refinement

**Owner decision: the scoped hero and capabilities motion was approved in the
local preview.** The owner subsequently requested a carefully backed-up GitHub
push and Vercel deployment. At the time of this review the refinement had not
been pushed or deployed; database-backup, migration and other release gates were
still open. Design approval does not waive those gates.

## What to review

Open **Homepage review** in the local live preview.

1. On desktop, move the pointer around the R: it follows the pointer; a dot orbits
   it and the three surrounding cards float. On a touch device, the same approved R
   uses lightweight layers for the orbit and floating cards. The pause button is
   in the stage, on the left on small/coarse-pointer screens so it is not behind
   the assistant.
2. Scroll into **What we build**. All five original capability cards stay in one
   experience. Each incoming card moves over its predecessor. Scroll up to reverse
   the same movement. The previous/next controls and, where space permits, the
   capability list remain usable.
3. After **Dashboards**, keep scrolling: **Two ways we work** comes over the whole
   capability section as an opaque card. Scroll back up to reverse the handoff.

The existing new R is retained; the separately animated older poster confirmed by
the owner is not. The previous mid-scroll hero fade is removed. There is no custom
wheel or touch interception and no forced snapping. Reduced motion, very short
viewports, excessive text zoom, slow/failed motion loading and other eligibility
fallbacks retain complete, readable content rather than a clipped pinned stack.
Reduced-motion and save-data users receive a still of the approved new R.

## Verification

- The final production build passed `npm run check`: lint, typecheck, **113 unit/
  guard tests**, and **38/38 generated pages**. Lint and typecheck also passed
  after the last test-only addition.
- Focused Playwright after the final pause-control position fix: **70 passed,
  54 skipped**, no retries. The skips are device/profile-specific or duplicate
  matrix cases. This covers the reversible card stack and handoffs, real touch
  scrolling, motion and pause, keyboard focus, reduced motion, loading fallbacks,
  Two Doors routes, and bidirectional full-page CLS below 0.05 on both profiles.
- Four additional mobile-browser tests use actual touchscreen taps on **all five
  proof links** and open/close the assistant at 320×640, 320×700, 375×667 and
  390×844: **4 passed**. The external Desk response is intercepted to verify the
  link destination without assuming the external service is healthy. Separate
  tests confirm the hero pause and assistant are both directly tappable.
- The most recent full Playwright run before the final pause-button CSS placement
  fix had **236 passed, 58 skipped and 2 failed** (no retries). Both failures are
  the previously accepted authenticated-dashboard contrast issue, one per profile;
  homepage/capabilities and Two Doors accessibility checks passed. The scoped
  suite above was rerun after that fix.
- The strict **LCP <1 s** gate is still unreliable. Five no-retry repeats on the
  final production build passed **3/5 mobile and 0/5 desktop**. Failed mobile
  samples were 1,676 and 1,388 ms; failed desktop samples were 1,112, 1,072,
  1,308, 1,392 and 1,000 ms (the threshold is strictly less than 1,000). No LCP
  candidates were filtered and the approved headline entrance was not removed.
- A prior root streaming-shell limitation remains when JavaScript is entirely
  disabled. That is separate from the tested lazy-motion-chunk failure fallback.

## Bundle and remaining release gates

| Gzip-9 homepage measurement | KiB |
|---|---:|
| Modern referenced initial JavaScript (≤170 KiB) | **169.76** |
| All referenced initial JavaScript, including `noModule` | **208.21** |
| Legacy-only `noModule` | 38.45 |
| CSS, separate | 19.19 |
| Deferred WebGL renderer chunk (≤230 KiB) | 139.48 |

The delegated modern-browser and deferred-renderer checks pass, with only 0.24 KiB
of modern initial-JS headroom. The original legacy-inclusive ≤170 KiB count does
not pass. Deployed Lighthouse and 60-fps performance on representative hardware
have not been verified. Turso migration `0004`, the previously observed external
Desk HTTP 525, and dashboard contrast remain separate owner/release follow-ups.
A design approval does not waive these gates.

The preview uses an empty, schema-initialized local database and disabled external
notification credentials; it is not production. Its framing proxy is local-only
and does not change production security headers.
