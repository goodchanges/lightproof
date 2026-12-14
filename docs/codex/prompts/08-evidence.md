# Codex Task 08 — Evidence pack (+ one fix from review 07)

You are implementing **Task 8** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–7 are done, reviewed and committed. Do not change `src/lib/supply/engine.ts`.

This page is what a frustrated customer prints and takes to their DisCo. Every number must match the feeder page, and the letter must never claim anything that could be wrong.

## Read first
1. `AGENTS.md` (Next.js 16.5 — read the relevant guide in `node_modules/next/dist/docs/` before writing the page).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — **§3.6**, §3.8 (DEMO watermark), **§4.6**, **§7**, §4.4.
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — Global Constraints, **Task 8**.
4. `docs/codex/reviews/07-reports.md` (the fix below).
5. Reuse: `loadFeederView` (`src/lib/server/feeders.ts`), `formatHours`, `formatDuration`, `lagosClock`, `lagosDateString`, `discoName`, `BAND_MINIMUM_HOURS`, `DEMO_BANNER`, the feeder page's components and visual style.

## Step 0 — fix from review 07 (do this first)
In `src/lib/server/reports.ts` `insertReport`: base the cooldown on the **`at`** column (written from the server's `nowMs`), not `received_at` (database clock): filter `at ≥ nowMs − REPORT_COOLDOWN_MS`, order by `at` descending, and compute the remaining time from `at`. Clamp the Retry-After seconds to `1…600` (`REPORT_COOLDOWN_MS / 1000`). Extend `src/lib/server/reports.test.ts`: a report whose `at` is exactly 10 min old is still in cooldown; `Retry-After` is never above 600 even if the stored time is slightly in the future.

## Task 8 as written in the plan, with these pinned details

### A. `src/lib/letter.ts` — `buildComplaintLetter(input)` (signature in the plan)
- Pure, no I/O, no dates from the clock (everything comes from `input`).
- Template only (no AI). Content per spec §4.6, plain and polite, addressed "To: Customer Care, {discoName}". Subject like "Complaint: {feederName} feeder below Band {band} minimum supply".
- Must state: the band and its minimum ("at least **{bandMinimum} hours** of supply per day"), the measured average ("**{formatHours(avg)} hours** per day"), over "**{sufficientDays} days**" between `fromDate` and `toDate`, the method (independent device sensors; "{sensorCount} sensor(s)"; "{coveragePct}% of the time covered"), and requests: investigation, supply that meets the band, **reclassification** of the feeder if the minimum is not met, and any **compensation** due under NERC rules; closes with intent to escalate to the **NERC Forum Office** if unresolved; ends with exactly: "These measurements are independent evidence, not an official meter record."
- Must **not** contain order numbers, deadlines or amounts: no `/NERC\/\d{4}/`, no `/₦|N\d/`, no `/within \d+ (days|hours)/`.
- Customer block (name, account/meter number, address, phone, date): an empty or whitespace field renders as `________` — never "undefined", "null" or an empty gap.
- Tests (`src/lib/letter.test.ts`), exactly the plan's list: for Band A, average 11.44, 5 days → contains "20 hours", "11.4 hours", "5 days", "reclassif", "compensation", "NERC Forum Office", and the disclaimer sentence; does not match the three forbidden patterns; empty customer fields → `________` and no "undefined". Add: Band C → "12 hours"; singular "1 sensor" vs "3 sensors".

### B. Page `src/app/feeder/[slug]/evidence/page.tsx`
- `force-dynamic`; `notFound()` for unknown slugs; title "Evidence pack — {feeder name}". Use `loadFeederView(slug, Date.now())` once per request (`cache()` as on the feeder page) so the numbers are identical to the feeder page.
- Period: the **last 7 complete Lagos days** (`supply.days`), shown as "Mon 07 Dec – Sun 13 Dec 2026" style.
- Sections, in order:
  1. Header: "Evidence pack", feeder name, DisCo, band and promise line, period, "Generated {date} {HH:MM} WAT", and the feeder URL as text (`${NEXT_PUBLIC_SITE_URL || request origin}/feeder/{slug}`; get the origin from `headers()` if the env var is empty).
  2. Summary: verdict sentence (same wording as the feeder page's VerdictCard), confidence line (sensors · coverage %).
  3. Daily table: date, measured hours (one decimal or "not enough data"), coverage %, promise.
  4. Outage log for the 7 complete days only (start, end, duration; "about" for uncertain edges; neighbour count when > 0). "No outages recorded in this period." when empty.
  5. Methodology and limitations: one short paragraph on how it is measured (devices on charge sense grid power; minute-by-minute; majority across sensors; days need 80% coverage; quiet time is left out) plus the four §7 limitation bullets.
  6. Customer details: `EvidenceForm` (client component) with the five optional fields (full name, account/meter number, address, phone, date). **No `<form>` submit, no fetch, no storage, no URL params** — values live only in React state and are passed into the letter rendered on the same client component. Show a note: "These details stay in your browser. They are never sent to LightProof."
  7. Complaint letter: rendered **only** when `verdict.kind === 'broken'` (built with `buildComplaintLetter` in the client component, so the personal fields fill in live). For `kept`: "The measured supply meets the Band {band} promise, so no complaint letter is offered." For `insufficient`: "There isn't enough data yet for a verdict ({n} of 3 full days), so no complaint letter is offered."
- **Download PDF** button → `window.print()`; plus "Copy letter" (clipboard, broken only).
- Print CSS (`@media print`): white background, black text, no dark theme; hide buttons, inputs' borders (print the typed values, show `________` for empty ones), navigation and auto-refresh; avoid breaking table rows across pages; A4-friendly margins. Do **not** include `AutoRefresh` on this page.
- **DEMO:** on screen show the `DemoBanner`; when printing show a diagonal, light-grey "DEMO DATA — NOT A REAL FEEDER" watermark on **every** printed page (a `position: fixed` element inside `@media print` repeats on each page in Chrome).
- Link back to the feeder page. Same dark style as the feeder page on screen; readable at 375 px.

## Manual check
You may run the app locally, but **never open, print or copy `.env.local`** and do not write to the database. Open `/feeder/demo/evidence` (DEMO has a seeded broken week): check the numbers match `/feeder/demo`, type customer details and see them fill the letter, check Chrome's print preview (or `page.pdf()` in Playwright) for white background, hidden controls and the DEMO watermark on every page. Open `/feeder/other-field-test-outside-nigeria/evidence` (not enough data → no letter, explanation shown). Check 375 px and 1366 px. Record what you saw.

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass, and every test named above exists and passes.

## Report
Create `docs/codex/reports/08-evidence.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check**, **Deviations from the plan** ("None" if none), **Open questions / risks**.
