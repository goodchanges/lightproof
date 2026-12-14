# LightProof Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **In this project:** each task is handed to **Codex** as a prompt (`docs/codex/prompts/NN-*.md`). Codex implements, does **not** commit, and writes `docs/codex/reports/NN-*.md`. Claude reviews the diff, runs the checks, and commits on PASS.

**Goal:** Ship LightProof — a web app that turns any phone or laptop on charge into a grid-power sensor and turns its readings into feeder verdicts and complaint evidence — by Sun 20 Dec 2026.

**Architecture:** One Next.js (App Router, TypeScript) app on Vercel. Browser sensors queue readings locally and POST them to route handlers, which write to Supabase Postgres using a server-only secret key. A pure, unit-tested engine turns readings into per-minute feeder states, daily hours, verdicts and outages; server components render feeder pages from it.

**Tech Stack:** Next.js (latest stable, App Router), TypeScript, Tailwind CSS, `@supabase/supabase-js`, `zod`, Vitest, `next/og` for share images, `tsx` for scripts.

**Spec:** `docs/superpowers/specs/2026-12-14-lightproof-design.md` — read it before every task.

## Global Constraints

- Timezone: **Africa/Lagos = fixed UTC+1, no DST.** All day boundaries and displayed times use it. No timezone library.
- Band minimum hours: **A 20, B 16, C 12, D 8, E 4.**
- Numbers (put them in `src/lib/constants.ts`, never inline): stale after **15 min** (a reading exactly 15 min old still counts); heartbeat every **5 min**; upload every **60 s**; queue cap **5,000**; batch max **500**; off runs shorter than **2 min** flanked by `on` become `on`; sufficient day coverage **≥ 0.8**; verdict needs **≥ 3** sufficient days of the last **7** complete days; report cooldown **10 min**; neighbour window **±15 min**; future tolerance **5 min**.
- DEMO feeder: slug **`demo`**, name **"DEMO — LightProof test feeder"**, disco `OTHER`, band `A`, `is_demo = true`. Banner text exactly **"Demo data — not a real feeder"**. DEMO is excluded from `/feeders`, `/api/feeders` and landing counters.
- Database is reached **only from server code** (`import 'server-only'` in every `src/lib/server/*` module). Env vars: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (Supabase "secret" key, or the legacy service_role key), `NEXT_PUBLIC_SITE_URL`. Read env lazily so `npm run build` succeeds without them.
- Pages that read the database export `export const dynamic = 'force-dynamic'`.
- Follow the installed Next.js version's conventions (in Next 15+, page `params` and `searchParams` are Promises).
- Installed: **Next.js 16.5.1** (read `node_modules/next/dist/docs/` before using any Next API you are unsure of — see `AGENTS.md`), **zod v4**, **Vitest 4**. **Cache Components is OFF** (review 01), so route segment config like `export const dynamic = 'force-dynamic'` is valid.
- Never store names, phone numbers, addresses, GPS or IP addresses. Evidence-pack personal fields never leave the browser.
- No AI/LLM calls anywhere. The complaint letter cites **no order numbers, deadlines or amounts**.
- Simulated or synthetic readings are only ever accepted for, or written to, the DEMO feeder.
- Windows dev machine: npm scripts must run in PowerShell (no bash-only syntax).
- Scripts in `package.json`: `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`).
- Every task ends green on: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Codex: **do not commit, push, or rewrite git history**; do not edit `docs/` except your own report; never write secrets into tracked files.

## Review Focus

1. **Supabase returns at most 1,000 rows per request by default.** A feeder with a few sensors has thousands of heartbeats a week; a single `select` silently truncates them and the hours come out wrong. → Task 5 test `loadFeederReadings paginates past 1000 rows`.
2. **Reloading the sensor page mid-outage or while paused.** People will refresh, the browser will restart. Expected: paused stays paused; an unpaused reload logs a heartbeat with the true current state, not a fake "change". → Task 3 controller tests `paused survives reload` and `start logs heartbeat not change`.
3. **Flaky internet.** Expected: network errors and 5xx keep readings queued; a 2xx clears exactly the readings sent; 401 is shown to the user, not retried forever. → Task 3 uploader tests.
4. **The builder's laptop runs a real sensor and a DEMO sensor in the same browser.** Expected: separate credentials, queues and sequence numbers per mode, never mixed. → Task 3 test `modes use separate storage`.
5. **Readings near Lagos midnight.** UTC-based code will put 23:30Z on the wrong day. → Task 1 time tests and Task 4 test `outage across midnight is one outage`.

---

## File map

