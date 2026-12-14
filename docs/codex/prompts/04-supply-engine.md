# Codex Task 04 — Supply engine

You are implementing **Task 4** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–3 are done, reviewed, committed and deployed; a real laptop sensor has already recorded a real charger pull in the live database.

This task is the heart of the product: it turns readings into hours, verdicts and outages. Every number on the feeder page, the share card and the complaint letter comes from it. Precision matters more than speed.

## Read first
1. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — **§4.4 in full**, §4.1.
2. `docs/superpowers/plans/2026-12-14-lightproof.md` — **Global Constraints**, **Review Focus** item 5, and **Task 4** in full, including the **Algorithm (decisions pinned)** list.
3. `src/lib/constants.ts`, `src/lib/time.ts`, `src/lib/bands.ts`, `src/lib/types.ts` — use these; do not re-define times, offsets or thresholds.

## Do Task 4 exactly as written in the plan
- Create `src/lib/supply/types.ts`, `src/lib/supply/testHelpers.ts`, `src/lib/supply/engine.ts` and `src/lib/supply/engine.test.ts`.
- Export exactly the types and function from the Task 4 **Interfaces** block (`EngineReading`, `MinuteState`, `DayStats`, `Verdict`, `Outage`, `SupplyResult`, `computeSupply`) and the helpers `hb`, `change`, `pause`, `resume`.
- Write **all 15 tests** listed in Task 4 Step 1 with the exact values given, see them fail, then implement.
- Pinned decisions to respect (all in the plan): a sensor's state for a minute is evaluated **at the minute's start**; a reading exactly 15 min old still counts (`t − atMs ≤ STALE_AFTER_MS`); latest reading at or before `t`, ties broken by `seq`; a `pause` reading makes the sensor unknown until a later reading; the 1-minute blip filter only applies when **both** neighbours are `on`; majority with exact tie → unknown; coverage threshold `≥ MIN_DAY_COVERAGE`; verdict needs `≥ MIN_SUFFICIENT_DAYS` sufficient days among the `VERDICT_DAYS` complete days; today is partial and never counts toward the verdict; outages spanning midnight are one outage; ongoing outage has `endMs: null`.
- The engine is **pure**: no I/O, no `Date.now()`, no imports from `src/lib/server`. Everything depends on `input.nowMs`.
- Days use Lagos time via the helpers in `src/lib/time.ts` (fixed UTC+1).
- Readings may arrive in any order and include several sensors; readings before the window start (down to 15 min earlier) must be used to know the state at the window's first minute.
- Keep it fast: sort each sensor's readings once and sweep minutes with a pointer (≈ 11,520 minutes × sensors). Add one extra test: 3 sensors × 8 days of 5-minute heartbeats computes in **under 500 ms**.

Do not touch pages, components or API routes.

## Rules
- Do **not** commit, push or rewrite git history.
- Do not edit `docs/` except creating your report.
- If any test value in the plan looks mathematically wrong to you, do **not** change it silently — explain it under **Deviations** with your calculation, and implement what the algorithm rules say.

## Done when
From `E:\zura`, all pass: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` — and all 15 listed engine tests plus the performance test exist and pass.

## Report
Create `docs/codex/reports/04-supply-engine.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Deviations from the plan** ("None" if none), **Open questions / risks**.
