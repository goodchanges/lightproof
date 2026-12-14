# LightProof — Design

- **Date:** 2026-12-14 (Mon)
- **Status:** Approved 2026-12-14 (laptop-first revision)
- **Event:** Zura Hack: Beta Edition (online). Submissions close **Sun 20 Dec 2026, 23:59 WAT**.
- **Track:** Social impact
- **Judging:** Impact, Execution, Design, Pitch (25% each). "A working demo beats a perfect deck."
- **Submission needs:** public code repo, demo video on X (max 2 min, `#zurahack`, tag `@zura_hack`), write-up crediting libraries and AI tools, screenshots or live link.

---

## 1. Intent

Nigerian electricity customers are billed by "band". Band A customers pay the highest tariff
and are promised at least 20 hours of supply per day, averaged over a week. When a feeder
misses that, NERC rules say it should be downgraded and customers compensated (NERC ordered
compensation for Feb–Mar 2026 shortfalls in June 2026). Today the only record of supply hours
comes from the DisCo's own systems. Customers have no independent record.

**LightProof gives customers their own record.** Any old phone or laptop with a battery, left
plugged into a wall socket with LightProof open in Chrome or Edge, becomes a power sensor: when
grid power drops, the device stops charging, and LightProof logs the minute. Several sensors on
the same feeder corroborate each other. The result is a public feeder page ("Band A promises
20 h. Measured: 11.4 h/day") and a one-tap evidence pack the customer can attach to a complaint.

**Why it wins:** real, current, nationally felt problem; a hardware-free twist nobody else will
have; a physical demo moment (switch off the socket → dashboard flips live); a story that travels
on Nigerian X.

## 2. Users

1. **Sensor host** — a household on a known feeder with a spare device that has a battery and runs
   Chrome or Edge: an Android phone, a laptop (Windows, Mac, Linux) or a Chromebook.
2. **Reporter** — anyone (including iPhone users) who taps "Light don go / Light don come".
3. **Viewer** — anyone checking a feeder's record, on any device: residents, estate associations,
   journalists, judges.
4. **Complainant** — a customer who downloads the evidence pack to send to their DisCo.

No accounts, no logins.

**The builder has no Android phone.** Everything is built, tested and demoed on a laptop. Android
support comes free from the same code and gets one borrowed-phone check before Saturday (§10).

## 3. What users see

### 3.1 Landing page `/`
- Headline: "You pay for 20 hours. Prove what you got."
- Live counters: sensors online now, feeders tracked, outage hours logged (DEMO excluded).
- Three actions: **Turn an old phone or laptop into a sensor** → `/sensor`; **Report light now** →
  `/report`; **Find your feeder** → `/feeders`.
- A smaller **Try the demo** link → `/sensor?demo=1` (§3.8).
- Short "How it works" (3 steps with simple illustrations) and an honest note on what the data is
  and is not (§7).

### 3.2 Sensor setup and sensor mode `/sensor`
**Setup (first open on a device):**
1. Browser check. If `navigator.getBattery` is missing (iPhone, iPad, Safari, Firefox), show:
   "This device can't be a sensor. Use Chrome or Edge on an Android phone or a laptop, or report
   manually" with a link to `/report`.
2. Pick **DisCo** (fixed list, §5.4) → **Feeder name** (autocomplete from existing feeders of that
   DisCo, or create new) → **Band** (A–E, default A). No address or area is asked for.
3. Checklist the user must tick:
   - "This device has a battery and is plugged into a wall socket that gets grid (NEPA) power only —
     not generator, inverter or solar"
   - "Screen brightness turned to the lowest (the screen stays on)"
   - "Laptop: lid stays open, and LightProof stays in its own window, not a background tab"
   - "LightProof is on my browser's keep-awake list" — with exact steps shown: Chrome → Settings →
     Performance → *Always keep these sites active*; Edge → Settings → System and performance →
     *Never put these sites to sleep*
   - "I understand my readings are shown publicly for this feeder (no names or location)"
4. "Start sensor" — registers the device, stores the sensor id and secret token in `localStorage`.

With `?demo=1`, steps 2–3 are skipped and the device is registered on the DEMO feeder (§3.8).

**Sensor mode (after setup):**
- Full-screen, black background, large dim text so the screen draws little power.
- Big status: **LIGHT ON** since 18:42 / **LIGHT OFF** since 21:04 / **PAUSED** since 10:15
  (local WAT time).
- Small footer: feeder name, events waiting to upload, last successful upload, battery %.
- **Pause** button: "Pause — I'm unplugging on purpose". While paused nothing is recorded; the time
  counts as unknown, never as an outage (§4.4). A large **Resume** button replaces it. When the
  device is plugged back in while paused, the page highlights Resume.
- Requests a **screen wake lock** so the screen stays on and the device doesn't sleep; re-requests
  it when the page becomes visible again. If the wake lock is refused or lost, show a persistent
  warning.
- If the device is not charging at start, show "Plug in to start" rather than logging "off".
- Returning to `/sensor` on a registered device goes straight to sensor mode; a small menu allows
  "Stop this sensor" (clears local credentials) — no edit flows.

**Battery simulator `?sim=1`:**
- Replaces the real battery with a fake one and shows two buttons: **Power off** / **Power on**.
- For development, testing and the DEMO feeder only. Readings carry `simulated: true`; the server
  rejects simulated readings for any sensor not on the DEMO feeder (§4.3). The page shows a
  "SIMULATED" badge the whole time.

### 3.3 Manual report `/report`
- Pick DisCo and an **existing** feeder (autocomplete), remembered on the device. Reports cannot
  create feeders; if the feeder isn't listed, the page suggests adding a sensor instead.
- Two big buttons: **Light don go** / **Light don come**. One tap = one report with the current time.
- Cooldown of 10 minutes per device per feeder to limit spam.
- Manual reports never change supply-hour numbers (§4.5); they show on the feeder timeline as
  neighbour confirmations.

### 3.4 Feeder list `/feeders`
- Search by DisCo and name. DEMO excluded.
- Default sort: worst shortfall first (largest gap between promised and measured hours over the
  last 7 days), only among feeders with a verdict (§4.4); feeders without enough data listed after.
- Each row: feeder, DisCo, band, measured h/day (7-day), promise, sensors online, verdict badge.

### 3.5 Feeder page `/feeder/[slug]`
- Header: feeder name, DisCo, band, promise ("Band A promises at least 20 h/day").
- **Now:** live status (On / Off / Unknown) with "since" time, sensors online.
- **Verdict card:** "Promise broken — 11.4 h/day measured over 5 days (promise: 20)" /
  "Promise kept" / "Not enough data yet" (§4.4), with confidence line ("3 sensors · 92% of the time
  covered").
- **7-day chart:** one bar per day of measured supply hours, a horizontal line at the band
  minimum, days with insufficient coverage drawn hatched/grey and labelled.
- **Timeline (today and yesterday):** a 24-hour strip per day coloured on/off/unknown, with
  manual reports as small markers and "sensor went quiet while light was off" markers (§4.4 item 8).
- **Outage log:** table of outages (start, end, duration) for the last 7 days.
- Actions: **Share on X** (prefilled text + link), **Get evidence pack**, **Add a sensor here**.
- Auto-refresh every 30 s.
- Shows no sensor host details, ever.

### 3.6 Evidence pack `/feeder/[slug]/evidence`
- A printable page; "Download PDF" = browser print to PDF using print CSS. No server PDF.
- Covers the **last 7 complete days** (fixed; billing-month ranges are roadmap).
- Optional fields the customer fills **in the browser only, never sent to the server**: full name,
  account/meter number, address, phone, date.
- Contents: summary of measured hours vs promise, daily table, outage log, methodology and
  limitations paragraph, generation timestamp and feeder URL.
- The complaint letter (§4.6) appears **only when the verdict is "Promise broken"**. For
  "Promise kept" or "Not enough data yet", the page shows the record and explains why no letter
  is offered.

### 3.7 Share card
- Each feeder URL has an Open Graph / Twitter image: feeder, DisCo, band, "Promise: 20 h · Measured:
  11.4 h/day", sensor count, day count. When a feeder has no verdict, the card says so — it never
  shows an invented number.

### 3.8 DEMO feeder
- Exactly one feeder flagged `is_demo`, named "DEMO — LightProof test feeder", created by a seed
  script with 7 days of synthetic history from synthetic sensors.
- `/sensor?demo=1` registers a device straight onto it. Used for the on-camera socket-off moment, for
  the simulator, and for judges who want to try sensing without polluting real feeders.
- Every DEMO surface carries a visible "Demo data — not a real feeder" banner: feeder page, share
  card, evidence pack (watermark).
- Excluded from landing counters and `/feeders`.

## 4. Rules

### 4.1 Bands
Minimum average daily supply hours: **A 20, B 16, C 12, D 8, E 4.**

The band is set by the first sensor registered on a feeder. Each sensor also stores the band its
host chose (`claimed_band`). If any differ from the feeder's band, the feeder page shows "Some
hosts reported a different band".

### 4.2 What a sensor sends
- **Change** — whenever the browser's `charging` value changes: `{kind: change, state: on|off, at}`.
- **Heartbeat** — every 5 minutes while the page is alive and not paused:
  `{kind: heartbeat, state, at, batteryLevel}`.
- **Pause** — when the host taps Pause: `{kind: pause, at}` (no state). Nothing else is sent while
  paused.
- **Resume** — when the host taps Resume: `{kind: resume, state, at}` with the current state.
- `at` is the device clock time when observed. Every reading carries a per-device increasing
  `clientSeq` so retries are idempotent, and `simulated: true|false`.
- Readings are written to a local queue first and uploaded in batches (immediately on change,
  pause or resume; every 60 s otherwise; and on reconnect). Upload failures never lose readings; the
  queue keeps the most recent 5,000.
- `charging === true` → `on`; `false` → `off`.

### 4.3 Server acceptance
- Authenticated by the sensor token (bearer); server stores only a SHA-256 hash of the token.
- Reject readings with `at` more than 5 minutes in the future relative to server time, or earlier
  than the sensor's creation time minus 5 minutes.
- Reject readings with `simulated: true` unless the sensor's feeder is the DEMO feeder.
- Duplicate `(sensorId, clientSeq)` → ignored, not an error.
- Store server `receivedAt` alongside `at`. Computation uses `at`.

### 4.4 From readings to hours (pure, unit-tested function)
Computed per feeder, in **Africa/Lagos time (UTC+1, no DST)**, at **1-minute resolution**.

1. **Sensor state at minute t:** the state of that sensor's latest reading at or before t, *if* that
   reading is no older than **15 minutes**; otherwise **unknown** (sensor not reporting — battery
   died, device slept, tab killed, no data). From a `pause` reading until the next `resume`, the
   sensor is **unknown (paused)**. A sensor that is quiet or paused is never counted as an outage.
2. **Blip filter:** an `off` run shorter than **2 minutes** for a sensor is treated as `on`
   (loose cable, brief flicker).
3. **Feeder state at minute t:** among sensors with a known state:
   - 0 sensors → **unknown**
   - 1 sensor → that state, flagged **single-sensor**
   - ≥2 sensors → majority; exact tie → **unknown**
4. **Day stats:** `coveredMinutes` = minutes with known state; `onMinutes`;
   `coverage = coveredMinutes / 1440`;
   `measuredHours = 24 × onMinutes / coveredMinutes` (only when `coverage ≥ 0.8`, else the day is
   **insufficient**). For today, use minutes elapsed so far as the denominator for coverage and
   mark the day as partial; partial days do not count toward the verdict.
5. **Verdict (last 7 complete days):** needs **≥ 3 sufficient days**. `average` = mean of
   `measuredHours` over sufficient days. `average < bandMinimum` → **Promise broken**; else
   **Promise kept**. Fewer than 3 sufficient days → **Not enough data yet**.
6. **Confidence line:** distinct sensors that reported in the window, and overall coverage.
   If more than half of covered minutes were single-sensor, say "mostly one sensor".
7. **Outages:** maximal runs of feeder state `off`; runs touching unknown minutes are shown with
   "about" on the uncertain edge.
8. **Conservative by design.** Quiet and paused minutes are unknown, never off. If a battery dies
   during a long outage, those minutes drop out, so measured hours lean *upward* (in the DisCo's
   favour), and days below 80% coverage don't count at all. When a sensor's last state before going
   quiet was `off`, the timeline marks "sensor went quiet while light was off (likely battery)".
   Pitch line: *"Our numbers lean in the DisCo's favour. If LightProof says the promise is broken,
   it's broken."*

### 4.5 Manual reports
Stored and displayed as timeline markers and as a "neighbours reported" count on outage rows
(reports within ±15 min of an outage start/end). They do not affect §4.4 numbers.

### 4.6 Complaint letter (template, no AI)
Fixed text with filled numbers. It states the band, the minimum hours, the measured average,
number of days, the method (independent device sensors, coverage %), and requests: investigation,
supply that meets the band, reclassification of the feeder if the minimum is not met, and any
compensation due under NERC rules. Closes with intent to escalate to the NERC Forum Office if
unresolved. **It cites no order numbers, deadlines or amounts** — nothing that could be wrong.
A disclaimer line: "These measurements are independent evidence, not an official meter record."

## 5. Data and architecture

### 5.1 Stack (builder's calls already made)
- **Next.js (App Router) + TypeScript**, Tailwind CSS. One app for pages, API routes and share images.
- **Supabase Postgres** as the database, accessed **only from the server** with the service role key.
  No client-side Supabase access, so no RLS policies are needed for the app to work; enable RLS with
  no policies on all tables so the anon key can read nothing.
- **Vercel** hosting, deployed from a private GitHub repo. HTTPS is required: the Battery API only
  works in secure contexts (localhost counts as secure for development).
- **Vitest** for unit tests. The §4.4 engine lives in one pure module with no I/O.
- Charts: hand-written SVG or a small chart library — builder's call.

### 5.2 Tables
- `feeders` — `id uuid pk`, `slug text unique`, `disco text`, `name text`, `name_key text`
  (lower-cased, spaces/punctuation collapsed), `band char(1) check in A–E`,
  `is_demo boolean not null default false`, `created_at`. Unique `(disco, name_key)`.
- `sensors` — `id uuid pk`, `feeder_id fk`, `claimed_band char(1)`, `token_hash text`,
  `user_agent text`, `created_at`, `last_seen_at`.
- `readings` — `id bigserial pk`, `sensor_id fk`,
  `kind text check in (change, heartbeat, pause, resume)`,
  `state text null check in (on, off)` (null only for `pause`), `at timestamptz`,
  `received_at timestamptz default now()`, `battery_level real null`, `client_seq int`,
  `simulated boolean not null default false`. Unique `(sensor_id, client_seq)`.
  Index `(sensor_id, at)`.
- `reports` — `id bigserial pk`, `feeder_id fk`, `state text check in (on, off)`, `at timestamptz`,
  `device_key text` (random id kept in the reporter's browser), `received_at`.

### 5.3 API (route handlers)
- `POST /api/sensors` — `{disco, feederName, band}` or `{demo: true}` → find-or-create feeder
  (or the DEMO feeder), create sensor → `{sensorId, token, feederSlug}`.
- `POST /api/readings` — bearer token, `{readings: [...]}` (max 500 per call) → `{accepted, duplicates, rejected}`.
- `POST /api/reports` — `{feederSlug, state, deviceKey}` → 201; 404 if the feeder doesn't exist;
  429 in cooldown.
- `GET /api/feeders?disco=&q=` — autocomplete, max 10, DEMO excluded.
- Feeder pages read data server-side; computation runs per request with short caching (≤ 60 s).
- Input validation on every route (e.g. zod). Clear JSON errors.

### 5.4 DisCo list
AEDC (Abuja), BEDC (Benin), EKEDC (Eko), EEDC / MainPower (Enugu), IBEDC (Ibadan), Ikeja Electric,
JED (Jos), Kaduna Electric, KEDCO (Kano), PHED (Port Harcourt), YEDC (Yola), Aba Power, Other.

### 5.5 Privacy
No names, phone numbers, addresses, GPS or IP addresses stored. Sensors are anonymous.
Evidence-pack personal fields never leave the browser. Feeder pages show aggregates only.

## 6. Goals, non-goals, anti-goals

**Goals (must ship, in priority order)**
- P0: Sensor setup + sensor mode (wake lock, Pause, offline queue, simulator); readings API; supply
  engine with tests; feeder page with live status, verdict and 7-day chart; DEMO feeder; deployed
  live link.
- P1: Manual reports; evidence pack; feeder list; share card; landing page polish.
- P2 (only if time): Pidgin language toggle; installable app manifest.

**Non-goals:** native apps; iPhone sensing; user accounts; DisCo/NERC integrations; payments;
AI-written letters; GPS-based feeder detection; custom date ranges.

**Anti-goals (failure even if it works):**
- Any fabricated or simulated reading shown as real. Synthetic and simulated data live only on the
  DEMO feeder, always labelled, never in counters or the feeder list.
- A quiet, paused or dead sensor counted as an outage.
- Legal or regulatory claims that could be wrong (order numbers, deadlines, amounts) in the product.
- Exposing anyone's identity or location.

## 7. Honesty and limitations (shown on site and in pitch)
- Measurements are independent evidence, not an official meter record.
- Sensing needs a device with a battery and a Chromium browser (Chrome, Edge, Opera, Samsung
  Internet): Android phones, laptops, Chromebooks. iPhones and iPads can only report manually;
  desktop PCs without a battery can't sense.
- A sensor on a socket fed by a generator, inverter or solar will read "on" during outages; the
  grid-only checklist and majority across sensors limit this.
- If a battery dies during a long outage, those minutes are left out, which favours the DisCo.

## 8. Constraints
- Six days, one person orchestrating Claude (plans, prompts, reviews) and Codex (implements).
- The builder works on a Windows laptop and has no Android phone.
- All code written during the hackathon (it started 7 Dec; nothing exists yet — fine).
- Free tiers only (Vercel Hobby, Supabase Free).
- Repo must be public by submission; credit libraries and AI tools in README.

## 9. Approaches considered
| Approach | Trade-off | Decision |
|---|---|---|
| **Web app (Next.js) using the browser Battery + Wake Lock APIs, on phones and laptops** | Works from a link, no install; judges can open it; Codex builds it fast; testable on the builder's laptop. Only Chromium browsers sense; page must stay open. | **Chosen** |
| Native Android app with a foreground service listening for power connect/disconnect | Most reliable sensing, works with screen off. APK install friction, slower to build, builder has no Android phone to test on. | Roadmap ("what's next") |
| Manual crowd reports only | Simplest. Already exists (e.g. SOP Notify); data is weak and gameable. | Kept only as a supplement |

## 10. Schedule
| Day | Target |
|---|---|
| Mon 14 Dec | Repo, Supabase, Vercel set up; scaffold; sensor mode deployed; **tested on the builder's laptop: at 100% battery, plugged in, then charger pulled** |
| Tue 15 | Field-test sensor running on the builder's laptop at home (§11.1); call for Nigerian hosts posted on X and in the Zura Hack community; supply engine + tests |
| Wed 16 | Feeder page, chart, timeline, live status; DEMO feeder + seed; feeder list |
| Thu 17 | Manual reports; evidence pack |
| Fri 18 | Landing page, share card, design polish; **one 2-minute check on any borrowed Android phone** |
| Sat 19 | Device QA, README/write-up, video rough cut |
| Sun 20 | Final video posted on X; submit by **18:00 WAT** (not at the deadline) |

## 11. Demo (2 minutes)
1. 0:00–0:15 — Hook: an electricity bill showing Band A; "20 hours promised."
2. 0:15–0:45 — The laptop sits on the wall socket as a sensor on the **DEMO feeder**; switch the
   socket off on camera → the feeder page, open on a phone, flips to "Light gone 21:04" live.
3. 0:45–1:20 — Real data: Nigerian hosts' feeders if any were recruited; otherwise the field-test
   sensor's real multi-day record (§11.1), introduced honestly as a field test.
4. 1:20–1:45 — One tap: evidence pack and complaint letter (shown on the DEMO feeder, watermarked).
5. 1:45–2:00 — What's next: native app (screen-off sensing), estate associations, journalists,
   regulators.

### 11.1 Real data without a Nigerian team member
The builder is not in Nigeria and has no hosts there yet. So:
- **Field test:** from Tue 15 Dec, the builder runs a real sensor on their own laptop at home,
  registered with DisCo **Other** and feeder name **"Field test (outside Nigeria)"**. They tap
  **Pause** whenever they unplug on purpose. Its record is real, proves the sensing works over
  several days, and is never presented as a Nigerian feeder.
- **Recruit hosts:** on Tue, post a call on X (and in the Zura Hack community) for Band A households
  in Lagos/Abuja with a spare Android phone or laptop. Any who join produce real Nigerian feeder
  data, and the post builds early attention for People's Choice.
- **Never:** synthetic or simulated data outside the DEMO feeder, or field-test data described as
  Nigerian.

## 12. Build workflow (Claude ↔ Codex)
- Repo root: `E:\zura`. Git from the first task.
- Claude writes each task prompt to `docs/codex/prompts/NN-<name>.md`: goal, files, exact behaviour,
  acceptance checks (commands that must pass), what not to touch.
- The user pastes each prompt into Codex themselves and tells Claude when Codex has finished.
- Codex implements, does **not** commit, and writes `docs/codex/reports/NN-<name>.md`: files changed,
  commands run with results, deviations, open questions.
- Claude reviews the actual diff (not only the report), runs install/typecheck/lint/tests/build,
  and writes `docs/codex/reviews/NN-<name>.md` with **PASS** or **FIX** + a fix prompt.
- On PASS, the task is committed and pushed to a **private** GitHub repo on the user's account;
  the user makes it public before submitting. Vercel deploys from that repo.
- Secrets (Supabase service-role key etc.) are pasted by the user into `.env.local` and Vercel;
  `.env*` is git-ignored from the first commit.

## 13. Left to the builder
Component structure, styling details within the brief, chart implementation, exact copy beyond
what is quoted here, folder layout, choice of small libraries (zod, date handling), autocomplete UX,
synthetic history shape for DEMO (realistic on/off pattern).

## 14. Risks and checks
| Risk | Check / mitigation |
|---|---|
| A device reports `charging=false` at 100% or under a battery charge limit | Day-1 test on the builder's laptop at 100%; Android checked on a borrowed phone Fri; hosts told to turn charge limits off |
| Laptop sleeps, lid closed, or browser puts the tab to sleep | Wake lock; lid-open + own-window checklist; keep-awake site list; heartbeats; quiet sensor = unknown, never outage |
| Builder's laptop is unplugged on purpose | Pause button; paused time = unknown |
| Battery dies during long outages | Black screen + lowest brightness; conservative rule (§4.4 item 8); native app on roadmap |
| Generator/inverter sockets | Grid-only checklist; majority voting; stated limitation |
| One sensor per feeder | "single-sensor" flag and confidence line |
| Wrong device clock | Reject future readings; devices sync time automatically |
| Simulated data leaking into real feeders | Server rejects simulated readings outside DEMO; SIMULATED badge |
| No hosts in Nigeria | Field test at the builder's home; recruit on X / Zura community on Tue; DEMO feeder (labelled) for the live flip (§11.1) |
