# Review 09 — Landing page, share cards, design pass

**Verdict: PASS** (two cosmetic fixes carried into prompt 10, Step 0)

## Checked by Claude
- Read `share.ts`, `siteUrl.ts`, the feeder and site `opengraph-image` / `twitter-image` routes, the `letter.ts` fixes, `LiveStatus`, `layout.tsx` (`metadataBase`, `summary_large_image`).
  - Review 08 fixes in: "Yours faithfully," + name/blank before the disclaimer; `OTHER` → "your electricity distribution company"; filtered empty list → "No feeders match your search."
  - Share text never shows a number without a verdict; unknown slug → generic card; no new dependencies; engine untouched.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 115/115 ✅, build ✅.
- Production build against live data:
  - Share images 200 `image/png`: site card ("You pay for 20 hours. Prove what you got."), DEMO card (amber "DEMO DATA — NOT A REAL FEEDER" band, "Promise: 20 h · Measured: 13.7 h/day" in coral, "7 days · 3 sensors · 100% covered"), field-test card ("Not enough data yet", no number), unknown feeder → generic card.
  - Page meta: absolute `og:image` / `twitter:image` on the production domain, `twitter:card = summary_large_image`.
  - 375 px sweep, no horizontal overflow on `/`, `/feeders`, `/feeder/demo`, `/feeder/other-field-test-outside-nigeria`, `/report`, `/sensor`, `/sensor?demo=1`, `/feeder/demo/evidence`, unknown URL (404).
  - Live status wording: field test "Light on since 18:03 WAT · 1 sensor online"; DEMO "Unknown since 18:35 WAT" (seed quiet, as designed).
  - Landing at 375 px and desktop: hero, actions, live counters (1 · 1 · 0.0), DEMO preview, how-it-works, honest note.

## Fixes for prompt 10 (Step 0)
1. DEMO share text reads "DEMO: DEMO — LightProof test feeder (Other) …" — the word DEMO twice. When `isDemo`, drop a leading "DEMO — " / "DEMO - " from the feeder name inside the text (keep the "DEMO: " prefix).
2. DEMO share card renders "LightProof  test feeder" with a double space (the card's name rendering). Collapse whitespace so names render with single spaces.
