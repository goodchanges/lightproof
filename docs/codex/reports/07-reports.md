# Task 07 — Manual reports

## Summary

Added [the reporting page](http://localhost:3000/report), the reports API and neighbour confirmations on feeder pages. The form accepts an existing feeder, remembers it on the device and reuses one anonymous UUID. When storage is blocked, the form keeps the active choice and key in memory.

The API validates JSON, uses server time, allows DEMO and checks the latest receipt for that feeder and device. Every POST response sets `Cache-Control: no-store`. The success response carries the server time in the Date header. The public loader selects only state and time.

The sensor engine runs on readings alone. A separate step adds counts to copies of the resulting outages. An off report matches a start and an on report matches a known end, each within an inclusive 15-minute window. Ongoing outages have no end to match.

## Files created/changed

| File | Change |
| --- | --- |
| `src/lib/supply/reports.ts` | Added public report types and the pure matching function. |
| `src/lib/supply/reports.test.ts` | Added all six requested matching tests. |
| `src/lib/readings/schema.ts` | Added the trimmed report schema and input type. |
| `src/lib/readings/schema.test.ts` | Added validation and slug-length cases. |
| `src/lib/server/pagination.ts` | Moved the existing 1,000-row helper into a shared server module. |
| `src/lib/server/reports.ts` | Added the server-time insert, cooldown lookup and paginated report reader. |
| `src/lib/server/reports.test.ts` | Added five regression cases using a mock Supabase transport. |
| `src/lib/server/feeders.ts` | Loaded reports alongside readings and added reports and annotated outages to the existing view. |
| `src/app/api/reports/route.ts` | Added the POST handler, uncached responses and retry timing. |
| `src/app/report/page.tsx` | Added the responsive report page. |
| `src/components/report/ReportForm.tsx` | Added selection, storage fallback, submission controls and status messages. |
| `src/components/FeederPicker.tsx` | Used the matched feeder name and added the sensor link in existing-feeder mode. |
| `src/app/feeder/[slug]/page.tsx` | Passed public reports and annotated outages to the display components. |
| `src/components/feeder/Timeline.tsx` | Added keyboard-accessible coral and mint triangles alongside the amber quiet markers. |
| `src/components/feeder/OutageLog.tsx` | Added singular and plural confirmations below matching rows. |
| `docs/codex/reports/07-reports.md` | Added this report. |

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- src/lib/supply/reports.test.ts src/lib/readings/schema.test.ts` | Before implementation the reports module was missing and all four new schema tests failed. After implementation 22 tests passed. |
| `npm run lint -- src/components/report/ReportForm.tsx src/app/report/page.tsx src/components/FeederPicker.tsx` | Initially flagged state restoration in an effect and the fallback clock. Switched to a storage subscription and a separate response-time helper. Full lint then passed. |
| `npm run typecheck` | Passed, including Next route type generation. |
| `npm run lint` | Passed. |
| `npm test` | All 97 tests in 17 files passed. |
| `npm run build` | Passed. Next built `/report` as a static page with a client form and `/api/reports` and `/feeder/[slug]` as dynamic routes. |
| `node --conditions=react-server --import tsx --input-type=module -` | The real POST handler with an in-memory transport passed invalid JSON/body, DEMO, 201/400/404/429/500, no-store, server time, device and feeder scope, latest-receipt ordering, 600/61/1-second retry delays, expiry 1 ms beyond the cutoff, and privacy checks. Loaded 2,345 reports in three pages, rejected a failed page and confirmed unchanged supply. |
| `node node_modules/next/dist/bin/next start --hostname localhost --port 3000` with Playwright and Chrome | Passed the intercepted form checks and local feeder fixture checks below. Stopped the temporary servers and verified port 3000 was clear. |
| `git diff --check`, `git diff --cached --quiet`, `git status --short --branch --untracked-files=all` | No whitespace errors or staged changes. Git printed Windows line-ending warnings. The engine was unchanged. |

## Manual check

All submissions were intercepted in Chrome. The feeder page used an isolated local GET-only fixture. No live report was posted and no database writes were made.

- At **375 px**, the buttons stacked at 343 × 80 px each. At **1366 px**, the buttons sat side by side at 376 × 112 px each. Neither page overflowed horizontally.
- The picker required a DisCo and an existing feeder. An unmatched name showed the requested link to `/sensor`. Typing “Oak” and continuing to “Oak Road” selected the longer match. Reload restored the DisCo, feeder and same device key.
- Both actions sent the correct state once. During a delayed request both buttons stayed disabled and extra clicks produced no additional request. Blocking local storage still allowed the full sequence with one in-memory key.
- An intercepted 201 showed “Thanks — reported at 21:04 WAT.” and the correct feeder link. A 429 with 61 seconds remaining showed 2 min. Network failure and 500 gave the connection message. A 404 cleared the saved feeder and reopened the picker with the requested message.
- The fixture showed six markers across today and yesterday. A report at 00:00 WAT appeared today and an older report was excluded. The coral down and mint up triangles showed their WAT labels on keyboard focus. An amber quiet marker remained distinct at the same time as a report.
- The four outage rows showed one, zero, one and two confirmations respectively, with no text for zero. Comparing the same fixture before and after reports showed identical live status, verdict, daily hours, timeline runs, outage timestamps and durations. No device key or sensor ID appeared in the rendered fixture.

## Deviations from the plan

The plan's named Superpowers workflows were unavailable locally. I followed the numbered steps directly and used an independent read-only review of the requirements and edge cases to design the checks. A second review of the final code did not return findings before I stopped it. The two-argument `insertReport` call and string return values remain available. An optional callback passes retry seconds to the route from the same lookup. Moving `allPages` into a shared server module avoids a circular import between the two loaders.

## Open questions / risks

- The live database test remains for Claude after review. Verification here used only local fixtures and intercepted submissions.
- The cooldown check and insert are separate database requests. The form blocks duplicate submissions while sending, but simultaneous requests from separate tabs or server instances could both pass the check. Strict cross-instance enforcement would require an atomic database operation.
- With storage blocked, a full reload loses the in-memory key and feeder choice.
