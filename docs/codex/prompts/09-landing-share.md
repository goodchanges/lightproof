# Codex Task 09 — Landing page, share card, design pass (+ fixes from review 08)

You are implementing **Task 9** of LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–8 are done, reviewed and committed. Do not change `src/lib/supply/engine.ts` or any numbers logic.

Judges score **Design** and **Pitch** at 25% each, and most people will arrive from a post on X, on a phone. This task makes the first impression. Keep it honest, fast and calm — no stock photos, no fake numbers.

## Read first
1. `AGENTS.md` — Next.js 16.5. **Read** `node_modules/next/dist/docs/` for: the `opengraph-image` / `twitter-image` file conventions and `ImageResponse` (`next/og`), `metadataBase`, `not-found`, and `icon` files, before writing them.
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — **§3.1**, **§3.7**, §3.8, **§7**, §11 (the 2-minute demo script).
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — Global Constraints, **Task 9**.
4. `docs/codex/reviews/08-evidence.md` (Step 0 fixes).
5. Reuse: `loadCounters`, `loadFeederView`, `VerdictCard`, `DemoBanner`, `formatHours`, `discoName`, `BAND_MINIMUM_HOURS`, the existing dark style.

## Step 0 — fixes from review 08 (do first, with tests)
1. `buildComplaintLetter`: add a closing paragraph `"Yours faithfully,\n{customer name or ________}"` before the disclaimer (disclaimer stays the last paragraph). Test it.
2. `buildComplaintLetter`: when called for DisCo `OTHER`, the recipient line is "To: Customer Care, your electricity distribution company". Pass the DisCo **code** in (add an optional `discoCode?: DiscoCode` to the input; existing tests keep working). Test it.
3. `/feeders`: when a DisCo or name filter is active and nothing matches, show "No feeders match your search." with the add-a-sensor link; keep "No feeders yet. Be the first to add a sensor." for an empty, unfiltered list.

## A. Share helpers — `src/lib/share.ts` (+ `share.test.ts`)
- `shareText({ feederName, discoName, band, verdict, isDemo })` and `shareUrl(text, url)` exactly as in the plan's Interfaces block.
- Wording:
  - broken: `"{feederName} ({discoName}) is Band {band}: promised at least {min} h of light a day, measured {avg} h/day over {n} days. Independent proof by LightProof."`
  - kept: `"{feederName} ({discoName}) is Band {band}: measured {avg} h/day over {n} days, meeting the {min} h promise. Tracked by LightProof."`
  - insufficient: `"Tracking light on {feederName} ({discoName}) with LightProof. Add a sensor to help build the record."` (no digits except those in the feeder name).
  - DEMO: prefix `"DEMO: "`.
- `shareUrl` → `https://x.com/intent/tweet?text=…&url=…` with both parameters encoded via `URLSearchParams`.
- Tests: the plan's four, plus kept wording and that `avg` uses one decimal (`formatHours`).
- Feeder page: replace the `#` Share on X link (remove the `TODO(Task 9)`) with `shareUrl(shareText(...), absoluteFeederUrl)`, opening in a new tab (`target="_blank" rel="noopener noreferrer"`). Use the same site-URL logic as the evidence page (move `siteUrl()` into a shared server helper, e.g. `src/lib/server/siteUrl.ts`, and use it in both).

## B. Share card — `src/app/feeder/[slug]/opengraph-image.tsx` (+ `twitter-image.tsx` re-exporting it)
- 1200×630 `ImageResponse`. Dark background `#0a0a0b`, white/zinc text, mint `#87c7a5`, coral `#cb8a7c`, the LightProof mark (arc + pulse line, same SVG paths as the header).
- Content (spec §3.7): feeder name (large, wraps to 2 lines max, then ellipsis), DisCo · Band, then the hero line:
  - broken: **"Promise: 20 h · Measured: 13.7 h/day"** with the measured number in coral; subline "{n} days · {sensors} sensor(s) · {coverage}% covered";
  - kept: same line, measured number in mint;
  - insufficient: **"Not enough data yet"** — never a number.
