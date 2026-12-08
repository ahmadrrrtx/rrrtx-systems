# P1 hero v2 — owner review

> Historical review snapshot: P1 was subsequently approved with an R-up adjustment.
> The owner delegated bundle accounting; the modern-browser gate is now documented in
> `CHAPTERS-PLAN.md` §L/§P. The legacy-inclusive count below remains historical and
> did not pass the original full-count gate.

## Scope

The hero has the approved 768px split and mobile order, poster-first 3D
scene, verb sync, proof strip, ambient layers and scroll exit. The capability
and Two Doors redesigns remain P2 and P3; they have not been started. The
scene uses the approved raw three.js approach, with no new dependencies.

## Verification on the review build

- `npm run check`: **passed** — lint, typecheck, 104 unit/guard tests and the
  production build (38/38 static pages).
- Latest full Playwright run, one worker, no retries, 60s per test:
  **166 passed, 5 skipped, 3 failed**. Two failures are the previously
  accepted authenticated-dashboard color-contrast issue, once per browser
  profile; the third is the desktop homepage LCP assertion at **1,020ms**.
  The homepage accessibility checks passed.
- The hero suite exercises the actual scene event and word sweep, the real
  poster-to-canvas swap and layout shift, responsive layout, reduced motion,
  data saver, unavailable WebGL and WebGL context loss. Coarse-pointer cases
  appropriately skip assertions that require a live canvas.
- In the latest full suite the unfiltered mobile LCP assertion passed, but
  desktop failed at **1,020ms**. A five-run desktop repeat on the same build
  passed three times and failed twice, at **1,032ms and 1,512ms**. The <1s
  LCP target is therefore **not reliably met**; no LCP candidates have been
  filtered from the test. Local diagnostic samples identified the subheading,
  rather than the headline, as the final LCP candidate. Lighthouse on a
  deployed URL has not been run.

## Bundle accounting — P3 gate remains open

Gzip level 9 over the homepage's referenced `script src` and
`preload`/`modulepreload` JavaScript, following CHAPTERS-PLAN §B1:

| Measurement | KiB gz |
|---|---:|
| All referenced initial JS, including `noModule` | **205.97** |
| Legacy `noModule` chunk | 38.45 |
| Modern-browser JS, excluding `noModule` | 167.52 |
| CSS (reported separately; not included in JS rows) | 14.19 |
| Lazy scene chunk, not in initial HTML | 139.04 |

The approved §B1 counting method includes the legacy chunk, so the enforced
**≤170 KiB initial-JS gate is not met**. The modern-only figure is a useful
diagnostic, not a replacement for the approved gate. A local Chromium network
check confirmed that it did not request the `noModule` chunk. Resolve or
explicitly renegotiate the measurement before the P3/merge gate; do not present
it as a pass. The scene chunk itself is below the 230 KiB lazy-chunk limit.

## Review and release notes

- A local preview and responsive screenshots are provided for review. The
  preview uses an empty, local schema-initialized database; it is not connected
  to production content. An ephemeral local proxy permits embedding the
  preview; the production security headers remain unchanged.
- P2 requires the owner's P1 approval. The performance and final Lighthouse
  gates remain open even if P1 is approved for the next phase.
- No push or Vercel deployment was made. The owner still needs to run the
  previously identified `drizzle/0004_redesign_content.sql` on Turso before
  production launch.
