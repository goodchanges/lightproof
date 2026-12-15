# LightProof — submission checklist

Deadline: **Sun 20 Dec 2026, 23:59 WAT**. Aim to submit by **18:00 WAT**.

## Every day until Sunday — keep the field test alive
- The field-test sensor runs in its own Chrome window: lid open, charger in, LightProof in "Always keep these sites active".
- Tap **Pause** before you unplug on purpose, **Resume** when you plug back in.
- A day only counts with **≥ 80% coverage**: no more than about **4 h 48 min** paused, asleep or offline per day.
- The sensor started Mon 14 Dec 18:03 WAT but stopped reporting at 20:48 WAT that night, so Tue 15 cannot reach 80%. **Restart it on Tue 15 and keep it running.** If Wed 16, Thu 17 and Fri 18 each reach 80%, the field test gets a **real verdict from Sat 19 Dec 00:00 WAT**. Check it at `/feeder/other-field-test-outside-nigeria`.

## Optional but valuable — real hosts in Nigeria (post today)
> Do you pay for Band A electricity in Lagos or Abuja? I'm building LightProof for #zurahack: an old phone or laptop left on charge becomes a power sensor, so your street gets independent proof of how many hours of light it really gets. Need a few hosts with a spare Android phone or laptop + Chrome. Takes 2 minutes: https://lightproof-1imi.vercel.app/sensor @zura_hack

## Sunday — filming the 2-minute video
**Set up (10 min before):**
1. Field-test window: tap **Pause** (you are about to switch the socket off).
2. In PowerShell, in `E:\zura`: `npm run seed:demo -- --all` (fresh DEMO week; removes old demo devices).
3. Plug the laptop into the wall socket you will switch off. Open a **new** Chrome window: `https://lightproof-1imi.vercel.app/sensor?demo=1` → **Start demo sensor** → it shows **LIGHT ON**.
4. On your phone open `https://lightproof-1imi.vercel.app/feeder/demo` → it shows **Light on · 1 sensor online**.

**Shots (spec §11):**
1. 0:00–0:15 — Hook: "Band A customers pay for at least 20 hours of light a day. Nobody checks."
2. 0:15–0:45 — Switch the socket off on camera → laptop shows **LIGHT OFF** in seconds → pull down to refresh the phone (or wait up to 30 s) → **Light gone since HH:MM**.
3. 0:45–1:20 — The DEMO feeder: "Promise broken — 13.7 h/day over 7 days", chart, outage log. Then the field test, introduced honestly: "a real sensor at my home, outside Nigeria, running since Monday."
4. 1:20–1:45 — **Get evidence pack** → complaint letter (DEMO watermark) → **Download PDF**.
5. 1:45–2:00 — What's next: native Android sensor, estates, journalists, regulators. "You pay for 20 hours. Prove what you got."

**After filming:** switch the socket back on → **Stop** the demo sensor → **Resume** the field-test sensor.

## Submit
1. GitHub → `goodchanges/lightproof` → **Settings → General → Danger Zone → Change visibility → Public**. (History checked: no secrets ever committed.)
2. Post the video on X (≤ 2 min) with **#zurahack** and **@zura_hack**, plus the live link `https://lightproof-1imi.vercel.app`.
3. Submit on the hackathon page: live link, public repo link, X post link, and the README as the write-up (it credits the tools used: Claude and Codex, and all libraries).