```
supabase/migrations/0001_init.sql      tables, constraints, RLS on, DEMO feeder row
src/lib/constants.ts                   all numeric rules + DEMO constants
src/lib/types.ts                       Band, PowerState, ReadingKind
src/lib/bands.ts                       BANDS, BAND_MINIMUM_HOURS
src/lib/discos.ts                      DISCOS, DiscoCode, discoName()
src/lib/feederName.ts                  feederNameKey(), feederSlug()
src/lib/time.ts                        Lagos time helpers
src/lib/format.ts                      formatHours(), formatClock(), formatDuration()
src/lib/readings/schema.ts             zod schemas for all API bodies
src/lib/readings/accept.ts             classifyReadings() — pure acceptance rules
src/lib/supply/types.ts                engine input/output types
src/lib/supply/engine.ts               computeSupply() — pure
src/lib/supply/testHelpers.ts          hb(), change(), pause(), resume() for tests
src/lib/supply/reports.ts              attachNeighbourCounts() — pure
src/lib/demo/history.ts                generateDemoReadings() — pure, seeded
src/lib/feeders/summary.ts             sortFeederSummaries() — pure
src/lib/letter.ts                      buildComplaintLetter() — pure
src/lib/share.ts                       shareText(), shareUrl() — pure
src/lib/sensor/storage.ts              KeyValueStore, prefixedStore(), memoryStore()
src/lib/sensor/queue.ts                ReadingQueue
src/lib/sensor/power.ts                PowerSource, realPowerSource(), simulatedPowerSource()
src/lib/sensor/controller.ts           SensorController — pure-ish, testable
src/lib/sensor/uploader.ts             createUploader()
src/lib/sensor/credentials.ts          load/save/clear credentials
src/lib/sensor/wakeLock.ts             keepAwake()
src/lib/sensor/useSensor.ts            React hook wiring timers, wake lock, uploads
src/lib/server/db.ts                   getDb()
src/lib/server/tokens.ts               newSensorToken(), hashToken(), tokenMatches()
src/lib/server/sensors.ts              registerSensor(), getSensorAuth(), insertReadings(), touchSensor()
src/lib/server/feeders.ts              searchFeeders(), getFeederBySlug(), loadFeederReadings(), loadFeederView(), loadFeederSummaries(), loadCounters()
src/lib/server/reports.ts              insertReport(), loadReports()
src/app/api/sensors/route.ts           POST
src/app/api/readings/route.ts          POST
src/app/api/feeders/route.ts           GET
src/app/api/reports/route.ts           POST
src/components/FeederPicker.tsx        DisCo select + feeder autocomplete (used by /sensor and /report)
src/components/sensor/*                SetupForm, SensorScreen, SensorApp
src/components/feeder/*                LiveStatus, VerdictCard, DayChart, Timeline, OutageLog, AutoRefresh, DemoBanner
src/app/sensor/page.tsx                /sensor
src/app/feeder/[slug]/page.tsx         feeder page
src/app/feeder/[slug]/opengraph-image.tsx  share card (also used as twitter image)
src/app/feeder/[slug]/evidence/page.tsx    evidence pack
src/app/feeders/page.tsx               feeder list
src/app/report/page.tsx                manual report
src/app/page.tsx                       landing
scripts/seed-demo.ts                   writes DEMO history
```

Tests live next to the code as `*.test.ts`.

---

### Task 1: Scaffold, shared rules, database schema

**Files:**
- Create: the Next.js app in `E:\zura` (root), `vitest.config.ts`, `.env.example`, `supabase/migrations/0001_init.sql`, `src/lib/{constants,types,bands,discos,feederName,time,format}.ts`, `src/lib/server/db.ts`, `test/empty.ts`
- Test: `src/lib/{bands,feederName,time,format}.test.ts`

**Interfaces:**
- Produces:
  - `type Band = 'A'|'B'|'C'|'D'|'E'`, `type PowerState = 'on'|'off'`, `type ReadingKind = 'change'|'heartbeat'|'pause'|'resume'` (`types.ts`)
  - `BANDS: readonly Band[]`, `BAND_MINIMUM_HOURS: Record<Band, number>` (`bands.ts`)
  - `DISCOS` (readonly array of `{code, name}`), `type DiscoCode`, `discoName(code: DiscoCode): string` (`discos.ts`). Codes and names: `AEDC` "AEDC (Abuja)", `BEDC` "BEDC (Benin)", `EKEDC` "EKEDC (Eko)", `EEDC` "EEDC / MainPower (Enugu)", `IBEDC` "IBEDC (Ibadan)", `IE` "Ikeja Electric", `JED` "JED (Jos)", `KAEDCO` "Kaduna Electric", `KEDCO` "KEDCO (Kano)", `PHED` "PHED (Port Harcourt)", `YEDC` "YEDC (Yola)", `ABA` "Aba Power", `OTHER` "Other".
  - `feederNameKey(name: string): string`, `feederSlug(disco: DiscoCode, name: string): string`
  - `LAGOS_OFFSET_MS`, `MINUTE_MS`, `DAY_MS`, `lagosDayStartMs(ms): number`, `lagosDateString(ms): string` (`YYYY-MM-DD`), `lagosClock(ms): string` (`HH:MM`), `lagosMs(date: string, clock: string): number`
  - `formatHours(h: number): string` (one decimal), `formatDuration(minutes: number): string` (`"3 h 05 min"`, `"45 min"`)
  - All numeric constants from Global Constraints plus `DEMO_FEEDER_SLUG`, `DEMO_FEEDER_NAME`, `DEMO_BANNER` (`constants.ts`)
  - `getDb(): SupabaseClient` (lazy singleton, throws a clear error if env is missing)

- [ ] **Step 1: Scaffold.** Run `create-next-app@latest` non-interactively in `E:\zura` with TypeScript, ESLint, Tailwind, App Router, `src/` directory, import alias `@/*`, npm. If it refuses because the folder is not empty, scaffold into `E:\zura-scaffold-tmp`, move everything except its `.git` into `E:\zura` without touching `docs/`, then delete the temp folder. Install `@supabase/supabase-js zod server-only` and dev deps `vitest tsx`. Add the `typecheck` and `test` scripts. `vitest.config.ts`: node environment, `@` alias to `src`, alias `server-only` to `test/empty.ts`. Confirm `.gitignore` ignores `.env*` except `.env.example`.

- [ ] **Step 2: Write the failing tests**

