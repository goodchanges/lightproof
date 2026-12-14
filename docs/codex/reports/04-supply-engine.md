# LightProof Task 4 — Supply engine

## Summary

Implemented the pure supply engine for seven complete Lagos days and partial today. It computes minute states, daily hours, verdicts, outages, live status, confidence and quiet-while-off markers.
All 71 tests passed, including 17 engine tests. Typecheck, lint and the production build passed.

## Files created/changed

- `src/lib/supply/types.ts` defines the six requested public types.
- `src/lib/supply/testHelpers.ts` supplies the four reading generators with increasing sequence numbers.
- `src/lib/supply/engine.ts` groups readings without mutating the input, sorts each sensor once, then advances a pointer through the minute samples. It filters blips before combining votes and finds outages across the continuous timeline.
- `src/lib/supply/engine.test.ts` covers all 15 planned scenarios, the performance case and a regression for exact equality at the band minimum.
- `docs/codex/reports/04-supply-engine.md` is this report. No existing files, pages, components or API routes changed.

## Commands run

Ran from `E:\zura` in PowerShell. Repeated checks are grouped below.

| Command | Result |
| --- | --- |
| `Get-Content`, `Get-ChildItem`, `git status --short --branch` | Passed. Read the prompt, spec, plan, shared modules, local test guidance and previous review. Started with a clean tree. |
| `New-Item` and `Set-Content` | Created the test file first. Added the types, helpers and engine only after the expected failure. |
| `npm test -- engine` before implementation | Expected failure, exit 1. The suite could not resolve `./engine`. No tests were collected. |
| `npm test` after implementation | Passed 70/70 in 12 files, including all 16 required engine tests. |
| `npm test -- engine` with the additional equality regression | Reproduced a false broken verdict. 16 passed and 1 failed. |
| `npm test -- engine --reporter=verbose` after the fix | Passed 17/17. Vitest reported 13 ms for the performance test, including test setup. |
| `node --import tsx --input-type=module -` with inline verification | Passed. An independent scan matched 131,163 elapsed minutes across 12 deterministic shuffled cases with 1–4 sensors. Checked daily totals, minute arrays, live state, online counts and outage boundaries using frozen inputs. |
| `node --import tsx --input-type=module -` with boundary and timing checks | Passed. Ten timed calls to `computeSupply` with 6,912 heartbeats took 4.81–9.31 ms each locally, below 500 ms. Fixture generation was outside the timer. |
| `npm run typecheck` | Passed before and after the equality fix. |
| `npm run lint` | Passed both runs. |
| `npm test` in the full checks | Passed 70/70 initially and **71/71 across 12 files** on the final run. |
| `npm run build` | Passed both runs. No routes added or changed. |
| `git diff --check`, `git diff --quiet --exit-code`, `git diff --cached --quiet`, `git ls-files`, `Select-String` and `git status --short --branch --untracked-files=all` | Passed. Confirmed the exported interfaces, test names, four supply files, no clock or server calls in the engine, and an empty staging area. |

Additional local checks covered the year boundary, zero elapsed minutes at midnight, a reading exactly 15 minutes before the window, expiry one millisecond after the cutoff, equal-time sequence ties, future readings, pauses, per-sensor blips across midnight, exactly 80% coverage, exactly half single-sensor coverage, all bands, unequal daily coverage and changes in the host timezone.

## Deviations from the plan

- No planned test values or interfaces changed. Added one regression after finding that ordinary floating-point addition could produce 19.999999999999996 for an exact 20 h/day. The three fully covered days had 1,201 + 1,205 + 1,194 = 3,600 on-minutes, so 3,600 ÷ 3 ÷ 60 = 20. The verdict now compares fractions using integer arithmetic, with equal weight for each sufficient day. The public average remains a number. One minute less correctly yields a broken verdict.
- The Superpowers workflows named in the plan were unavailable locally. Followed the numbered steps directly and used independent read-only reviews.

## Open questions / risks

- Confidence uses the same seven complete days as the verdict. A pre-window reading can establish the first minute's state. Only sensors reporting within the seven complete days count toward `confidence.sensorCount`.
- Live status uses the precise input instant. Run continuity follows the minute samples, so a change and reversal entirely between samples can leave `sinceMs` unchanged. Fully unknown history has `sinceMs: null`. An outage reaching the last elapsed minute has an open end and no uncertain closing edge until an unknown minute is observed.
- Timing results are local measurements on generated readings. Live database loading and page integration remain outside Task 4.
