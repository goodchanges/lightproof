# Task 11 — React Bits visual polish

## Summary

The landing page now has a full-width hero with a labelled illustration, a sensor link with a moving star, animated nonzero counters and verdict, a highlighted DEMO preview and three guide cards. The heading, explanation and actions are in the initial server HTML. Both route pages and `LiveStatus` stay server components.

The live board keeps its identity on updates. The polite live region announces the supply label, and the original timestamp and sensor count remain below the tiles. The evidence pack retains the static verdict. No measurement, API, storage, sensor, sharing, OG, refresh or evidence code changed.

[Desktop review](11-landing-1366.png) · [Mobile review](11-landing-375.png)

## Files created/changed

| Paths | Change |
| --- | --- |
| `src/components/reactbits/{Threads,SplitFlapText,ElectricBorder,StarBorder,SpotlightCard,CountUp}.tsx` | Added the six registry sources with the required client and attribution headers. |
| `src/components/landing/{HeroBackground,HeroBoard,PrimaryCta,CounterNumber,Spotlight,Reveal}.tsx`, `src/components/landing/useMedia.ts` | Added client components and media query subscriptions. |
| `src/components/feeder/{StatusBoard,VerdictNumber}.tsx` | Added the live display, pure face mapping and formatted verdict number. |
| `src/app/page.tsx`, `src/app/globals.css` | Integrated the hero and sections, reserved number widths, adjusted card padding and provided static styles for print and reduced motion. |
| `src/app/feeder/[slug]/page.tsx`, `src/components/feeder/{LiveStatus,VerdictCard}.tsx` | Integrated the board and opt-in animation. The default verdict stays static. |
| `src/components/SensorIllustration.tsx` | Removed after confirming no remaining imports. |
| `src/app/page.test.tsx`, `src/components/feeder/StatusBoard.test.ts`, `src/components/feeder/VerdictCard.test.tsx` | Covered server text, labels, links, precision, face mappings and the static verdict. |
| `package.json`, `package-lock.json`, `eslint.config.mjs` | Added Motion, locked its dependencies and scoped the lint exception to the vendor directory. |
| `THIRD_PARTY_NOTICES.md`, `README.md` | Included the full upstream licence, all six paths and source URLs, and the credit. |
| `docs/codex/reports/11-reactbits-polish.md`, `11-landing-1366.png`, `11-landing-375.png` in the same folder | Added this report and two review screenshots. |

## Commands run

| Command or check | Result |
| --- | --- |
| Node `fetch` of the six React Bits TS-TW registry entries and upstream `LICENSE.md` | Downloaded the requested sources and licence. A second fetch confirmed the six source files matched upstream after the required header and the complete notice matched the expected text. |
| `npm install "motion@^12.23.12" --no-fund --no-audit`, `npm ls motion --depth=0` | Passed. Motion 12.43.0 is the sole new direct dependency. npm reported peer warnings concerning the existing ESLint 10 setup. |
| `npm run typecheck` | Passed with all six vendor files included. Replaced the initial test regex flags unsupported by the project target. |
| `npm run lint` | Passed after the scoped vendor exception below. |
| `npm test` | All 128 tests passed across 23 files. The sensor-link test now checks the exact anchor label while allowing the decorative canvas. |
| `npm run build` | Passed on Next.js 16.5.1. Both routes remain dynamically server-rendered. |
| `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3179` with Playwright in Chrome | Production checks below. A second local run on port 3181 observed automatic refresh. Browser requests were restricted to local GETs. I submitted no forms, seeded no data and made no database writes. |
| `git diff --check` | Passed. Nothing staged or committed. |

## Manual check

Chrome with Playwright on Windows, device scale factor 1. The last four rows use print emulation. Board widths are measured in CSS pixels. Every tile fit the available space. Contrast columns give the lowest sampled ratios across hero text ranges on the darkest and lightest backgrounds behind each range.

| Page | Width (px) | Overflow (px) | Console errors | Tiles visible / board width (px) | Hero AA, dark / light |
| --- | ---: | ---: | ---: | --- | --- |
| `/` | 320 | 0 | 0 | 11/11 · 175.8 | Pass · 7.40:1 / 7.30:1 |
| `/` | 375 | 0 | 0 | 11/11 · 197.2 | Pass · 7.40:1 / 7.25:1 |
| `/` | 768 | 0 | 0 | 11/11 · 396.3 | Pass · 7.40:1 / 7.35:1 |
| `/` | 1366 | 0 | 0 | 11/11 · 403.1 | Pass · 7.40:1 / 7.35:1 |
| `/feeder/demo` | 320 | 0 | 0 | 10/10 · 170.9 | N/A |
| `/feeder/demo` | 375 | 0 | 0 | 10/10 · 182.6 | N/A |
| `/feeder/demo` | 768 | 0 | 0 | 10/10 · 272.3 | N/A |
| `/feeder/demo` | 1366 | 0 | 0 | 10/10 · 272.3 | N/A |
| `/feeder/other-field-test-outside-nigeria` | 320 | 0 | 0 | 10/10 · 170.9 | N/A |
| `/feeder/other-field-test-outside-nigeria` | 375 | 0 | 0 | 10/10 · 182.6 | N/A |
| `/feeder/other-field-test-outside-nigeria` | 768 | 0 | 0 | 10/10 · 272.3 | N/A |
| `/feeder/other-field-test-outside-nigeria` | 1366 | 0 | 0 | 10/10 · 272.3 | N/A |
| `/feeder/demo/evidence` | 320 | 0 | 0 | Static print, no board | N/A |
| `/feeder/demo/evidence` | 375 | 0 | 0 | Static print, no board | N/A |
| `/feeder/demo/evidence` | 768 | 0 | 0 | Static print, no board | N/A |
| `/feeder/demo/evidence` | 1366 | 0 | 0 | Static print, no board | N/A |

