# Review 06 — DEMO history and feeder list

**Verdict: PASS**

## Checked by Claude
- Read `history.ts`, `seed-demo.ts`, `summary.ts`, the `feeders.ts` additions, `/feeders` page and layout metadata.
  - Generator: seeded mulberry32, no clock or `Math.random`; 2 × 250–350 min or 3 × 170–230 min outages per day (8.3–11.7 h); per-sensor edges 1–3 min apart; last edge ≥ 30 min before `endMs`; partial-day outages kept whole or dropped.
  - Seed: verifies `slug = demo` **and** `is_demo = true` before any write; collects ids first, deletes readings before sensors, scopes sensor deletes to the DEMO feeder; token hashes from random bytes; prints counts only; errors are not echoed (no request details leak).
  - List: DEMO excluded at the query; counters over non-DEMO feeders; outage minutes = covered − on over the 7 complete days; sort per plan; filters by DisCo and normalised name key.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 82/82 ✅, build ✅ (`/feeders` dynamic).
- **Live database (run by Claude):** `npm run seed:demo -- --all` deleted the 9 old test readings on DEMO, created 3 seed sensors and inserted 6,819 simulated readings. The real field-test feeder was untouched (same reading count before and after).
- **Browser, production build, live data:**
  - `/feeder/demo`: "Promise broken — 13.7 h/day measured over 7 days (promise: 20)", "3 sensors · 100% of the time covered". Daily bars 13.8, 15.0, 13.5, 13.9, 14.1, 13.1, 12.6 → mean 13.71 ✓. Spot check Sun 13: outages 5 h 45 + 5 h 41 = 11 h 26 → 12 h 34 on = 12.6 h ✓. Live state "Unknown since 18:35" (seed stopped 20 min before run) ✓.
  - **On-camera flip rehearsal:** started a simulator sensor on DEMO, pressed Power off → DEMO page "Off since 18:41 WAT · 1 sensor online". The seed sensors did not out-vote it ✓. Re-seeded with `--all` afterwards to remove the rehearsal sensor.
  - `/feeders`: only "Field test (outside Nigeria)" (Not enough data, 1 sensor online); counters 1 · 1 · 0.0; `?q=demo` → no rows (DEMO never listed) ✓.
  - 375 px: no horizontal overflow on `/feeders` or `/feeder/demo`.

## Notes for Task 9 (design pass)
- A filtered search with no match shows "No feeders yet. Be the first to add a sensor." — better: "No feeders match your search." with the add-a-sensor link.
- Before filming: run `npm run seed:demo -- --all`, then start the camera sensor on `/sensor?demo=1`.
