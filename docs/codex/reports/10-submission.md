# Task 10 — Submission readiness

## Summary

Replaced the scaffold README, added the MIT license and captured five screenshots directly from the deployed app. Both review 09 fixes are in the local production build. The share text labels DEMO once and the card normalizes whitespace while keeping the fixed DEMO title together. Ordinary feeder names still wrap.

The deployed site passed all 24 route and viewport checks with the expected status codes and zero horizontal overflow. I inspected both printed pages. The only console errors were Chrome’s expected messages for the deliberate 404. No further defect surfaced.

## Files created/changed

| File | Change |
| --- | --- |
| `src/lib/share.ts` | Strip a leading DEMO label and dash only for DEMO share text. Normalize the name for the card before applying the existing font fallback. |
| `src/components/ShareCard.tsx` | Use the tested name helper with the feeder’s DEMO flag. |
| `src/lib/share.test.ts` | Cover both dash styles, mixed case, real names, internal labels, whitespace, accents and DEMO title spacing. |
| `README.md` | Pitch, features, screenshots, limitations, privacy, setup, structure, roadmap, team, credits and license. |
| `LICENSE` | MIT, 2026, Ayush Kumar Verma. |
| `docs/screenshots/landing.png` | 1366 × 768, 171,799 bytes |
| `docs/screenshots/feeder-demo.png` | 1366 × 768, 80,559 bytes |
| `docs/screenshots/feeder-demo-mobile.png` | 375 × 812, 51,232 bytes |
| `docs/screenshots/evidence-demo.png` | 1366 × 768, 70,228 bytes |
| `docs/screenshots/report-mobile.png` | 375 × 812, 37,243 bytes |
| `docs/codex/reports/10-submission.md` | This report. |

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- src/lib/share.test.ts` | Four failures before the initial changes. A further regression test reproduced the renderer spacing issue. All 12 focused tests passed after the fixes. |
| `node -` with Playwright and Chrome | Captured and inspected all five deployed PNGs. Verified dimensions, the 400 KB limit, README references, all 13 README sections and the MIT license text. |
| `node -` with Playwright, deployed routes and `page.pdf()` | Completed the 24 checks below and printed the deployed evidence pack. The QA sweep made 262 same-origin GETs including assets. No non-GET or off-site browser requests occurred. |
| `pdfinfo`, `pdftoppm -png -r 106`, `python -B -X utf8 -` with pypdf | Two A4 pages. Verified the watermark on both by text extraction and visual inspection. No printed controls or form fields. Temporary renders and PDF removed. |
| `node --import tsx --input-type=module -` | Rendered local card fixtures. Standard and irregular whitespace produced byte-identical images. |
| `npm run typecheck` | Passed, including Next.js route type generation. |
| `npm run lint` | Passed. |
| `npm test` | Passed all 121 tests in 21 files. |
| `npm run build` | Passed with Next.js 16.5.1. |
| `node -` with the local production build | Verified the corrected X intent and the 1200 × 630 DEMO image. Both routes returned 200. |
| `git diff --check`, `git status` | Checked whitespace and scope. The supply engine, numerical logic, packages and lockfile are unchanged. |

## QA table

[Deployed LightProof](https://lightproof-1imi.vercel.app) in Playwright with Chrome 159.0.8154.58. Fresh browser context, service workers disabled and only same-origin GETs allowed. Titles are the browser’s `document.title`, including Chrome’s titles for standalone PNGs. Overflow is the excess document width beyond the viewport.

| Route | Viewport | HTTP | Title | Console errors | Horizontal overflow |
| --- | --- | --- | --- | --- | --- |
| `/` | 375 × 812 | 200 | LightProof | 0 | 0 px |
| `/feeders` | 375 × 812 | 200 | Feeders \| LightProof | 0 | 0 px |
| `/feeders?q=demo` | 375 × 812 | 200 | Feeders \| LightProof | 0 | 0 px |
| `/feeder/demo` | 375 × 812 | 200 | DEMO — LightProof test feeder \| LightProof | 0 | 0 px |
| `/feeder/demo/evidence` | 375 × 812 | 200 | Evidence pack — DEMO — LightProof test feeder | 0 | 0 px |
| `/feeder/other-field-test-outside-nigeria` | 375 × 812 | 200 | Field test (outside Nigeria) \| LightProof | 0 | 0 px |
| `/report` | 375 × 812 | 200 | Report power \| LightProof | 0 | 0 px |
| `/sensor` | 375 × 812 | 200 | Sensor \| LightProof | 0 | 0 px |
| `/sensor?demo=1` | 375 × 812 | 200 | Sensor \| LightProof | 0 | 0 px |
| `/task10-unknown-page` | 375 × 812 | 404 | LightProof | 1 (expected 404) | 0 px |
| `/opengraph-image` | 375 × 812 | 200 | opengraph-image (1200×630) | 0 | 0 px |
| `/feeder/demo/opengraph-image` | 375 × 812 | 200 | opengraph-image (1200×630) | 0 | 0 px |
| `/` | 1366 × 768 | 200 | LightProof | 0 | 0 px |
| `/feeders` | 1366 × 768 | 200 | Feeders \| LightProof | 0 | 0 px |
| `/feeders?q=demo` | 1366 × 768 | 200 | Feeders \| LightProof | 0 | 0 px |
| `/feeder/demo` | 1366 × 768 | 200 | DEMO — LightProof test feeder \| LightProof | 0 | 0 px |
| `/feeder/demo/evidence` | 1366 × 768 | 200 | Evidence pack — DEMO — LightProof test feeder | 0 | 0 px |
| `/feeder/other-field-test-outside-nigeria` | 1366 × 768 | 200 | Field test (outside Nigeria) \| LightProof | 0 | 0 px |
| `/report` | 1366 × 768 | 200 | Report power \| LightProof | 0 | 0 px |
| `/sensor` | 1366 × 768 | 200 | Sensor \| LightProof | 0 | 0 px |
| `/sensor?demo=1` | 1366 × 768 | 200 | Sensor \| LightProof | 0 | 0 px |
| `/task10-unknown-page` | 1366 × 768 | 404 | LightProof | 1 (expected 404) | 0 px |
| `/opengraph-image` | 1366 × 768 | 200 | opengraph-image (1200×630) | 0 | 0 px |
| `/feeder/demo/opengraph-image` | 1366 × 768 | 200 | opengraph-image (1200×630) | 0 | 0 px |

The unknown URL showed “We couldn't find that page.” Chrome logged the expected failed resource for the 404 document at each width. No JavaScript exceptions or failed network connections occurred.

**DEMO exclusion.** Both widths showed one directory row, “Field test (outside Nigeria)”, and no DEMO link. The filtered search returned “No feeders match your search.” The directory and landing counters agreed on 1 sensor online, 1 feeder tracked and 0.0 hours of outages logged this week. The separate DEMO preview showed 3 sensors and 13.7 h/day over 7 days with 100% coverage. I also checked that the shared directory loader filters `is_demo = false` before computing all three counters.

**Sharing.** Both deployed widths supplied the same absolute [DEMO og:image URL](https://lightproof-1imi.vercel.app/feeder/demo/opengraph-image?39634d3ff3096b51). Both image routes returned 1200 × 630 PNGs. The deployed X draft still began “DEMO: DEMO — LightProof test feeder”. The local production build now gives

> DEMO: LightProof test feeder (Other) is Band A: promised at least 20 h of light a day, measured 13.7 h/day over 7 days. Independent proof by LightProof.

The deployed card had a 34 px gap after “LightProof” even with single-space input. Collapsing repeated whitespace alone reproduced the gap. The fixed DEMO title now uses single nonbreaking spaces. The same gap measured 18 px in the local build. No changes were made to the figures or card design.

**Evidence pack.** At both widths, print emulation showed a white background, a visible warning and zero visible navigation links, inputs or buttons. The desktop PDF contained all seven daily rows and 15 outage rows on page one, then the methodology, limitations and complaint letter on page two. Both pages carried the diagonal “DEMO DATA — NOT A REAL FEEDER” watermark. No rows or letter text were clipped.

## Deviations from the plan

The requested Node 20+ baseline is insufficient for all locked packages. Next.js supports Node 20.9+, the Supabase client requires Node 22+, and ESLint requires 22.13+ on the 22.x line. The README retains the Next.js baseline and recommends Node 24 or Node 22.13+ on the 22.x line. Local checks used Node 25.2.1 and npm 11.6.2.

## Open questions / risks

- The deployed site and screenshots reflect the version available during read-only QA. The two local share fixes have not been deployed. No post was sent to X.
- The browser checks used desktop Chrome at two viewport sizes. They did not exercise physical device power changes or write paths. No sensors were started, no reports were submitted, no seed command was run and no database writes were made.
- The design spec names NERC but provides no source URLs. The README credits NERC without adding external links.
