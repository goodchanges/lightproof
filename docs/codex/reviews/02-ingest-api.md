# Review 02 — Review fixes + ingest API

**Verdict: PASS**

## Checked by Claude
- Read all new and changed code: `next.config.ts`, `feederName.ts`, `constants.ts`, `readings/schema.ts`, `readings/accept.ts`, `server/tokens.ts`, `server/sensors.ts`, `server/feeders.ts`, the three route handlers.
- Review 01 follow-ups done: Cache Components and Partial Prefetching removed; accent folding (`'Ọ̀bá Road'` → `oba road`).
- Local checks: typecheck ✅, lint ✅, tests 34/34 ✅, build ✅ (all three API routes dynamic).
- **Live test against the real Supabase project** (production build on localhost, 20 checks, all PASS):
  registration (201), second host joins the same feeder via name normalisation, first band kept, second host's `claimed_band` stored, DEMO registration, invalid and reserved-name registrations → 400;
  valid readings accepted; re-send → duplicates; mixed batch → 2 accepted / 4 rejected (simulated-on-real, future, pause-with-state, garbage); wrong/missing token → 401; empty batch → 400; simulated reading accepted on DEMO;
  DB holds exactly the accepted rows; token stored only as a SHA-256 hash; `last_seen_at` updated;
  search finds the feeder, never returns DEMO, bad DisCo → 400.
  All test rows were deleted afterwards; the DEMO feeder remains.

## Accepted deviations
- Rejecting names that normalise to empty and the reserved DEMO name under `OTHER` — good.
- `clientSeq` limited to positive int32 — matches the `int` column.

## Notes for later tasks
- Errors are swallowed into generic 500s with no logging. Acceptable for now; Task 10 QA may add `console.error` without secrets if debugging on Vercel is needed.