```ts
// bands.test.ts
expect(BAND_MINIMUM_HOURS).toEqual({ A: 20, B: 16, C: 12, D: 8, E: 4 });
// feederName.test.ts
expect(feederNameKey('  Ikoyi 11kV  Feeder! ')).toBe('ikoyi 11kv feeder');
expect(feederNameKey('Ikoyi-11KV_feeder')).toBe('ikoyi 11kv feeder');
expect(feederSlug('IE', 'Ikoyi 11kV Feeder')).toBe('ie-ikoyi-11kv-feeder');
// time.test.ts
expect(lagosMs('2026-12-15', '00:00')).toBe(Date.UTC(2026, 11, 14, 23, 0));
expect(lagosDateString(Date.UTC(2026, 11, 14, 23, 30))).toBe('2026-12-15');
expect(lagosDateString(Date.UTC(2026, 11, 14, 22, 59))).toBe('2026-12-14');
expect(lagosDayStartMs(Date.UTC(2026, 11, 15, 11, 0))).toBe(Date.UTC(2026, 11, 14, 23, 0));
expect(lagosClock(Date.UTC(2026, 11, 14, 20, 4))).toBe('21:04');
// format.test.ts
expect(formatHours(11.44)).toBe('11.4');
expect(formatDuration(185)).toBe('3 h 05 min');
expect(formatDuration(45)).toBe('45 min');
```

- [ ] **Step 3: Run `npm test`.** Expected: FAIL (modules missing).

- [ ] **Step 4: Implement** the modules listed under Produces.

- [ ] **Step 5: Write `supabase/migrations/0001_init.sql`** exactly per spec §5.2, plus: `create extension if not exists pgcrypto;` for `gen_random_uuid()`; `check (state is null) = (kind = 'pause')` on `readings`; `check (claimed_band in ('A','B','C','D','E'))`; index `reports(feeder_id, at)`; index `sensors(feeder_id)`; `alter table … enable row level security` on all four tables with **no policies**; and an idempotent insert of the DEMO feeder row (slug `demo`, values from Global Constraints, `name_key` = `feederNameKey` of its name).

- [ ] **Step 6: Write `.env.example`** with the three env var names and comments saying where each comes from (Supabase → Project Settings → API keys; the Vercel URL).

- [ ] **Step 7: Run all four checks** (`typecheck`, `lint`, `test`, `build`). Expected: all pass; `npm run dev` serves the default page.

- [ ] **Step 8: Write the report** `docs/codex/reports/01-scaffold.md` (files changed, commands and results, deviations, open questions). Do not commit.

---

### Task 2: Sensor registration, readings ingest, feeder search API

**Files:**
- Create: `src/lib/readings/schema.ts`, `src/lib/readings/accept.ts`, `src/lib/server/tokens.ts`, `src/lib/server/sensors.ts`, `src/lib/server/feeders.ts` (only `searchFeeders` for now), `src/app/api/{sensors,readings,feeders}/route.ts`
- Test: `src/lib/readings/accept.test.ts`, `src/lib/readings/schema.test.ts`, `src/lib/server/tokens.test.ts`

**Interfaces:**
- Consumes: Task 1 types, constants, `feederNameKey`, `feederSlug`, `getDb`.
- Produces:
  - `ReadingInputSchema` → `type ReadingInput = { clientSeq: number; kind: ReadingKind; state: PowerState | null; at: string /* ISO */; batteryLevel: number | null; simulated: boolean }` (state null **iff** kind is `pause`; `batteryLevel` 0–1; `clientSeq` int ≥ 1)
  - `RegisterSensorSchema` → `{ demo: true } | { disco: DiscoCode; feederName: string /* trimmed, 2–80 chars */; band: Band }`
  - `ReadingsEnvelopeSchema` → `{ sensorId: string /* uuid */; readings: unknown[] /* 1–500 */ }`
  - `classifyReadings(raw: unknown[], ctx: { nowMs: number; sensorCreatedMs: number; feederIsDemo: boolean }): { accepted: ReadingInput[]; rejected: { index: number; reason: 'invalid' | 'future' | 'too_old' | 'simulated_not_allowed' }[] }`
  - `newSensorToken(): string` (32 random bytes, base64url), `hashToken(t): string` (sha256 hex), `tokenMatches(t, hash): boolean` (constant-time)
  - `registerSensor(input, userAgent: string | null): Promise<{ sensorId: string; token: string; feederSlug: string; feederName: string; band: Band; isDemo: boolean }>`
  - `getSensorAuth(sensorId): Promise<{ id: string; tokenHash: string; createdMs: number; feederIsDemo: boolean } | null>`
  - `insertReadings(sensorId, readings: ReadingInput[]): Promise<{ inserted: number }>` (upsert with `onConflict: 'sensor_id,client_seq'`, `ignoreDuplicates: true`)
  - `touchSensor(sensorId, nowMs): Promise<void>`
  - `searchFeeders(disco?: DiscoCode, q?: string): Promise<{ slug: string; name: string; disco: DiscoCode; band: Band }[]>` (max 10, non-DEMO, ordered by name)
  - HTTP:
    - `POST /api/sensors` → 201 with the `registerSensor` result; 400 `{ error }` on invalid body.
    - `POST /api/readings` with `Authorization: Bearer <token>` → 200 `{ accepted, duplicates, rejected }`; 401 bad/missing token or unknown sensor; 400 invalid envelope. Individual bad readings are **rejected, not a 400**.
    - `GET /api/feeders?disco=&q=` → 200 array.

- [ ] **Step 1: Write the failing tests**

