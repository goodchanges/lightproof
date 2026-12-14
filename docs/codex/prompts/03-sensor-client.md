# Codex Task 03 — Sensor client: setup, sensor mode, pause, simulator, offline queue

You are implementing **Task 3** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–2 are done, reviewed and committed; the API is verified against the live database.

## Read first
1. `AGENTS.md` — Next.js 16.5: read the relevant guide in `node_modules/next/dist/docs/` before using any Next API (pages, `searchParams`, client components).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — **§3.2 in full** (setup, checklist copy, sensor mode, Pause, simulator), §4.2, §7.
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — **Global Constraints**, **Review Focus** (items 2, 3, 4 belong to this task), **Task 3** including its **Rules** list.
4. `docs/codex/reviews/02-ingest-api.md`.

## Do Task 3 exactly as written in the plan
- Write every test from Task 3 Step 1 first, see them fail, then implement `src/lib/sensor/{storage,queue,power,controller,uploader,credentials,wakeLock,useSensor}.ts`, `src/components/FeederPicker.tsx`, `src/components/sensor/{SensorApp,SetupForm,SensorScreen}.tsx` and `src/app/sensor/page.tsx`.
- Use the exact class/function names and signatures from the Task 3 **Interfaces** block; use constants from `src/lib/constants.ts` (`HEARTBEAT_INTERVAL_MS`, `UPLOAD_INTERVAL_MS`, `QUEUE_MAX`, `BATCH_MAX`) — never inline numbers.
- The API contract is fixed by Task 2: `POST /api/sensors`, `POST /api/readings` with body `{ sensorId, readings }` and header `Authorization: Bearer <token>`, `GET /api/feeders?disco=&q=` (returns `{slug,name,disco,band}[]`).
- Storage keys: everything for a mode lives under prefix `lp.real.` or `lp.demo.` (credentials, queue, sequence counter, paused flag, last-change time). Real and demo never share keys.
- `navigator.getBattery` and the Wake Lock API may be missing from TypeScript's DOM types — declare minimal local types; do not use `any`.
- Copy: use the spec's exact strings — the unsupported-device message (§3.2 step 1), all five checklist items (§3.2 step 3, including the Chrome and Edge keep-awake menu paths), "Plug in to start", "LIGHT ON" / "LIGHT OFF" / "PAUSED", "Pause — I'm unplugging on purpose", "Resume", "SIMULATED", "Power off" / "Power on", "Stop this sensor".
- Times shown to the user are Lagos time via `lagosClock` from `src/lib/time.ts`.
- Sensor screen: black background, large dim text, works at laptop and phone widths.
- No other pages; do not change the landing page (Task 9).

## Manual check (Task 3 Step 6)
`.env.local` now exists with real database keys. You may run `npm run dev`, which reads it, but **never open, print or copy `.env.local`**. Use only `http://localhost:3000/sensor?sim=1` (DEMO feeder + simulator — the only mode allowed to write simulated data). Check: Start demo sensor → status LIGHT ON → **Power off** → LIGHT OFF with "since HH:MM" → queued count returns to 0 after upload → **Pause** → PAUSED → **Resume**. Do not register any real (non-DEMO) feeder. Record what you saw in the report.

## Rules
- Do **not** commit, push or rewrite git history.
- Do not edit `docs/` except creating your report.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
From `E:\zura`, all pass: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` — and every Task 3 Step 1 test exists and passes.

## Report
Create `docs/codex/reports/03-sensor-client.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check** (what you saw), **Deviations from the plan** ("None" if none), **Open questions / risks**.
