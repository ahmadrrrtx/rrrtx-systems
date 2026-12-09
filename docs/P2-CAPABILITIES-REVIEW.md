# P2 capabilities stage — owner review

> Historical P2 snapshot: the owner approved this preview and authorized P3.
> Later P3 changes are tracked separately.

## Scope ready for review

- The animated R is lifted beside the approved headline; the rest of the P1
  hero design and mobile order are retained.
- The old word rotator is replaced with five evidence cards: Storefronts,
  Websites, AI agents, Automations and Dashboards. Their specified chips,
  mocks and proof destinations are present. Love Bites is identified as a
  concept demo; the Desk figures in its mock are identified as illustrative.
- At 768px and above, one section-level pin drives a reversible rolling stack
  over 150vh of scroll. Words, progress dots and arrow buttons navigate the
  same scroll; the selected card is announced. No child tween has its own
  ScrollTrigger. Short landscape windows use compact card chrome.
- Below 768px the cards use a native horizontal snap carousel. Reduced motion
  shows all five cards as a static list. If the motion chunk fails, the desktop
  evidence remains a static list. If it arrives after someone has already
  scrolled into the chapter, the list is not collapsed in view: the pin arms
  when the chapter is safely below the viewport again.
- P3 Two Doors and global progress/rhythm work are **not** started. Stop for
  owner approval of this preview before moving to P3.

## Verification on the review build

- `npm run check` with a 512 MiB Node heap cap: **passed**, including lint,
  typecheck, **109 unit/guard tests**, and a **38/38-page production build**.
  The cap avoids a sandbox out-of-memory kill during Next's typecheck; it is
  not an application dependency or deployment change.
- Full Playwright, one worker, no retries: **186 passed, 22 skipped, 2 failed**.
  Both failures are the previously accepted authenticated-dashboard serious
  contrast issue (`#62748e` on `#020617`, 4.23:1 instead of 4.5:1), one per
  browser profile. Homepage axe checks and axe checks of every capability
  state passed.
- The suite covers reversible pinning at 768/810/1024/1440; all five controls,
  links and live counter; short landscape 768×500 and 1440×450; real touch
  swipe and keyboard carousel; reduced-motion 390/1440; media flips, failed
  and delayed motion loading, route cleanup, real hero verb sync and canvas
  swap CLS. The AST guard rejects nested child ScrollTriggers and duplicate
  pins per source file.
- The full run's mobile and desktop LCP/CLS assertions passed, but **LCP is
  not reliably under 1 second**. Five same-build repeats per profile passed
  4/5 mobile (one failure at **1,388ms**) and 1/5 desktop (failures at
  **1,008, 1,052, 1,060 and 1,296ms**). The test keeps the browser's actual
  final LCP candidate; no candidates are filtered. The LCP gate remains open.
- Existing global no-JavaScript limitation: Next's root streaming loading
  boundary leaves the homepage on its loading shell when JavaScript is entirely
  disabled. This predates P2 and is distinct from a failed lazy motion chunk,
  which is tested and leaves the cards available once the app has loaded.

## Bundle accounting

Run `node scripts/report-home-bundle.mjs --check` after the build. System
`gzip -9n` over the homepage's referenced script/preload assets:

| Measurement | KiB gz |
|---|---:|
| Modern-browser referenced initial JS (chosen ≤170 KiB gate) | **167.96** |
| All referenced initial JS, including `noModule` | **206.42** |
| Legacy-only `noModule` | 38.45 |
| CSS (separate from JS) | 17.44 |
| Deferred WebGL renderer chunk | 139.10 |

All referenced assets existed. The chosen modern gate passes; the original
legacy-inclusive **≤170 KiB** count does **not**. The deferred renderer is
below its 230 KiB limit. LCP and deployed Lighthouse are separate gates.

## Preview and release notes

The local review preview uses a schema-initialized, empty `preview.db`; it is
not connected to production content. Its local proxy permits Arena framing
without changing production security headers. Responsive and reduced-motion
screenshots accompany the preview.

No push or Vercel deployment was made. Deployed Lighthouse, production Turso
migration `0004`, the Desk site's previously observed HTTP 525, and the
accepted dashboard contrast issue remain open launch follow-ups.
