# Codex Task 07 — Manual reports ("Light don go / Light don come")

You are implementing **Task 7** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–6 are done, reviewed and committed. Do not change `src/lib/supply/engine.ts`.

## Read first
1. `AGENTS.md` (Next.js 16.5 — read the relevant guide in `node_modules/next/dist/docs/` before writing routes and pages).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — §3.3, §3.5 (timeline markers), §4.5, §5.2 (`reports` table), §5.3 (`POST /api/reports`), §7 privacy.
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — Global Constraints, **Task 7**.
4. `docs/codex/reviews/06-demo-and-list.md`.
5. Existing code to reuse: `src/lib/readings/schema.ts`, `src/app/api/readings/route.ts` and `api/sensors/route.ts` (route style), `src/components/FeederPicker.tsx`, `src/lib/server/feeders.ts` (`allPages`, `loadFeederView`), `src/components/feeder/Timeline.tsx`, `OutageLog.tsx`.

## Do Task 7 as written in the plan, with these pinned details

### A. Pure logic — `src/lib/supply/reports.ts`
- `attachNeighbourCounts(outages, reports)` exactly per the plan: count `off` reports with `|atMs − startMs| ≤ NEIGHBOUR_WINDOW_MS` plus `on` reports with `|atMs − endMs| ≤ NEIGHBOUR_WINDOW_MS`; an ongoing outage (`endMs === null`) counts only start reports. Use the constant; window is inclusive.
- Tests (`reports.test.ts`), exactly: off report 10 min after start counts; off report 16 min after start does not; on report 5 min before end counts; ongoing outage only counts start reports. Add: an `on` report near the start does not count; a report exactly 15 min away counts.

### B. Validation — `ReportSchema` in `src/lib/readings/schema.ts`
`{ feederSlug: string (1–120 chars, trimmed), state: 'on' | 'off', deviceKey: uuid }`. Extend `schema.test.ts`: valid input passes; bad state, non-uuid key and empty slug fail.

### C. Server — `src/lib/server/reports.ts` (`import "server-only"` first)
- `insertReport(input, nowMs)`: look up the feeder by slug (DEMO allowed) → `'not_found'` if missing; if a report exists with the same `device_key` and feeder and `received_at ≥ nowMs − REPORT_COOLDOWN_MS` → `'cooldown'`; otherwise insert `{ feeder_id, state, at: new Date(nowMs).toISOString(), device_key }` → `'created'`. The report time is **server time**; never trust a client time.
- `loadReports(feederId, sinceMs)`: paginated with `allPages` (export it from `feeders.ts` if needed), ordered by `id`, returns `{ state, atMs }[]` only — **never** return `device_key`.
- `loadFeederView`: also load reports since the window start (same `windowStart − STALE_AFTER_MS`), return `reports` and replace `supply.outages` use on the page with `outages: attachNeighbourCounts(...)`. Keep `FeederView` additive (do not remove existing fields).

### D. Route — `src/app/api/reports/route.ts`
`POST` with JSON → 201 `{ ok: true }`; 400 on invalid JSON/body (`{ error: 'invalid' }`); 404 `{ error: 'not_found' }`; 429 `{ error: 'cooldown' }` with a `Retry-After` header in seconds (computed from the last report). `Cache-Control: no-store` on every response. Never log or echo the device key. Generic 500 on database errors.

### E. Page — `src/app/report/page.tsx` (+ client component in `src/components/report/`)
- Same dark visual style as `/sensor` and `/feeder/[slug]` (mint `#87c7a5` = light, coral `#cb8a7c` = no light).
- `FeederPicker` with `allowNew={false}`; DisCo + feeder remembered in `localStorage` (`lp.report.feeder` as JSON `{ disco, slug, name }`); if not found: "Can't find your feeder? **Add a sensor** to start tracking it." → `/sensor`.
- Two big buttons, each at least 72 px tall, full width on mobile: **Light don go** (coral) and **Light don come** (mint). One tap = one `POST`. Disable both while sending.
- Device key: `localStorage['lp.deviceKey']`, created once with `crypto.randomUUID()`.
- Messages: 201 → "Thanks — reported at HH:MM WAT. See your feeder →" (link to `/feeder/[slug]`); 429 → "You reported this feeder a few minutes ago. Try again in N min."; 404 → "That feeder no longer exists. Pick it again."; network/500 → "Couldn't send. Check your connection and try again."
- A short line under the buttons: "Reports show as neighbour confirmations. Only sensors count towards the hours." (spec §4.5).
- If `localStorage` is unavailable, still work for the session (fresh key in memory).

### F. Feeder page additions
- `Timeline`: small markers for reports (coral down-triangle for `off`, mint up-triangle for `on`) at their time, today and yesterday, with an accessible label/tooltip "Neighbour reported light off/on at HH:MM WAT". Keep quiet-while-off markers distinct (they stay amber).
- `OutageLog`: when `neighbourReports > 0`, show "N neighbour(s) reported" under the row (singular/plural correct). Nothing when 0.
- Do not change any hours, verdict or outage numbers — reports never affect them.

## Manual check
You may run the app locally, but **never open, print or copy `.env.local`** and do **not** write to the database (no real `POST /api/reports` against the live DB). Check `/report` UI states with the network mocked or intercepted (Playwright route interception is fine): picker, both buttons, 201/429/404/network messages, persistence after reload, 375 px and 1366 px. Check the feeder page markers and "neighbours reported" with local fixtures. Record what you saw. Claude will do the live test.

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass, and every test named above exists and passes.

## Report
Create `docs/codex/reports/07-reports.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check**, **Deviations from the plan** ("None" if none), **Open questions / risks**.
