# Review 04 — Supply engine

**Verdict: PASS**

## Checked by Claude
- Read `types.ts`, `testHelpers.ts`, `engine.ts` line by line against spec §4.4 and the plan's pinned decisions:
  minute evaluated at its start; `t − atMs ≤ 15 min` inclusive; ties by `seq`; `pause` → unknown; blip filter only for 1-minute off runs with `on` on both sides (current-minute sample used as right neighbour, live sample excluded); majority with tie → unknown; coverage ≥ 0.8; verdict over 7 complete days needs ≥ 3 sufficient days; today partial and excluded; outages joined across midnight, `endMs: null` when reaching the last elapsed minute; readings after `nowMs` ignored; readings down to 15 min before the window used.
- Pure: no `Date.now()`, no server imports.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 71/71 ✅, build ✅.
- **Independent hand-calculated cases** (my own temporary test file, 7/7 PASS, then deleted):
  A. two sensors disagreeing for 3 h → tie → unknown (covered 1260, measured 24, no outage);
  B. Band B at 15 h/day × 3 days → broken, average exactly 15; at exactly 16 h → kept (float-safe equality);
  C. battery dies during an outage → covered 1271, on 1200, measured 24·1200/1271, quiet-while-off marker at 20:55;
  D. off/on straddling Lagos midnight for one sampled minute → blip, both days 1440 on;
  E. shuffled input order → identical result;
  F. one of two sensors paused 1 h → still fully covered, 60 single-sensor minutes;
  G. a reading after `now` ignored; live state and today's partial stats correct.

## Accepted deviations
- Exact-fraction (BigInt) comparison for the verdict, so an exact 20.0 h/day is "kept", not "broken" through float error — good catch.
- `confidence.sensorCount` counts sensors that reported within the 7 complete days — consistent with the spec.