```ts
// accept.test.ts — ctx: nowMs = lagosMs('2026-12-15','12:00'), sensorCreatedMs = lagosMs('2026-12-14','08:00')
const ok = { clientSeq: 1, kind: 'change', state: 'off', at: new Date(lagosMs('2026-12-15','11:59')).toISOString(), batteryLevel: 0.5, simulated: false };
test('accepts a valid reading', …accepted.length === 1)
test('rejects at more than 5 min in the future', at = now + 5 min + 1 s → reason 'future'; at = now + 5 min → accepted)
test('rejects at before sensor creation minus 5 min', → 'too_old')
test('rejects simulated reading on a real feeder', feederIsDemo false → 'simulated_not_allowed'; true → accepted)
test('rejects pause with a state and change without a state', → 'invalid' twice)
test('keeps index of each rejected item', [ok, {garbage:1}, ok2] → rejected[0].index === 1)
// schema.test.ts
RegisterSensorSchema accepts {demo:true}; rejects feederName ' a '; rejects band 'F'; trims feederName.
ReadingsEnvelopeSchema rejects 0 and 501 readings.
// tokens.test.ts
tokenMatches(t, hashToken(t)) === true; tokenMatches(t + 'x', hashToken(t)) === false; newSensorToken() !== newSensorToken().
```

- [ ] **Step 2: Run `npm test`.** Expected: the new tests FAIL.

- [ ] **Step 3: Implement** schema, accept, tokens, then the server modules and routes. `registerSensor`: `{demo:true}` → the `demo` feeder (never creates it; 500 if missing). Otherwise find feeder by `(disco, name_key)`; create if absent with the request's band and `feederSlug()`; on slug collision append `-` + 4 random lowercase chars. Store `claimed_band` = request band (DEMO: `'A'`). Store only `hashToken(token)`. `/api/readings`: parse envelope → `getSensorAuth` → `tokenMatches` → `classifyReadings` → `insertReadings` → `touchSensor`; `duplicates = accepted.length − inserted`.

- [ ] **Step 4: Run `npm test`.** Expected: PASS.

- [ ] **Step 5: Run all four checks.** Expected: pass.

- [ ] **Step 6: Report** `docs/codex/reports/02-ingest-api.md`. Do not commit. (Claude verifies the routes against the live database after review.)

---

### Task 3: Sensor client — setup, sensor mode, pause, simulator, offline queue

**Files:**
- Create: `src/lib/sensor/{storage,queue,power,controller,uploader,credentials,wakeLock,useSensor}.ts`, `src/components/FeederPicker.tsx`, `src/components/sensor/{SensorApp,SetupForm,SensorScreen}.tsx`, `src/app/sensor/page.tsx`
- Test: `src/lib/sensor/{queue,controller,uploader,storage}.test.ts`

**Interfaces:**
- Consumes: `/api/sensors`, `/api/readings`, `/api/feeders` (Task 2), `ReadingInput`, constants.
- Produces:
  - `interface KeyValueStore { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }`; `memoryStore(): KeyValueStore`; `prefixedStore(base: KeyValueStore, prefix: string): KeyValueStore`
  - `type SensorMode = 'real' | 'demo'`; storage prefix is `lp.${mode}.`
  - `class ReadingQueue { constructor(store: KeyValueStore, max = QUEUE_MAX); push(r: Omit<ReadingInput, 'clientSeq'>): ReadingInput; peek(n: number): ReadingInput[]; ack(maxSeq: number): void; size(): number }` — `clientSeq` persists in the store and only increases; over the cap, oldest are dropped.
  - `interface PowerSource { readonly simulated: boolean; isCharging(): boolean; level(): number | null; onChange(cb: (charging: boolean) => void): () => void }`; `realPowerSource(): Promise<PowerSource | null>` (null when `navigator.getBattery` is missing); `simulatedPowerSource(initial = true): PowerSource & { set(charging: boolean): void }`
  - `class SensorController { constructor(deps: { power: PowerSource; queue: ReadingQueue; store: KeyValueStore; now: () => number; onQueued: (urgent: boolean) => void }); start(): void; tick(): void; pause(): void; resume(): void; stop(): void; status(): { paused: boolean; charging: boolean; sinceMs: number | null } }`
  - `createUploader(deps: { queue: ReadingQueue; sensorId: string; token: string; fetchImpl: typeof fetch }): () => Promise<{ status: 'ok'; accepted: number; duplicates: number; rejected: number } | { status: 'offline' } | { status: 'unauthorized' } | { status: 'error'; code: number }>` — single in-flight call; sends `peek(BATCH_MAX)`.
  - `keepAwake(onStatus: (held: boolean) => void): () => void`
  - `<FeederPicker onChange={(v: { disco: DiscoCode; feederName: string; existingSlug: string | null }) => void} allowNew: boolean />`

