# LightProof Task 3 — Sensor client

## Summary

Added `/sensor` with feeder setup, a battery monitor, pause and resume, a DEMO simulator and a persistent upload queue.
All four required checks passed. Chrome completed the live DEMO sequence with four accepted simulated readings and no browser exceptions.

## Files created/changed

- Added `src/lib/sensor/storage.ts`, `src/lib/sensor/queue.ts`, `src/lib/sensor/credentials.ts` and `src/lib/sensor/uploader.ts`.
- Added `src/lib/sensor/power.ts`, `src/lib/sensor/controller.ts`, `src/lib/sensor/wakeLock.ts` and `src/lib/sensor/useSensor.ts`.
- Added `src/lib/sensor/storage.test.ts`, `src/lib/sensor/queue.test.ts`, `src/lib/sensor/controller.test.ts` and `src/lib/sensor/uploader.test.ts`.
- Added `src/components/FeederPicker.tsx`, `src/components/sensor/SensorApp.tsx`, `src/components/sensor/SetupForm.tsx`, `src/components/sensor/SensorScreen.tsx` and `src/app/sensor/page.tsx`.
- Created `docs/codex/reports/03-sensor-client.md`. Existing tracked files, including the landing page, API, dependencies and other documentation, are unchanged.

## Commands run

Ran from `E:\zura` in PowerShell. Repeated checks are grouped here.

| Command | Result |
| --- | --- |
| `Get-Content`, `Get-ChildItem`, `Get-Command`, `git status --short --branch` | Read the prompt, Next.js instructions and installed guides, spec, plan, review and relevant app files. Started with a clean tree. |
| `New-Item` and `Set-Content` | Created all four test files first, then the eight client modules, components and page. |
| `npm test` before implementation | Expected failure. All four new suites failed to resolve missing modules. The existing 34 tests passed. |
| `npm test` after implementation | Passed 53/53 across 11 files. Added a replacement-sensor isolation regression test during review. |
| `npm run typecheck` | Passed, including Next.js route type generation. |
| `npm run lint` | Passed without warnings. |
| `npm test` in the final checks | **54/54 passed across 11 files.** All 15 specified tests and 5 additional sensor tests passed alongside the 34 existing tests. |
| `npm run build` | Passed. Next.js listed `/sensor` as dynamic. All four checks passed again after the final spacing changes. |
| `npm cache ls playwright` and `npm.cmd exec --offline --yes --package=playwright@1.63.0` | Found cached packages. The offline launch failed with ENOTCACHED for registry metadata. Retried with `--prefer-offline` and launched installed Chrome 159 without changing project dependencies. |
| `npm run dev -- --hostname localhost --port 3000` and `npm.cmd exec --prefer-offline --yes --package=playwright@1.63.0 --call='node --input-type=module -'` | Live simulator check passed. Details below. |
| `node --import tsx --input-type=module -` with inline checks | Passed fake battery availability, refusal, level, change and unsubscribe checks. Verified missing, refused, released and reacquired wake locks, including cleanup after a late grant. Isolated form rendering showed five checkboxes, both browser menu paths, the charging hint and disabled Start. |
| `Get-NetTCPConnection`, `Get-CimInstance`, `Stop-Process` and `node node_modules/next/dist/bin/next dev --hostname localhost --port 3000` | A remaining test worker initially occupied the port. Confirmed its identity before cleanup. An extra mocked reload exceeded 12 seconds. Repeated on a fresh worker with a longer wait and passed twice, including the final layout check. Verified port 3000 was released. |
| `git diff --check`, `git diff --exit-code --quiet`, `git diff --cached --quiet`, `git ls-files`, `Select-String`, `git status --short --branch --untracked-files=all` | Passed. A broad text scan matched the English word “any” in a comment. The type-specific check found no use of the TypeScript type. All changes remain unstaged and uncommitted. |

## Manual check

Used headless Chrome with Playwright on **only** `http://localhost:3000/sensor?sim=1`. The live run allowed one `{demo:true}` registration and required every reading to carry `simulated:true`. The screen showed the DEMO banner and SIMULATED badge.

| Action | Observed screen in Lagos time | API result |
| --- | --- | --- |
| Start demo sensor | LIGHT ON since 14:59 WAT | Registration 201. Initial heartbeat accepted, queued 0. |
| Power off | LIGHT OFF since 14:59 WAT | Change accepted, queued 0. |
| Pause — I'm unplugging on purpose | PAUSED since 14:59 WAT | Pause accepted, queued 0. |
| Reload while paused | Still PAUSED | No extra reading or registration. |
| Resume with power still off | LIGHT OFF since 15:00 WAT | Resume accepted, queued 0. |

All four upload responses were HTTP 200, each with 1 accepted, 0 duplicates and 0 rejected. Observed sequences 1–4. The live run left one DEMO sensor and its four simulated readings. No real feeder was registered. I did not open, print or copy `.env.local`.

**Additional checks with mocked API responses** used the same simulator URL. A network failure and a 500 retained both readings until the online event drained them. Power changes while paused produced no readings. Restoring power highlighted Resume, and resuming used the current state. A 401 displayed a warning and prevented retries while preserving the queue. Canceling Stop kept the sensor, and confirming Stop cleared its local data. After adjusting the footer and small-screen spacing, the sensor screen fit 320 × 640, 375 × 667, 390 × 844 and 1366 × 768 without scrolling.

## Deviations from the plan

- The Superpowers workflows named in the plan were unavailable locally. Followed the numbered steps directly with independent read-only reviews.
- The browser check used Playwright to operate Chrome and inspect the visible state and upload results. All required actions ran against the live DEMO API. Later checks used intercepted responses to avoid additional live writes.

## Open questions / risks

- Physical charger behavior at 100% battery, device sleep, Android behavior and deployed HTTPS operation remain unverified. The simulator reports a fixed full battery.
- The real setup and feeder search were not exercised against live services under the DEMO-only instruction. The next physical-device check remains with the builder and Claude.
- All local keys start with `lp.real.` or `lp.demo.`. Sensor data is further scoped by registration ID so an old acknowledgement cannot erase a replacement sensor’s queue. The sequence counter and readings share a single storage write. Simultaneous recording in multiple tabs for the same registration has not been verified.