- **Hero readability.** For each width I recorded the computed text colours and text rectangles, hid the glyphs in a separate test and sampled the pixels behind each rectangle in three frames. The table uses relative luminance contrast rounded to two decimals. For the tile faces, #f4f4f5 on #17171c gives 16.25:1, and on the lighter #28282d it gives 13.35:1. Both review images use the unmodified page.
- **Layout and keyboard.** At 320 px the hero board occupied 175.8 of 248 available pixels. The live boards occupied 170.9 px. All visible screen links and buttons measured at least 44 × 44 px on the checked routes. Tabbing through the header and hero showed a 2 px mint outline with 3 px offset on both new links. The primary anchor measured 288 × 68 px at 320 and approximately 449 × 56 px at 1366. At 1366, holding back client scripts and releasing them left the measured widths, heights and left edges of the heading, links, tile board and number containers unchanged.
- **Data and print.** The snapshot showed 1 sensor, 1 feeder and 0.0 outage hours. Nonzero counters settled on their screen-reader values and zero stayed plain. The amber DEMO preview, demo feeder and static evidence verdict agreed at 13.7 h/day. The demo live label was Unknown and the field-test label was Light on during the matrix run. Both matched their tiles. I also observed a scheduled 30-second demo refresh complete with HTTP 200. The state stayed UNKNOWN and the board DOM element was the same before and after. Print emulation showed no count animation markup in the evidence pack at any width. Landing print hid decorative layers and showed the final numbers. The feeder print view hid the board and displayed its plain status label.
- **Reduced motion.** With Playwright `reducedMotion: 'reduce'`, both WebGL canvases were absent. The 11 tiles stayed on LIGHT ON through a full cycle interval, with no flip mutations. Sections were fully visible with no transforms and numbers were final, including the verdict below the fold. The star stayed in place. I also switched the setting while the page was open. The brightest star pixel stayed at the same coordinates during its initial fade-in and the settled canvas was byte-identical across samples. Motion resumed on switching back. The live fixture changed state without a flip.
- **No WebGL2.** Returning `null` from `getContext('webgl2')` intercepted both requests. The background and scrim, heading, paragraph, all five hero links, static frame and 11 tiles remained visible without errors or overflow.
- **Flip and cleanup.** An in-memory Playwright page mounted the real `StatusBoard` at 320 px. Mint LIGHT ON appeared immediately without a flip. A two-second timer changed the state to off. The same board element showed flipping tiles and settled on coral LIGHT GONE (#cb8a7c). The reduced-motion run reached the same result with zero flip mutations. Both temporary fixture pages were deleted by closing their contexts, with page closure verified. No fixture file, route or database change remains.

## JS size before/after

I used fresh production visits to `/` at 1366 px before and after the change. I collected the unique JavaScript chunks requested from `/_next/static/` through 2.2 seconds after load, font readiness and the preview arriving. I read the corresponding build files from `.next/static`, compressed each with Node’s default `gzipSync` and summed the byte counts.

| Build | Chunks | Raw bytes | Gzipped bytes |
| --- | ---: | ---: | ---: |
| Before | 7 | 467,933 | 140,924 |
| After | 9 | 672,889 | 211,969 |
| Increase | 2 | 204,956 | **71,045** |

The increase is 71.045 KB gzipped, below the 90 KB limit by 18,955 bytes.

## Deviations

- The original missing-DEMO test rejected every link to `/feeder/demo`. The required illustration always links there. The test now checks that the missing preview, its heading and its specific action stay absent. A separate assertion checks the illustration link.
- The original lint run flagged four `react-hooks/refs` errors inside Threads, ElectricBorder, StarBorder and SpotlightCard. As permitted, ESLint excludes only the new `src/components/reactbits/**` directory from the added sources. TypeScript still checks it. No project rule was relaxed elsewhere.

## Open questions / risks

- These are local production checks using Chrome and software WebGL at the requested viewport sizes. Frame rate, battery use and transfer time on physical low-end Android phones remain unmeasured.
- The timed fixture verifies a prop transition. No real outage was induced. The live page still uses its existing 30-second refresh, and current sensor states can change after the screenshots.