- DEMO feeder: an amber band across the top: "DEMO DATA — NOT A REAL FEEDER".
- Unknown slug: return a generic LightProof card (no throw).
- Also add a site-wide card `src/app/opengraph-image.tsx` (+ twitter) with the headline "You pay for 20 hours. Prove what you got." and the mark.
- In `layout.tsx` set `metadataBase` from `NEXT_PUBLIC_SITE_URL` (fallback `http://localhost:3000`) so image URLs are absolute; `twitter: { card: "summary_large_image" }`.
- Fonts: if `ImageResponse` needs a font file, load Geist from `node_modules` or a local file in the repo — no network fetch at render time.

## C. Landing page — `src/app/page.tsx` (replace the scaffold completely)
`force-dynamic`. Sections, top to bottom:
1. **Header**: LightProof mark + wordmark; links "Feeders" and "Report light".
2. **Hero**: eyebrow "Band A electricity, measured" · headline **"You pay for 20 hours. Prove what you got."** · one sentence: "LightProof turns an old phone or laptop on charge into a power sensor, so your street gets independent proof of how many hours of light it really gets." · three actions:
   - primary (mint, large): **Turn an old phone or laptop into a sensor** → `/sensor`
   - secondary: **Report light now** → `/report`
   - secondary: **Find your feeder** → `/feeders`
   - small text link: **Try the demo →** `/sensor?demo=1`
3. **Live counters** from `loadCounters(Date.now())` (DEMO excluded): "{n} sensors online · {n} feeders tracked · {n} hours of outages logged this week", tabular numbers, a small pulsing mint dot next to "sensors online" (respect `prefers-reduced-motion`). If everything is 0, still show the zeros — never invent numbers.
4. **See it working**: a real preview of the DEMO feeder: render `VerdictCard` from `loadFeederView('demo', now)` inside a card with the `DemoBanner`, plus a link "Open the demo feeder →" `/feeder/demo`. If DEMO is missing, hide the section.
5. **How it works** — 3 steps, each with a small inline SVG illustration in the same line style as the logo (1.5–2 px strokes, mint accent):
   1. "Plug in an old phone or laptop" — "Open LightProof in Chrome or Edge, pick your feeder, leave it charging."
   2. "It notices when the light goes" — "When the socket loses power, the device switches to battery. LightProof records the minute."
   3. "Get proof, not guesses" — "Hours per day, every outage, and a printable complaint letter when the promise is broken."
6. **Honest note** (spec §7) titled "What this is, and isn't": the four limitations as short bullets, starting with "Independent evidence, not an official meter record."
7. **Footer**: "Built for Zura Hack: Beta Edition" · "Source code" → `https://github.com/goodchanges/lightproof` · "All times in WAT".

## D. Design pass (all pages)
- Keep the established identity: dark `zinc-950` background, Geist Sans / Geist Mono, mint = light, coral = no light, amber only for warnings/demo. One shared header across `/`, `/feeders`, `/feeder/[slug]`, `/report` and the evidence page's screen view (extract `src/components/SiteHeader.tsx`; the sensor screen keeps its full-screen layout but gets the same mark).
- **Live status wording** on the feeder page: **"Light on"** / **"Light gone"** / **"Unknown"** (was On / Off / Unknown), "since HH:MM WAT". This is the line filmed in the demo ("Light gone 21:04").
- Custom `src/app/not-found.tsx` in the same style: "We couldn't find that page." with links Home / Find your feeder.
- Icon: replace the scaffold `src/app/favicon.ico` with `src/app/icon.svg` (the mark on a dark rounded square). Delete the unused scaffold files `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` (check nothing imports them).
- Focus styles visible on every interactive element (mint ring); colour contrast AA on text; all tap targets ≥ 44 px.
- Mobile-first: perfect at 375 px; generous spacing; no horizontal overflow anywhere.

## Manual check
You may run the app locally, but **never open, print or copy `.env.local`** and do not write to the database. Check `/`, `/feeders`, `/feeder/demo`, `/feeder/other-field-test-outside-nigeria`, `/report`, `/sensor`, an unknown URL (custom 404) at 375 px and 1366 px. Open `/feeder/demo/opengraph-image`, the field-test card and `/opengraph-image` and look at the PNGs. Click Share on X and confirm the intent URL text. Record what you saw (include the share text for DEMO).

## Rules
- Do **not** commit, push or rewrite git history. Do not edit `docs/` except your report.
- No new runtime dependencies unless unavoidable (say why under Deviations).
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass, and every test named above exists and passes.

## Report
Create `docs/codex/reports/09-landing-share.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Manual check**, **Deviations from the plan** ("None" if none), **Open questions / risks**.
