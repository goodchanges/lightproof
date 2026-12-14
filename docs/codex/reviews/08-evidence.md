# Review 08 — Evidence pack and report cooldown

**Verdict: PASS** (three small wording fixes carried into prompt 09, Step 0)

## Checked by Claude
- Read the cooldown diff, `letter.ts`, `EvidenceForm.tsx`, the evidence page and its print CSS.
  - Cooldown now uses `at` (server clock) for the filter, ordering and remaining time; clamped to 1…600 s.
  - Letter: fixed template, no clock, states band minimum, measured average, days, method, sensors, coverage; asks for investigation, reclassification and compensation due under NERC rules; NERC Forum Office escalation; disclaimer last. No order numbers, deadlines or amounts.
  - Personal fields live only in React state (no form submit, fetch, storage or URL).
  - Same `loadFeederView` as the feeder page, one cached snapshot per request; outages limited to the 7 complete days, a cross-midnight outage clipped at the period end.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 103/103 ✅, build ✅.
- **Live cooldown** (real database): 201, then 429 with `Retry-After: 595`, then `592` — never above 600 ✅. Test report deleted (reports table empty).
- **Printed to PDF** with headless Edge from the production build against live data:
  - `/feeder/demo/evidence`: 2 A4 pages, white background, no controls, diagonal "DEMO DATA — NOT A REAL FEEDER" watermark on both pages. Summary "Promise broken — 13.7 h/day measured over 7 days (promise: 20)", daily table 13.8/15.0/13.5/13.9/14.1/13.1/12.6 and all 15 outages identical to the feeder page. Letter with `________` blanks.
  - `/feeder/other-field-test-outside-nigeria/evidence`: 1 page, "Not enough data yet", printed blanks, "There isn't enough data yet for a verdict (0 of 3 full days), so no complaint letter is offered." No watermark ✅.
- Browser at 375 px: typing a name filled the letter live; nothing written to localStorage; URL unchanged; no horizontal overflow.

## Small fixes for prompt 09 (Step 0)
1. The letter has no sign-off. Add "Yours faithfully," and the customer's name (or `________`) before the disclaimer.
2. For DisCo `OTHER` the letter reads "To: Customer Care, Other". Use "To: Customer Care, your electricity distribution company" when the DisCo is `OTHER`.
3. `/feeders` with a search that matches nothing says "No feeders yet…". When a filter is active, say "No feeders match your search." (keep the add-a-sensor link).
