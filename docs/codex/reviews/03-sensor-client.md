# Review 03 — Sensor client

**Verdict: PASS**

## Checked by Claude
- Read all of `src/lib/sensor/*`, `FeederPicker`, `SensorApp`, `SetupForm`, `SensorScreen` and `/sensor`.
- Local checks: typecheck ✅, lint ✅, tests 54/54 ✅, build ✅ (`/sensor` dynamic).
- Rules from plan Task 3 confirmed in code: heartbeat on start (not change); change on power events; nothing recorded while paused; resume records the current state; paused survives reload; per-mode prefixes `lp.real.` / `lp.demo.` plus per-sensor sub-prefix; uploader acks only what it sent, keeps the queue on offline/5xx/401 and stops retrying on 401; single in-flight upload; constants used, not inlined; spec copy verbatim (unsupported message, five checklist items with Chrome/Edge paths, "Plug in to start", LIGHT ON/OFF, PAUSED, Pause/Resume, SIMULATED, Power off/on, Stop this sensor).
- **In the browser myself** (production build, in-app Chromium): `/sensor` shows the setup form with all five checklist items; `/sensor?sim=1` → Start demo sensor → LIGHT ON "since 15:11 WAT" → Power off → LIGHT OFF, queued 0, last upload 15:11.
- **Database**: the new DEMO sensor holds exactly seq 1 heartbeat `on` and seq 2 change `off`, both `simulated: true`, timestamps correct (14:11Z = 15:11 WAT). No real feeders exist.

## Still to verify on a real device (deploy checkpoint)
- Wake lock showed "unavailable" in the embedded preview browser. Expected there; must show as held in real Chrome/Edge over HTTPS.
- Real charger pull at 100% battery on the laptop.

## Notes (no change needed now)
- Opening the same sensor in two tabs would record twice. Tell hosts: one tab only.
- Feeder search fires on each keystroke (no debounce) — fine at this scale.
