# Codex Task 06 — DEMO history and feeder list

You are implementing **Task 6** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–5 are done, reviewed and committed. Do not change `src/lib/supply/engine.ts`.

## Read first
1. `AGENTS.md` (Next.js 16.5 — read the relevant guide in `node_modules/next/dist/docs/` before writing the page).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — §3.4, §3.8 (DEMO), §4.4, §11.1 and the demo script in §10 (the on-camera socket-off flip).
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — Global Constraints and **Task 6**.
4. `docs/codex/reviews/05-feeder-page.md`.
5. `supabase/migrations/0001_init.sql` (columns of `sensors` and `readings`; foreign keys have **no cascade**).

## Do Task 6 as written in the plan, with these pinned additions

### A. `generateDemoReadings` (`src/lib/demo/history.ts`)
Signature: `generateDemoReadings(opts: { nowMs: number; sensorIds: string[]; seed: number; endMs?: number }): EngineReading[]`.
- Pure and deterministic: use a small seeded PRNG (e.g. mulberry32), never `Math.random()` or `Date.now()`.
- Covers from Lagos midnight 7 days before today (`lagosDayStartMs(nowMs) − VERDICT_DAYS·DAY_MS`) up to `endMs ?? nowMs` (exclusive).
- Each day: 2–3 outages totalling 8–12 h (so the week reads as a broken Band A, about 12–16 h/day). Outages may cross midnight. Every outage ≥ 10 min.
- **The last outage must end at least 30 min before `endMs`**, so the generated history finishes with the light **on**.
- Per sensor: a `change` reading at each edge (each sensor's edge shifted by its own 1–3 min, deterministic) plus a `heartbeat` every 5 min carrying the current state. `seq` increases from 1 per sensor in time order.
- Tests (all in `history.test.ts`):
  - `demo history is deterministic` — same opts twice → deep equal.
  - `demo history reads as broken Band A` — `computeSupply` on it with `band: 'A'` → `verdict.kind === 'broken'`, `10 ≤ averageHours ≤ 16`, `sufficientDays === 7`.
  - `demo history ends on and goes quiet` — with `endMs = nowMs − 20 min`: no reading at or after `endMs`; the last reading of every sensor has `state 'on'`; `computeSupply(...).now` is `{ state: 'unknown', ... }` with `sensorsOnline 0`, and `quietWhileOff` is empty.
  - `per-sensor seq is strictly increasing in time order`.

**Why `endMs`:** before filming, the builder runs the seed, then opens `/sensor?demo=1` on the laptop and switches off the socket. If the three seeded sensors were still fresh and saying "on", they would out-vote the one live sensor and the page would not flip. The seed therefore stops 20 min before now, so the seeded sensors are already quiet when filming starts and the live sensor alone decides the live state.

### B. `scripts/seed-demo.ts` and `npm run seed:demo`
- `package.json` script: `"seed:demo": "tsx scripts/seed-demo.ts"`.
- Load env with `process.loadEnvFile('.env.local')`. Never print keys or env values.
- Create its own Supabase client (`@supabase/supabase-js` with `SUPABASE_URL` / `SUPABASE_SECRET_KEY`, `auth: { persistSession: false }`); do not import `server-only` modules.
- Look up the feeder with `slug = 'demo'`; **abort with an error unless `is_demo` is true**. Never touch any other feeder.
- Delete on the DEMO feeder only: by default sensors with `user_agent = 'demo-seed'`; with the flag `--all`, every sensor on the DEMO feeder. Delete their **readings first**, then the sensors (no cascade).
- Create 3 sensors: `feeder_id` = DEMO, `claimed_band 'A'`, `user_agent 'demo-seed'`, `token_hash` = sha256 hex of 32 random bytes (never stored or printed in plain form), `last_seen_at` = the last generated reading time.
- Insert `generateDemoReadings({ nowMs: Date.now(), endMs: Date.now() − 20 min, sensorIds, seed: 2026 })` with `simulated = true`, `battery_level` null, `client_seq = seq`, `at` as ISO string; batches of 500.
- Print only counts: sensors deleted, readings deleted, sensors created, readings inserted.
- Put the pure row-building logic (EngineReading → insert row) in a small exported function and unit-test it.
- **Do not run `seed:demo` yourself.** It writes to the live database; Claude runs it after review.

### C. Feeder list (`src/lib/feeders/summary.ts`, `src/lib/server/feeders.ts`, `src/app/feeders/page.tsx`)
- `FeederSummary`, `sortFeederSummaries`, `loadFeederSummaries(nowMs)`, `loadCounters(nowMs)` exactly as in the plan's Interfaces block.
- Pinned definitions:
  - `outageMinutes7d` = Σ over the 7 complete days of (`coveredMinutes − onMinutes`).
  - `shortfall` = `bandMinimum − averageHours` when the verdict is not `insufficient`, else `null`.
  - `loadCounters`: `sensorsOnline` = Σ `supply.now.sensorsOnline` over non-DEMO feeders; `feedersTracked` = number of non-DEMO feeders with at least one sensor; `outageHours` = Σ `outageMinutes7d` / 60 rounded to one decimal.
  - Reuse `loadFeederReadings` (paginated) and `computeSupply`; DEMO is excluded everywhere.
- Test (`summary.test.ts`): `sort puts biggest shortfall first and insufficient last` — shortfalls `[2, 8, null]` → order `[8, 2, null]`; ties and the insufficient group sorted by name.
- Page `/feeders` (`force-dynamic`), per spec §3.4: a GET form with a DisCo `<select>` (`discoName` labels, "All DisCos" default) and a name search box; filter in the server by DisCo and by `feederNameKey(q)` contained in the feeder's `name_key`. Rows: feeder name (link to `/feeder/[slug]`), DisCo, band, measured h/day (one decimal, "—" when insufficient), promise, sensors online, verdict badge (**Broken** coral `#cb8a7c` / **Kept** mint `#87c7a5` / **Not enough data** zinc). Show the three counters above the list ("N sensors online · N feeders tracked · N hours of outages recorded this week"). Empty state: "No feeders yet. Be the first to add a sensor." with a link to `/sensor`. Same dark visual style as the feeder page; readable at 375 px (rows may become stacked cards on mobile; no horizontal page overflow).

### D. Small fix from review 05
`src/app/layout.tsx` metadata: `title: { default: "LightProof", template: "%s" }` and description "Independent proof of how many hours of electricity your Band A feeder really gets." (The feeder page already sets its full title.)

## Manual check
You may run the app locally, but **never open, print or copy `.env.local`**, do not run `seed:demo`, and do not write to the database. Open `/feeders` (it should list the one real field-test feeder "Field test (outside Nigeria)", and never DEMO), try the DisCo filter and the search box, and check 375 px and 1366 px. Record what you saw.

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass, and all tests named above exist and pass.

## Report
Create `docs/codex/reports/06-demo-and-list.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check**, **Deviations from the plan** ("None" if none), **Open questions / risks**.
