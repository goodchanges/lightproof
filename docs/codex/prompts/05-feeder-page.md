# Codex Task 05 — Feeder page

You are implementing **Task 5** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–4 are done, reviewed and committed. The engine (`computeSupply`) is verified; do not change it.

The feeder page is what judges, journalists and residents will look at. It must be correct first and clear second.

## Read first
1. `AGENTS.md` — Next.js 16.5: read the relevant guide in `node_modules/next/dist/docs/` before writing the page (dynamic params are Promises; route segment config; `notFound`; `useRouter().refresh()`).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — **§3.5 in full**, §3.8, §4.1, §4.4 items 6–8, §7.
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — **Global Constraints**, **Review Focus** item 1, **Task 5**.
4. `src/lib/supply/types.ts` and `src/lib/supply/engine.ts` (read only).

## Do Task 5 exactly as written in the plan
- Add to `src/lib/server/feeders.ts`: `getFeederBySlug`, `loadFeederReadings` (paginated, injectable `fetchPage`), `type FeederView`, `loadFeederView` — exact signatures from the Task 5 Interfaces block.
- `loadFeederReadings` default query: first fetch the feeder's sensor ids, then `readings` with `sensor_id in (…)` and `at ≥ sinceMs`, ordered by `id`, fetched with `.range(from, to)` in pages of **1,000** until a page returns fewer than 1,000 rows. Map each row to `EngineReading` with `atMs = Date.parse(at)` and `seq = client_seq`. No sensors → `[]` without querying readings.
- `loadFeederView(slug, nowMs)`: window start = `lagosDayStartMs(nowMs) − VERDICT_DAYS · DAY_MS`; load readings from `windowStart − STALE_AFTER_MS`; run `computeSupply`; `bandMismatch` = any sensor's `claimed_band` ≠ feeder band. Unknown slug → `null`.
- Write the pagination test first (Task 5 Step 1), see it fail, then implement.
- Page `src/app/feeder/[slug]/page.tsx` with `export const dynamic = 'force-dynamic'`, `notFound()` for unknown slugs, and the components `LiveStatus`, `VerdictCard`, `DayChart`, `Timeline`, `OutageLog`, `AutoRefresh`, `DemoBanner` in `src/components/feeder/`. Include `generateMetadata` with the feeder name in the title.

## Content rules (from the spec — use this copy)
- Header: feeder name, DisCo name (`discoName`), band, promise line **"Band A promises at least 20 h/day"** (band and hours from `BAND_MINIMUM_HOURS`).
- `LiveStatus`: **On / Off / Unknown**, "since HH:MM WAT" (`lagosClock`) when `sinceMs` is known, sensors online count.
- `VerdictCard`:
  - broken: **"Promise broken — 11.4 h/day measured over 5 days (promise: 20)"**
  - kept: **"Promise kept"** with the same measured line underneath
  - insufficient: **"Not enough data yet"** with "Needs 3 full days with at least 80% coverage — N so far"
  - confidence line: **"3 sensors · 92% of the time covered"**, plus **"mostly one sensor"** when flagged; percentages rounded to whole numbers; one decimal for hours (`formatHours`).
  - **"Some hosts reported a different band"** when `bandMismatch`.
- `DayChart`: SVG, one bar per complete day (7), labelled with short weekday + date, height = measured hours on a 0–24 scale, horizontal line at the band minimum labelled with it; insufficient days drawn hatched/grey and labelled **"not enough data"**; accessible (`role="img"` + `aria-label` summarising the numbers).
- `Timeline`: today and yesterday as 24-hour strips (compress the 1,440 minutes into runs; do not render 1,440 elements), colours for on / off / unknown, hour ticks at 0, 6, 12, 18, 24, quiet-while-off markers with a tooltip "Sensor went quiet while light was off (likely battery)". Today's future part is visibly empty.
- `OutageLog`: last 7 days + today, newest first; start and end as "Mon 14 · 21:04", end **"ongoing"** when `endMs` is null; duration via `formatDuration`; prefix **"about"** on an uncertain edge. Empty state: "No outages recorded in this period."
- Actions row: **Share on X** (link to `#` for now with a `TODO(Task 9)` comment), **Get evidence pack** → `/feeder/[slug]/evidence`, **Add a sensor here** → `/sensor`.
- `AutoRefresh`: client component calling `router.refresh()` every 30 s.
- `DemoBanner`: shows **"Demo data — not a real feeder"** (`DEMO_BANNER`) at the top when `isDemo`.
- Never show sensor ids, user agents, tokens or anything about hosts.

## Visual direction
Match the sensor screen already built (`src/components/sensor/*`): dark background, zinc greys, **on = #87c7a5 (mint)**, **off = #cb8a7c (coral)**, **unknown = zinc-700 with a subtle diagonal hatch**, paused/amber accents only for warnings. Mobile-first: it must read well at 375 px wide (most viewers arrive from X on phones) and scale up to desktop with a max width around 72 rem. The verdict is the hero: big, high-contrast numbers. Plenty of spacing; no clutter; no external chart libraries (hand-written SVG).

## Manual check
`.env.local` exists. You may run the app, but **never open, print or copy `.env.local`**. Do not write to the database in this task. Open `http://localhost:3000/feeder/demo` (it has a few simulated readings) and an unknown slug (→ 404). Check the page at 375 px and 1366 px widths. Record what you saw.

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report. Do not modify `src/lib/supply/engine.ts`.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass, and the pagination test exists and passes.

## Report
Create `docs/codex/reports/05-feeder-page.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check**, **Deviations from the plan** ("None" if none), **Open questions / risks**.
