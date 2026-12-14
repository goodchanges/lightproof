# Task 06 — DEMO history and feeder list

## Summary

Added deterministic DEMO history, a guarded seed command, the dynamic `/feeders` page and the LightProof root metadata. The supply engine is unchanged.

Each full Lagos day has two or three simulated outages totalling 8–12 hours. Five-minute heartbeats and staggered change events follow each sensor's state. The generator shortens or omits an outage on a partial day to preserve at least 30 minutes of light before the exclusive cutoff. For filming, the seed stops 20 minutes before the present so a single live sensor can determine the current state.

The script verifies the `demo` slug and `is_demo` flag before any mutation. By default it targets only `demo-seed` sensors on that feeder. The explicit `--all` option targets every sensor on that feeder. It deletes readings before sensors, creates three synthetic sensors and inserts simulated readings in batches of 500. **The seed command was not run. No database writes were made.**

The list and counters share a request-scoped snapshot. The server excludes DEMO before loading readings, computes the seven complete days with the existing engine, and applies DisCo and normalized name filters to the sorted rows. The counters remain global. Tracked feeders include those with registered but silent sensors. Outage hours are rounded once after summing covered off-minutes.

## Files created/changed

| File | Change |
| --- | --- |
| `src/lib/demo/history.ts` | Added the generator and pure insert-row mapper. |
| `src/lib/demo/history.test.ts` | Added six tests for history, timing, the live flip and row mapping. |
| `scripts/seed-demo.ts` | Added the DEMO-only seed script. |
| `package.json` | Added the `seed:demo` npm script. |
| `src/lib/feeders/summary.ts` | Added the summary type and shortfall sort. |
| `src/lib/feeders/summary.test.ts` | Added two sort tests, including ties and insufficient verdicts. |
| `src/lib/server/feeders.ts` | Added paginated directory loading, summaries, filters and counters. |
| `src/app/feeders/page.tsx` | Added the GET form, responsive list, badges, counters and empty state. |
| `src/app/layout.tsx` | Replaced the scaffold metadata with the requested title and description. |
| `docs/codex/reports/06-demo-and-list.md` | Added this report. |

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- src/lib/demo/history.test.ts src/lib/feeders/summary.test.ts` | Before implementation, both suites failed at import because the modules did not exist. After implementation, all 8 tests passed. |
| `npm run typecheck` | Passed, including route type generation. |
| `npm run lint` | Initially flagged `Date.now()` during render. Passed after moving the clock to a request-scoped helper. |
| `npm test` | All 82 tests in 15 files passed. |
| `npm run build` | Passed. Next marked `/feeders` as dynamic. |
| `node --import tsx --input-type=module -` | An in-memory sweep checked all 1,440 cutoff times at one-minute intervals across a Lagos New Year boundary. All 49 sampled engine evaluations had seven sufficient days, a broken Band A verdict, no online synthetic sensors and no quiet-while-off markers. Simulated averages ranged from 13.19 to 14.54 h/day. |
| `node --conditions=react-server --import tsx --input-type=module -` | A local GET stub verified DEMO exclusion, paginated readings, silent and sensorless feeders, exclusion of today, aggregate rounding, shortfalls and combined filters. |
| `node node_modules/next/dist/bin/next start --hostname localhost --port 3000` and Playwright with Chrome | Passed the browser checks below. The first test selector timed out on the wrapped dropdown label. Selecting the combobox by accessible name worked. The temporary server was stopped and port 3000 was clear. |
| `git diff --check`, `git diff --cached --quiet`, `git status --short --branch --untracked-files=all` | No whitespace errors, staged changes or unrelated files. Git printed Windows line-ending warnings. |

## Manual check

Opened [the feeder list](http://localhost:3000/feeders) in Chrome against the production build. The page returned HTTP 200 and showed only **Field test (outside Nigeria)**, DisCo Other, Band A, a 20 h/day promise, an em dash for measured hours and a grey “Not enough data” badge. At check time the counters read 1 sensor online, 1 feeder tracked and 0.0 hours of outages recorded this week. This was the field test outside Nigeria. No DEMO row or link appeared.

- **375 px** — The name search sat above the DisCo selector and Search button. The feeder appeared as a stacked card with labelled values. The page width was 375 px and the list had no horizontal overflow.
- **1366 px** — The form fit on one line and all seven table columns were visible. The page width was 1366 px and the table had no horizontal overflow.
- **Filters** — All DisCos was the default. Other kept the row and AEDC returned none. The combined Other and `Fíeld--TEST` query matched the field test, as did `outside nigeria`. An unmatched name showed “No feeders yet. Be the first to add a sensor.” with the link to `/sensor`. Clear filters restored the default list.
- **Metadata and privacy** — Verified the page title, inherited description and field-test link. The initial HTML scan found no sensor identifiers, UUIDs, user agent fields, key markers, token hashes or DEMO link. Chrome reported no page errors.

## Deviations from the plan

The named Superpowers workflows were unavailable locally. I followed the numbered steps directly and used independent read-only reviews of the generator, seed script and list. The socket-off demo script is in §11 of the current design document, immediately after the §10 schedule. I read both. No functional requirements were skipped.

## Open questions / risks

- Live seeding and the physical socket flip remain unverified, as required for this handoff. The unit test verifies the flip with a simulated live reading after the synthetic votes expire.
- The seed uses separate Supabase requests. An interrupted run can leave a partial DEMO history. The default rerun replaces the seed-owned rows. The `--all` option also removes manually registered DEMO sensors.
- The live field test had insufficient history. The other verdicts and aggregate edge cases were checked with local fixtures. Performance at large feeder counts remains unmeasured.
