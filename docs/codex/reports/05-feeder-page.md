# Task 05 — Feeder page

## Summary

Implemented the dynamic `/feeder/[slug]` page. Metadata and rendering share one request-scoped snapshot. The loader reads the seven complete Lagos days plus today, with the engine's stale-reading allowance before the window. It pages through sensor IDs and readings, checks band disagreements and passes the mapped readings to the unchanged `computeSupply`. A failed read stops the calculation.

The page shows the live state, verdict, coverage, seven-day SVG chart, two daily timelines and newest outages first. Only the refresh timer needs client logic. Quiet markers use timestamps alone. The DEMO warning is conditional on the feeder flag.

## Files created/changed

- Modified `src/lib/server/feeders.ts`
- Created `src/lib/server/feeders.test.ts`
- Created `src/app/feeder/[slug]/page.tsx`
- Created `src/components/feeder/LiveStatus.tsx`
- Created `src/components/feeder/VerdictCard.tsx`
- Created `src/components/feeder/DayChart.tsx`
- Created `src/components/feeder/Timeline.tsx`
- Created `src/components/feeder/OutageLog.tsx`
- Created `src/components/feeder/AutoRefresh.tsx`
- Created `src/components/feeder/DemoBanner.tsx`
- Created `docs/codex/reports/05-feeder-page.md`

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- feeders` before implementation | All 3 tests failed as expected because `loadFeederReadings` was missing. |
| `npm test -- feeders` after implementation | All 3 passed. The 2,345-row test verified every row and the inclusive ranges 0–999, 1,000–1,999 and 2,000–2,999. The other tests cover an exact page boundary and a later page failure. |
| `npm run typecheck` | Passed, including Next route type generation. |
| `npm run lint` | Passed. |
| `npm test` | Passed all 74 tests across 13 files. |
| `npm run build` | Passed. Next classified `/feeder/[slug]` as dynamic. |
| `node --conditions=react-server --import tsx --input-type=module -` | Passed an in-memory Supabase query check covering unknown slugs, no sensors, band disagreement, the Lagos midnight lookback, pagination and mapping. A separate case merged 2,355 readings from 1,001 mock sensors in ID order. |
| `node --import tsx --input-type=module -` | Passed local rendering checks for kept and broken promises, confidence, mismatch, live status, 0 and 24 hours, empty and ongoing outages, uncertain edges, midnight, timeline runs and quiet markers. |
| `node node_modules/next/dist/bin/next start --hostname localhost --port 3000` and Playwright with Chrome | Passed the checks below. Stopped the temporary server and verified the port was clear. |
| `git diff --check`, `git diff --cached --quiet`, `git status --short --branch --untracked-files=all` | No whitespace errors, staged changes or unrelated files. Git warned about LF to CRLF conversion on Windows. |

All four required checks passed again after layout refinements. The in-memory checks and browser scripts ran from standard input. The temporary preview script needed fixes for a duplicate import, creation of the second browser tab and the fixture HTML. I reran it with the SVG, UTF-8 encoding and the route’s dark wrapper.

## Manual check

Opened [the DEMO feeder](http://localhost:3000/feeder/demo) in Chrome against the local production build. It returned HTTP 200. The title included the feeder name. The page displayed the demo banner, Other, the Band A promise of 20 h/day and Unknown since 17:55 WAT with 0 sensors online.

- **375 px** — The verdict came first in a single column. The seven hatched days and dashed 20 h line fit across the screen. The current day showed five runs with a blank future portion. Yesterday was one full-width unknown run. The action labels fit, and there was no horizontal page overflow.
- **1366 px** — The verdict and chart sat side by side, with the timeline and outage log below. The log showed one 26-minute outage on Mon 14, from about 15:01 to about 15:27 WAT. The quiet marker showed the battery explanation on keyboard focus. There was no horizontal overflow.
- **Both widths** — The verdict was “Not enough data yet” with 0 sufficient days and 0% coverage over the complete days. The chart's accessible label described each of the seven dates. The links pointed to `#`, `/feeder/demo/evidence` and `/sensor`. [An unknown slug](http://localhost:3000/feeder/unknown-task5-4fd8527) returned HTTP 404 at both widths.
- **Refresh and privacy** — Observed an automatic HTTP 200 refresh after 30 seconds. A scan of the initial HTML and refreshed server component payload found no UUIDs, sensor ID fields, user agent fields, key markers or token hashes. Chrome reported no page errors.

A separate 375 px fixture showed the broken verdict, five measured bars (including 0.0 and 24.0 h), two hatched days, a band mismatch, and a scrollable 17-row log with an ongoing outage. The table fit without horizontal scrolling. These values were synthetic.

## Deviations from the plan

The named Superpowers workflows were unavailable locally. I followed Task 5's numbered steps directly and used an independent read-only review of the loaders and tests. No functional requirements were skipped.

## Open questions / risks

- The DEMO history was sparse. Kept and broken verdicts were verified using local fixtures. No data was seeded and no database writes were made.
- The evidence link targets Task 8. Share on X retains the requested `#` placeholder for Task 9.
- The default loader splits large sensor ID lists into groups of 100 to bound request URL length, then restores global reading ID order. The large-data checks used mock responses. Production performance with a large feeder remains unmeasured.
