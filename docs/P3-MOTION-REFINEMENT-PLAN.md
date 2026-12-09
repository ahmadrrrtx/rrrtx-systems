# P3 owner refinement — hero R and scroll-stacked capabilities

**Scope:** the owner requested changes only to the hero R animation and the second
“ What we build ” chapter. At planning time P3 design approval was pending and no
push or deployment had occurred; the owner later approved the motion and requested
a carefully backed-up release. The owner confirmed that the former SVG fallback
was the older R they wanted removed. All other sections, copy, links and unrelated
animation behavior remain intact.

## Research and decisions

- GSAP recommends one owner for a scroll-controlled timeline, avoiding nested
  ScrollTriggers and conflicting transforms [1](https://gsap.com/resources/st-mistakes/).
  Keep the existing single capabilities pin; animate only its card children.
- Keep browser-native scrolling and direction reversal. No wheel/touch interception,
  forced snapping, nested pins or per-frame React state. A longer but bounded pin
  gives each of five cards a readable hold, then the **incoming card travels over
  the current card**, clipped to the same deck. Controls and announcements follow
  whichever card is predominantly visible.
- After card five, a measured, CSS-sticky wrapper around the existing pin lets Two
  Doors travel over the opaque capabilities chapter, like the hero handoff. The
  wrapper is not another ScrollTrigger. Reduced motion and delayed/failed loading
  leave ordinary document flow. Focused links must never remain behind a later card.
- Apply the same vertical-scroll stack to practical mobile portrait viewports; keep
  five complete server-rendered cards as an ordinary vertical list for very short
  viewports, reduced motion and failed motion loading. All controls remain usable.
- R3F's performance guidance favors frame-delta updates, mutation in the render
  loop and shared resources over per-frame React state/allocations [4](https://r3f.docs.pmnd.rs/advanced/pitfalls).
  In the existing raw-three scene, add a restrained orbiting dot, gentle independent
  card float and damped pointer-follow on the new R. Preserve signal/verb sync,
  stage geometry, WebGL fallback and offscreen/covered pause.
- On coarse/mobile devices, use lightweight layers captured from the **new scene**
  for the same card-float and orbit impression; retain the complete still until those
  layers are available. Save-data/reduced-motion users keep the static still.
- Respect reduced-motion preferences and make the automatic hero movement pausable;
  W3C distinguishes interaction motion from automatically moving content and its
  pause requirement [2](https://www.w3.org/TR/WCAG22/#animation-from-interactions).

## Checks before preview

1. Verify card-on-card ordering and continuous, reversible movement at
   390 / 768 / 810 / 1024 / 1440, including genuine mobile touch input.
2. Verify five readable stops and the final opaque section-to-doors handoff in both
   directions; no blank gap, premature next chapter, nested pin or large CLS.
3. Test keyboard controls and focus recovery, all card links, axe, reduced motion,
   short landscape, slow/failed motion loading and route cleanup.
4. Verify the live R responds to pointer position, all three cards float, the dot
   orbits, pause/resume works, and the mobile fallback and motion preferences behave
   correctly. Do not claim representative-device frame rate without testing it.
5. Re-run check, Playwright, responsive screenshots and gzip-9 bundle reporting.
   The already-open LCP, deployed Lighthouse, no-JavaScript shell and accepted
   dashboard-contrast issues remain disclosed; do not weaken the checks.