**Rules (from spec §3.2, §4.2):**
- `start()`: if paused (persisted) → queue nothing. Else queue a **heartbeat** with the current state. Subscribe to power changes → queue a **change** and call `onQueued(true)`.
- `tick()` (every 5 min): heartbeat unless paused.
- `pause()`: queue `{kind:'pause', state:null}`, persist paused, ignore power changes until resume, `onQueued(true)`.
- `resume()`: queue `{kind:'resume', state: current}`, persist not paused, `onQueued(true)`.
- `sinceMs` = time of the last change/resume/pause (persisted).
- Every reading: `at` = `new Date(now()).toISOString()`, `batteryLevel` = `power.level()`, `simulated` = `power.simulated`.
- Uploader: 2xx → `ack(max clientSeq sent)`; 401 → `unauthorized` (keep queue); network failure → `offline`; other status → `error` (keep queue).
- Page `/sensor`: server component reads `searchParams`: `demo=1` → mode `demo`; `sim=1` → mode `demo` **and** simulator. Passes `{ mode, simulate }` to client `SensorApp`.
- Setup (mode `real`, no credentials): unsupported-browser message (exact copy in spec §3.2.1) with link to `/report`; `FeederPicker` (allowNew) + band select (default A); the five checklist items from spec §3.2.3 **verbatim**, including the Chrome/Edge keep-awake steps; Start is disabled until every box is ticked **and** the device is charging (otherwise show "Plug in to start").
- Mode `demo`: no form — one "Start demo sensor" button that registers with `{demo:true}`.
- Sensor screen: black background; big LIGHT ON / LIGHT OFF / PAUSED with "since HH:MM" (Lagos); footer: feeder name, queued count, last successful upload time, battery %; Pause button "Pause — I'm unplugging on purpose" / big Resume (highlighted when paused and charging); wake-lock warning when not held; "SIMULATED" badge + Power off / Power on buttons when simulating; menu item "Stop this sensor" (confirm, then clear this mode's credentials and queue).
- `useSensor`: heartbeat timer 5 min, upload timer 60 s, upload immediately when `onQueued(true)`, upload on the window `online` event, `keepAwake` while mounted.

- [ ] **Step 1: Write the failing tests**

```ts
// storage.test.ts
test('modes use separate storage') — prefixedStore(base,'lp.real.') and prefixedStore(base,'lp.demo.'): queues on each push 1 reading → both have clientSeq 1, sizes 1 and 1.
// queue.test.ts
test('clientSeq keeps increasing across instances on the same store') — push, new ReadingQueue(sameStore), push → seq 2.
test('ack removes readings up to maxSeq') — push 3, ack(2) → size 1, peek(10)[0].clientSeq 3.
test('cap drops oldest') — max 3, push 5 → peek(10).map(r=>r.clientSeq) equals [3,4,5].
// controller.test.ts  (fake power via simulatedPowerSource, memoryStore, now = () => t)
test('start logs heartbeat not change') — start() → one reading kind 'heartbeat', state 'on'.
test('power change logs change and is urgent') — power.set(false) → last reading {kind:'change', state:'off'}; onQueued called with true.
test('paused ignores power changes') — pause(); power.set(false) → last reading kind 'pause'; tick() adds nothing.
test('resume logs current state') — pause(); power.set(false); resume() → last reading {kind:'resume', state:'off'}.
test('paused survives reload') — pause(); new SensorController(sameStore…).start() → status().paused true, no new reading.
test('simulated flag is set from the power source') — every reading.simulated === true for simulatedPowerSource.
// uploader.test.ts (fake fetch)
test('2xx acks exactly what was sent') — queue 3, fetch 200 → size 0; queue 600 → first call sends 500, size 100 after.
test('network error keeps readings') — fetch rejects → status 'offline', size unchanged.
test('500 keeps readings') — status 'error', code 500, size unchanged.
test('401 reports unauthorized') — status 'unauthorized', size unchanged.
test('second call while first in flight does not double-send') — two concurrent calls → fetch called once.
```

- [ ] **Step 2: Run `npm test`.** Expected: new tests FAIL.

- [ ] **Step 3: Implement** the modules, then the components and page.

- [ ] **Step 4: Run `npm test`.** Expected: PASS.

- [ ] **Step 5: Run all four checks.** Expected: pass.

- [ ] **Step 6: Manual check** with `npm run dev` on `http://localhost:3000/sensor?sim=1` (localhost counts as secure): Start demo sensor → Power off → status flips to LIGHT OFF and the queued count returns to 0 after upload (needs `.env.local`; if absent, note it in the report and confirm the queue grows instead). Record what you saw.

- [ ] **Step 7: Report** `docs/codex/reports/03-sensor-client.md`. Do not commit.

**Checkpoint after Task 3 (user + Claude):** deploy to Vercel, open `/sensor?demo=1` on the laptop in Chrome/Edge over HTTPS at 100% battery, pull the charger → LIGHT OFF within seconds; plug back → LIGHT ON; Claude confirms the readings in the database.

---

### Task 4: Supply engine

**Files:**
- Create: `src/lib/supply/types.ts`, `src/lib/supply/engine.ts`, `src/lib/supply/testHelpers.ts`
- Test: `src/lib/supply/engine.test.ts`

**Interfaces:**
- Consumes: Task 1 constants, time helpers, `BAND_MINIMUM_HOURS`.
- Produces:

```ts
export interface EngineReading { sensorId: string; kind: ReadingKind; state: PowerState | null; atMs: number; seq: number }
export type MinuteState = 'on' | 'off' | 'unknown';
export interface DayStats { date: string; partial: boolean; minutes: MinuteState[] /* 1440; future minutes of today 'unknown' */;
  coveredMinutes: number; onMinutes: number; singleSensorMinutes: number; coverage: number;
  measuredHours: number | null; sufficient: boolean }
export interface Verdict { kind: 'broken' | 'kept' | 'insufficient'; averageHours: number | null; sufficientDays: number; bandMinimum: number }
export interface Outage { startMs: number; endMs: number | null /* null = ongoing */; startUncertain: boolean; endUncertain: boolean; durationMinutes: number }
export interface SupplyResult {
  days: DayStats[];            // the 7 complete Lagos days before today, oldest first
  today: DayStats;             // partial
  verdict: Verdict;
  outages: Outage[];           // over days + today, oldest first; runs crossing midnight are one outage
  now: { state: MinuteState; sinceMs: number | null; sensorsOnline: number };
  confidence: { sensorCount: number; coverage: number /* over the 7 days */; mostlySingleSensor: boolean };
  quietWhileOff: { sensorId: string; atMs: number }[];
}
export function computeSupply(input: { readings: EngineReading[]; band: Band; nowMs: number }): SupplyResult;
// testHelpers.ts — seq auto-increments
export function hb(sensorId: string, fromMs: number, toMs: number, state: PowerState, everyMin = 5): EngineReading[]; // at from, from+5m, … strictly before to
export function change(sensorId: string, atMs: number, state: PowerState): EngineReading;
export function pause(sensorId: string, atMs: number): EngineReading;
export function resume(sensorId: string, atMs: number, state: PowerState): EngineReading;
```

**Algorithm (spec §4.4, decisions pinned):**
- Minute `m` of a day covers `[dayStart + m·60 s, +60 s)`; a sensor's state for minute `m` is evaluated **at the minute's start instant**: latest reading with `atMs ≤ t` (ties by `seq`); if it is a `pause` → unknown; else if `t − atMs ≤ 15 min` → its state; else unknown.
- Blip filter per sensor: a run of `off` exactly **1 minute** long with `on` on both sides becomes `on`.
- Feeder per minute: 0 known → unknown; 1 → that state (+1 `singleSensorMinutes`); ≥ 2 → majority, tie → unknown.
- Today: coverage denominator = elapsed whole minutes since today's start (0 → coverage 0); `partial = true`; `sufficient = false`; `measuredHours` computed when coverage ≥ 0.8.
- `measuredHours = 24 × onMinutes / coveredMinutes`, unrounded; `null` when coverage < 0.8.
- Outage `startUncertain` if the minute before the run is unknown or the run starts at the window start; `endUncertain` if the minute after is unknown; `endMs = null` (ongoing) if the run includes the last elapsed minute of today.
- `quietWhileOff`: for each sensor, every time its state goes from `off` to unknown by staleness (not pause), add `{sensorId, atMs}` of its last reading before the gap.
- `now.state` = feeder state at `nowMs`; `sinceMs` = start of the current run of that state; `sensorsOnline` = sensors with a known state at `nowMs`.
- Callers pass readings from `windowStart − 15 min` (`windowStart` = start of the first of the 7 days).

- [ ] **Step 1: Write the failing tests** — all with `nowMs = lagosMs('2026-12-15','12:00')`, band `A`, day under test `2026-12-14` unless stated.

```ts
test('no readings → all unknown, insufficient') — days.length 7; days[6].date '2026-12-14'; today.date '2026-12-15'; today.partial true; verdict.kind 'insufficient'; now.state 'unknown'.
test('one sensor always on') — hb('s1', lagosMs('2026-12-08','00:00'), nowMs, 'on') → every day onMinutes 1440, measuredHours 24; verdict {kind:'kept', averageHours:24, sufficientDays:7}; confidence {sensorCount:1, coverage:1, mostlySingleSensor:true}.
test('outage measured') — on until 20:00, change off 20:00, hb off 20:05–23:00, change on 23:00, hb on after → day onMinutes 1260, measuredHours 21.
test('quiet sensor is unknown not off') — hb on 00:00–10:00 (last 09:55) then hb on from 14:00 → unknown minutes 229, coverage 1211/1440, measuredHours 24, sufficient true.
test('pause makes unknown') — hb on to 10:00, pause 10:00, resume 11:00 'on', hb on from 11:05 → unknown minutes 60, onMinutes 1380.
test('one-minute blip ignored') — hb on to 21:05, change off 21:04:10, change on 21:05:40, hb on from 21:10 → onMinutes 1440.
test('two-minute off counts') — change off 21:04:10, change on 21:06:40 (hb adjusted) → onMinutes 1438.
test('majority of three') — s1 on, s2 on, s3 off all day → onMinutes 1440, singleSensorMinutes 0.
test('tie is unknown') — s1 on, s2 off all day → coveredMinutes 0.
test('coverage below 0.8 is insufficient') — hb on 00:00–19:00 only → coveredMinutes 1151, measuredHours null, sufficient false.
test('verdict broken') — 12–14 Dec each on 00:00–12:00, off 12:00–24:00 (continuous heartbeats) → verdict {kind:'broken', averageHours:12, sufficientDays:3}.
test('two sufficient days are not enough') — same pattern on 13–14 Dec only → verdict.kind 'insufficient', averageHours null.
test('outage across midnight is one outage') — off from 13 Dec 22:00 to 14 Dec 02:00 → exactly one outage with startMs lagosMs('2026-12-13','22:00'), endMs lagosMs('2026-12-14','02:00'), durationMinutes 240.
test('ongoing outage') — 15 Dec hb on to 11:00, change off 11:00, hb off to 12:00 → now {state:'off', sinceMs: lagosMs('2026-12-15','11:00'), sensorsOnline:1}; last outage endMs null.
test('quiet while off is marked') — 14 Dec on to 20:00, change off 20:00, hb off 20:05–20:30 then nothing → quietWhileOff contains {sensorId:'s1', atMs: lagosMs('2026-12-14','20:25')}.
```

- [ ] **Step 2: Run `npm test -- engine`.** Expected: FAIL.
- [ ] **Step 3: Implement `computeSupply`** — sort readings per sensor once, sweep minutes with a pointer per sensor (≈ 11,520 minutes × sensors).
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Run all four checks.** Expected: pass.
- [ ] **Step 6: Report** `docs/codex/reports/04-supply-engine.md`. Do not commit.

---

### Task 5: Feeder page

**Files:**
- Modify: `src/lib/server/feeders.ts`
- Create: `src/app/feeder/[slug]/page.tsx`, `src/components/feeder/{LiveStatus,VerdictCard,DayChart,Timeline,OutageLog,AutoRefresh,DemoBanner}.tsx`
- Test: `src/lib/server/feeders.test.ts`

**Interfaces:**
- Consumes: `computeSupply`, `SupplyResult`, `getDb`, format/time helpers.
- Produces:
  - `getFeederBySlug(slug): Promise<{ id: string; slug: string; name: string; disco: DiscoCode; band: Band; isDemo: boolean } | null>`
  - `loadFeederReadings(feederId: string, sinceMs: number, fetchPage?: (from: number, to: number) => Promise<EngineReading[]>): Promise<EngineReading[]>` — pages of 1,000 ordered by `id` until a short page; `fetchPage` is injectable for tests (default queries readings joined to the feeder's sensors, `at ≥ sinceMs`; `seq` = `client_seq`).
  - `type FeederView = { feeder: …getFeederBySlug result; supply: SupplyResult; bandMismatch: boolean }`; `loadFeederView(slug: string, nowMs: number): Promise<FeederView | null>`

- [ ] **Step 1: Write the failing test**

```ts
test('loadFeederReadings paginates past 1000 rows') — fake fetchPage returns 1000, 1000, 345 rows → result length 2345; fetchPage called with (0,999), (1000,1999), (2000,2999).
```
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement** the loaders (`bandMismatch` = any sensor's `claimed_band` ≠ feeder band) and the page per spec §3.5: header with promise line ("Band A promises at least 20 h/day"); `LiveStatus` (On/Off/Unknown, "since HH:MM", sensors online); `VerdictCard` with copy "Promise broken — 11.4 h/day measured over 5 days (promise: 20)", "Promise kept", "Not enough data yet", the confidence line ("3 sensors · 92% of the time covered", plus "mostly one sensor" when flagged) and "Some hosts reported a different band" when `bandMismatch`; `DayChart` (SVG bars per day, line at band minimum, insufficient days hatched and labelled "not enough data"); `Timeline` (today + yesterday, 24 h strips coloured on/off/unknown, quiet-while-off markers); `OutageLog` (start, end or "ongoing", duration, "about" on uncertain edges); action links (Share on X → Task 9, Evidence pack → Task 8, "Add a sensor here" → `/sensor`); `AutoRefresh` (client, `router.refresh()` every 30 s); `DemoBanner` when `isDemo`. Unknown slug → `notFound()`.
- [ ] **Step 4: Run all four checks.** Expected: pass.
- [ ] **Step 5: Report** `docs/codex/reports/05-feeder-page.md`. Do not commit.

---

### Task 6: DEMO history and feeder list

**Files:**
- Create: `src/lib/demo/history.ts`, `scripts/seed-demo.ts`, `src/lib/feeders/summary.ts`, `src/app/feeders/page.tsx`
- Modify: `src/lib/server/feeders.ts`, `package.json` (script `seed:demo` = `tsx scripts/seed-demo.ts`)
- Test: `src/lib/demo/history.test.ts`, `src/lib/feeders/summary.test.ts`

**Interfaces:**
- Produces:
  - `generateDemoReadings(opts: { nowMs: number; sensorIds: string[]; seed: number }): EngineReading[]` — deterministic; covers the 7 complete days + today up to `nowMs`; heartbeats every 5 min; 2–3 outages per day totalling 8–12 h; sensors agree except ±1–3 min edges.
  - `type FeederSummary = { slug: string; name: string; disco: DiscoCode; band: Band; verdict: Verdict; sensorsOnline: number; outageMinutes7d: number; shortfall: number | null /* bandMinimum − averageHours when verdict ≠ insufficient */ }`
  - `sortFeederSummaries(list: FeederSummary[]): FeederSummary[]` — verdict ≠ insufficient first by shortfall descending, then the rest by name.
  - `loadFeederSummaries(nowMs): Promise<FeederSummary[]>` (non-DEMO), `loadCounters(nowMs): Promise<{ sensorsOnline: number; feedersTracked: number; outageHours: number }>` (non-DEMO; outageHours = Σ outageMinutes7d / 60, one decimal)
  - `npm run seed:demo` — loads `.env.local`, deletes sensors on the `demo` feeder whose `user_agent = 'demo-seed'` (and their readings), creates 3 such sensors, inserts `generateDemoReadings(...)` with `simulated = true`. Safe to re-run; run it again before filming.

- [ ] **Step 1: Write the failing tests**

```ts
test('demo history is deterministic') — same opts twice → deep equal.
test('demo history reads as broken Band A') — computeSupply on it → verdict.kind 'broken', 10 ≤ averageHours ≤ 16, sufficientDays 7.
test('sort puts biggest shortfall first and insufficient last') — shortfalls [2, 8, null] → order [8, 2, null].
```
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement**, then `/feeders` per spec §3.4 (search by DisCo + name, rows with feeder, DisCo, band, measured h/day, promise, sensors online, verdict badge; DEMO excluded).
- [ ] **Step 4: Run all four checks.** Expected: pass.
- [ ] **Step 5: Report** `docs/codex/reports/06-demo-and-list.md`. Do not commit.

---

### Task 7: Manual reports

**Files:**
- Create: `src/lib/supply/reports.ts`, `src/lib/server/reports.ts`, `src/app/api/reports/route.ts`, `src/app/report/page.tsx`
- Modify: `FeederView` + `loadFeederView` (add reports), `Timeline`, `OutageLog`
- Test: `src/lib/supply/reports.test.ts`, extend `schema.test.ts`

**Interfaces:**
- Produces:
  - `ReportSchema` → `{ feederSlug: string; state: PowerState; deviceKey: string /* uuid */ }`
  - `insertReport(input, nowMs): Promise<'created' | 'not_found' | 'cooldown'>` — cooldown = same `device_key` + feeder within 10 min.
  - `loadReports(feederId, sinceMs): Promise<{ state: PowerState; atMs: number }[]>`
  - `attachNeighbourCounts(outages: Outage[], reports: { state: PowerState; atMs: number }[]): (Outage & { neighbourReports: number })[]` — counts `off` reports within ±15 min of `startMs` plus `on` reports within ±15 min of `endMs`.
  - `FeederView` gains `reports` and `outages` with `neighbourReports`.
  - `POST /api/reports` → 201 / 404 / 429 / 400.

- [ ] **Step 1: Write the failing tests** — `attachNeighbourCounts`: off report 10 min after start counts; off report 16 min after start does not; on report 5 min before end counts; ongoing outage only counts start reports.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement**, then `/report` per spec §3.3: `FeederPicker` with `allowNew={false}` and the "add a sensor instead" hint; two big buttons **Light don go** / **Light don come**; device key in `localStorage` `lp.deviceKey`; friendly messages for 201/404/429. Timeline shows report markers; outage rows show "N neighbours reported".
- [ ] **Step 4: Run all four checks.** Expected: pass.
- [ ] **Step 5: Report** `docs/codex/reports/07-reports.md`. Do not commit.

---

### Task 8: Evidence pack

**Files:**
- Create: `src/lib/letter.ts`, `src/app/feeder/[slug]/evidence/page.tsx`, `src/components/feeder/EvidenceForm.tsx`
- Test: `src/lib/letter.test.ts`

**Interfaces:**
- Produces: `buildComplaintLetter(input: { feederName: string; discoName: string; band: Band; bandMinimum: number; averageHours: number; sufficientDays: number; coveragePct: number; sensorCount: number; fromDate: string; toDate: string; customer: { name?: string; account?: string; address?: string; phone?: string; date?: string } }): { subject: string; paragraphs: string[] }`

- [ ] **Step 1: Write the failing tests** — for Band A, average 11.44, 5 days: text contains "20 hours", "11.4 hours", "5 days", "reclassif", "compensation", "NERC Forum Office", and "These measurements are independent evidence, not an official meter record."; does **not** match `/NERC\/\d{4}/`, `/₦|N\d/` or `/within \d+ (days|hours)/`; empty customer fields leave visible blanks (`________`), not "undefined".
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the letter (spec §4.6) and the page (spec §3.6): last 7 complete days; summary, daily table, outage log, methodology + limitations paragraph (spec §7), generation time and feeder URL; client-only `EvidenceForm` for the five personal fields (no `<form>` submit, no fetch, no storage); letter rendered **only** when `verdict.kind === 'broken'`, otherwise an explanation; "Download PDF" button calls `window.print()`; print CSS hides controls; DEMO watermark on every printed page for the DEMO feeder.
- [ ] **Step 4: Run all four checks.** Expected: pass.
- [ ] **Step 5: Report** `docs/codex/reports/08-evidence.md`. Do not commit.

---

### Task 9: Landing page, share card, design pass

**Files:**
- Create: `src/lib/share.ts`, `src/app/feeder/[slug]/opengraph-image.tsx` (+ `twitter-image.tsx` re-exporting it)
- Modify: `src/app/page.tsx`, `src/app/layout.tsx` (metadata, fonts), feeder page share button
- Test: `src/lib/share.test.ts`

**Interfaces:**
- Produces: `shareText(v: { feederName: string; discoName: string; band: Band; verdict: Verdict; isDemo: boolean }): string`, `shareUrl(text: string, url: string): string` → `https://x.com/intent/tweet?text=…&url=…`

- [ ] **Step 1: Write the failing tests** — broken: text contains the band, the minimum and the average to one decimal; insufficient: contains no digits other than those in the feeder name; DEMO: starts with "DEMO:"; `shareUrl` encodes both parameters.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement** the share helpers and card (spec §3.7: feeder, DisCo, band, "Promise: 20 h · Measured: 11.4 h/day", sensor and day counts; "Not enough data yet" when insufficient; DEMO banner on DEMO), then the landing page (spec §3.1: headline "You pay for 20 hours. Prove what you got.", live counters from `loadCounters`, the three actions, "Try the demo", how-it-works, honesty note) and the visual design pass. Claude supplies the visual direction in this task's prompt.
- [ ] **Step 4: Run all four checks.** Expected: pass.
- [ ] **Step 5: Report** `docs/codex/reports/09-landing-share.md`. Do not commit.

---

### Task 10: Submission readiness

**Files:**
- Create/Modify: `README.md`, any fixes from QA

- [ ] **Step 1:** README: one-line pitch, problem, how it works, screenshots, live link, how to run locally, honesty/limitations (spec §7), roadmap, team, and **credits** (Next.js, Supabase, Tailwind, zod, Vitest, any other libraries; Claude for planning/review and Codex for implementation).
- [ ] **Step 2:** QA pass on the deployed site at phone and laptop widths: every page loads, no console errors, DEMO never appears in `/feeders` or counters, evidence pack prints cleanly.
- [ ] **Step 3: Run all four checks.** Expected: pass.
- [ ] **Step 4: Report** `docs/codex/reports/10-submission.md`. Do not commit.

---

## Schedule

| Day | Tasks |
|---|---|
| Mon 14 | 1, 2, 3 → deploy → laptop check |
| Tue 15 | 4 · field-test sensor running · post the call for Nigerian hosts |
| Wed 16 | 5, 6 |
| Thu 17 | 7, 8 |
| Fri 18 | 9 · borrowed-Android check |
| Sat 19 | 10 · video rough cut |
| Sun 20 | re-run `seed:demo`, pause the field-test sensor, film, post on X, submit by 18:00 WAT |
