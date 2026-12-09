# Release gates — work in progress, not production-ready

## State

The owner has superseded the old-data migration plan: the new site is to launch against a fresh database. The previous clone/migration runbook is no longer the release plan. The old site remains backed up on `backup/old-site-0dc4bbd`; the guarded release-candidate and preview branches must not be merged into `main`.

A new, separately provisioned Turso Starter resource was verified empty and initialized with the fresh schema and repository-authored catalog: 27 tables, one published post, four published projects, and no users or leads. No old database contents were migrated. At the time of writing, the fresh resource has not yet been connected to production and no traffic cutover has occurred. `drizzle/fresh/` and `scripts/init-fresh-db.mjs` record the fresh-only initialization; the script refuses any non-empty database.

## Local accessibility changes in this branch

- Both Two Doors cards retain their visible layout, full-card pointer target, one keyboard link per card, original destinations, and original concise accessible names. Each visible title is inside the actual link; the action is included in the accessible name. Supporting text and each feature chip are correctly included in the accessible description. The card itself receives a visible focus outline. The approved hero/capabilities motion was not changed.
- The initial and post-activation closed assistant controls now include their visible text `Ask RRRTX` in their accessible names. The open control keeps its visible `Close` in its name.
- Dashboard `slate-500` text and placeholders were locally brightened to `slate-400`. Against the previously failing `#020617` background, the computed contrast changes from 4.23:1 to 7.87:1. This color calculation does not replace full dashboard/page axe and contrast testing.
- The new end-to-end test explicitly runs axe's `label-content-name-mismatch` rule and asserts that the two card links and the assistant were actually evaluated; no affected control is excluded. Existing role/keyboard/focus/hit-area expectations were updated.

## Verification completed and limitations

- Local lint, independent TypeScript checking, and **113/113 unit tests** passed. The final changed test and helper were linted again without warnings, and TypeScript checking passed again after the last test-only assertion.
- A static component-level browser harness, using the actual components and CSS but mocked Next Link/navigation, ran axe's explicit `label-content-name-mismatch` rule at 390 px with reduced motion and 1440 px without reduced motion. Both card links and the initial launcher appeared in the rule's **pass** nodes; the closed/open widget renderings also passed. Accessible descriptions, inset card hit targets, and a keyboard focus outline passed in that harness. This is not a full-page, hydrated, real-Next end-to-end test; it does not prove activation, navigation, all pages, or motion are correct.
- The default local production build compiled the application but its TypeScript worker exhausted or thrashed under the sandbox memory/I/O limits; two attempts timed out and one reported a worker heap failure. A temporary local smoke-only build with Next's built-in type validation disabled (after an independently successful `tsc`) also timed out while collecting page data. The temporary config was reverted and the interrupted output removed. **No new build or end-to-end test is claimed as passing.** The prior approved commit's build and focused motion tests passed as recorded in `P3-MOTION-REFINEMENT-REVIEW.md`, but those results are not a build of these new changes.
- The QA migration helper parsed the exact pinned SQL and passed a synthetic in-memory all-or-nothing rollback/success test. Fake-CLI checks refused a non-QA name, identical production/QA host, and noninteractive apply before creating a token. It has **not** been tested against the owner's actual Turso database or backup.

## Historical release gates and remaining follow-up

The following observations were recorded before the owner chose a clean database; old-data migration and clone-rehearsal requirements do not apply to the new launch. Verification gaps still need to be reported honestly.

1. Run the unmodified default production build, real-browser tests, and full-page axe/AA contrast in normal and reduced motion against the final source. Check the full-card click target, keyboard focus and assistant activation on real layouts.
2. Verify the new deployment's runtime database identity and health; keep outbound notifications isolated during tests. The earlier protected preview returned health 503; its DB identity was not established. `/api/health` checks one table and does not identify the DB.
3. Do not run the old-data migration `0004` against an existing database for this fresh launch. The newly initialized database needs no old data.
4. Performance remains open. On the protected deployed preview, mobile Lighthouse reported **89 performance, 100 accessibility, 93 best practices, 69 SEO**, simulated LCP **3,039 ms**, TBT **261 ms** and CLS **0**. Accessibility 100 hid the separately reproduced serious accessible-name findings. Preview `noindex` caused the SEO finding, while the Vercel toolbar was blocked by CSP; validate the final production setup without weakening CSP. The LCP paragraph had 624 ms TTFB and 2,415 ms simulated render delay. The homepage currently awaits DB posts before rendering its hero; that is a possible critical-path delay, **not a proven explanation** of the measured render delay. Investigate streaming and scheduling with real measurements, preserving the approved entrance and unfiltered LCP test, and avoiding CLS/no-JavaScript or draft-content regressions.
5. The original legacy-inclusive initial-JS budget remains over target; the modern-only count was 169.76 KiB and all referenced JS 208.21 KiB gzipped. Verify the strict original budget rather than redefining it. Verify the approved motion at 60 fps on representative hardware and resolve the Desk endpoint's observed HTTP 525.
6. Revoke the GitHub and Vercel tokens previously exposed in chat after release or when work stops. Do not store or print them.
