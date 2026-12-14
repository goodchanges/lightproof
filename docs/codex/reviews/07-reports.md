# Review 07 — Manual reports

**Verdict: PASS with one fix (applied in prompt 08, Step 0)**

## Checked by Claude
- Read `supply/reports.ts`, `server/reports.ts`, `api/reports/route.ts`, `ReportForm.tsx`, the `FeederPicker`, `feeders.ts`, `Timeline` and `OutageLog` changes.
  - Matching: `off` reports vs `startMs`, `on` reports vs `endMs`, inclusive ±15 min; ongoing outages count start reports only.
  - Report time is server time; `loadReports` selects only `state, at` and paginates; the device key is never returned or logged.
  - Neighbour counts are attached after `computeSupply`, so reports cannot change hours, verdicts or outages.
  - The form is disabled until a feeder is chosen; one in-flight request at a time; feeder and device key remembered.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 97/97 ✅, build ✅.
- **Live API against the real database:** 201 first report on DEMO; 429 on a repeat within 10 min; 404 unknown feeder; 400 for bad state, non-uuid key and non-JSON; `Cache-Control: no-store` on all.
- **Browser, production build:** picked Other → "Field test (outside Nigeria)", **Light don come** → "Thanks — reported at 19:02 WAT. See your feeder →"; **Light don go** straight after → "Try again in 10 min". Reload kept the feeder. Marker "Neighbour reported light on at 19:02 WAT" on the field-test page and "…light off at 19:01 WAT" on DEMO; DEMO verdict unchanged.
- Cleaned up: deleted both test reports (reports table empty again).

## Fix required (prompt 08, Step 0)
- **Cooldown uses two clocks.** The check filters and computes `Retry-After` from `received_at` (database clock, `default now()`) but compares it with `nowMs` (app server clock). Live, the first 429 returned `Retry-After: 601` — more than the 600 s cooldown — which the form would show as "Try again in **11** min". Use the `at` column (written with the server's `nowMs`) for both the filter and the remaining time, and clamp `Retry-After` to `1…600`. Add a test that a report exactly 10 min old is still in cooldown and that `Retry-After` never exceeds 600.

## Accepted
- Cooldown check and insert are two requests (a rare double report from two tabs is harmless — reports never affect numbers).
