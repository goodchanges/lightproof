# Codex Task 10 — Submission readiness (+ two fixes from review 09)

You are implementing **Task 10**, the last task of LightProof, in `E:\zura` (Windows, PowerShell, npm). Tasks 1–9 are done, reviewed and committed, and the app is deployed at **https://lightproof-1imi.vercel.app**. Do not change `src/lib/supply/engine.ts` or any numbers logic.

## Read first
1. `AGENTS.md`.
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — §1–§3 (pitch and pages), **§7** (honesty), §8 (constraints: credit libraries and AI tools), §11 (demo).
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — **Task 10**.
4. `docs/codex/reviews/09-landing-share.md` (Step 0 fixes).

## Step 0 — fixes from review 09 (with tests)
1. `shareText`: when `isDemo`, remove a leading `DEMO — ` or `DEMO - ` (case-insensitive) from the feeder name inside the text, so it reads "DEMO: LightProof test feeder (Other) is Band A: …". Test it.
2. Share card name: collapse runs of whitespace to one space before rendering (the DEMO card shows "LightProof  test feeder" with two spaces). Test the helper if it is a pure function; otherwise check the PNG.

## A. `README.md` (replace the scaffold README completely)
Plain, confident, honest. Sections:
1. **LightProof** — one line: "You pay for 20 hours. Prove what you got." + one sentence on what it is. Links: **Live app** (https://lightproof-1imi.vercel.app), **Demo feeder** (`/feeder/demo`), **Try sensing** (`/sensor?demo=1`).
2. **The problem** — Band A customers pay the highest tariff for a promise of at least 20 hours of supply a day (measured weekly); customers have no independent record of what they actually got. Keep it factual, no statistics or order numbers that are not in the spec.
3. **How it works** — the three steps from the landing page, then a short technical paragraph: browser Battery Status API (`chargingchange`) in Chrome/Edge on a device kept on charge; minute-by-minute engine; majority across sensors; 15-minute staleness; 80% day coverage; 3 of 7 days for a verdict; quiet time is left out (favours the DisCo).
4. **What you can do** — sensor, manual reports ("Light don go / Light don come"), feeder list, feeder page, evidence pack + complaint letter, share card.
5. **Screenshots** — capture with Playwright from the **deployed** site into `docs/screenshots/` (PNG, ≤ 400 KB each): `landing.png` (desktop 1366×768), `feeder-demo.png` (desktop), `feeder-demo-mobile.png` (375×812), `evidence-demo.png` (desktop), `report-mobile.png` (375×812). Read-only GETs only; do not start a sensor or submit a report. Reference them with relative paths.
6. **Honesty and limitations** — the four §7 bullets verbatim in meaning; DEMO data is synthetic and always labelled.
7. **Privacy** — no names, phone numbers, addresses, GPS or IPs stored; sensor tokens stored only as hashes; evidence-pack personal fields never leave the browser.
8. **Run it locally** — Node 20+, `npm install`, copy `.env.example` → `.env.local` (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`), apply `supabase/migrations/0001_init.sql` in the Supabase SQL editor, `npm run dev`, `npm run seed:demo -- --all`, checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. Never include real keys or URLs of the database.
9. **Project structure** — a short tree of the important folders (`src/app`, `src/lib/supply`, `src/lib/sensor`, `src/lib/server`, `scripts`, `supabase`, `docs`).
10. **Roadmap** — native Android sensor (screen-off), estate/association dashboards, billing-month evidence ranges, journalist/regulator data export, more feeders via hosts in Nigeria.
11. **Built for Zura Hack: Beta Edition** (December 2026), Social impact track. **Team**: Ayush Kumar Verma.
12. **Credits** — libraries: Next.js, React, TypeScript, Tailwind CSS, Supabase (`@supabase/supabase-js`), zod, Vitest, tsx, Geist font (`next/font`, `next/og`), Playwright (screenshots/QA only). AI tools: **Claude (Anthropic)** — idea, design, implementation plan, every task prompt and code review; **Codex (OpenAI)** — implementation of each task. Process: `docs/codex/prompts/` (prompts), `docs/codex/reports/` (Codex reports), `docs/codex/reviews/` (reviews). Sources for the Band A rules: NERC (link only the sources already cited in the spec, if any; otherwise none).
13. **License** — MIT, and add a `LICENSE` file (MIT, 2026, Ayush Kumar Verma).

## B. QA pass on the deployed site (read-only)
With Playwright/Chrome against **https://lightproof-1imi.vercel.app** at 375×812 and 1366×768, GET only: `/`, `/feeders`, `/feeders?q=demo`, `/feeder/demo`, `/feeder/demo/evidence`, `/feeder/other-field-test-outside-nigeria`, `/report`, `/sensor`, `/sensor?demo=1`, an unknown URL, `/opengraph-image`, `/feeder/demo/opengraph-image`. Record for each: HTTP status, console errors, horizontal overflow, title. Confirm DEMO is absent from `/feeders` and from the landing counters, and that `og:image` on `/feeder/demo` is an absolute `https://lightproof-1imi.vercel.app/...` URL. Print `/feeder/demo/evidence` to PDF (`page.pdf`) and confirm the watermark and hidden controls. Fix any real defect you find (and list it); do not redesign.

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report and `docs/screenshots/`.
- **Never open, print or copy `.env.local`.** Do not write to the database; do not run `seed:demo`.
- No new runtime dependencies.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass; README, LICENSE and the five screenshots exist; QA table complete.

## Report
Create `docs/codex/reports/10-submission.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **QA table** (page × width: status, console errors, overflow), **Deviations from the plan** ("None" if none), **Open questions / risks**.
