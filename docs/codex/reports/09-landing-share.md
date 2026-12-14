# Task 09 — Landing page, share cards and design pass

## Summary

- Fixed the three review 08 issues first. The letter signs off with the customer's name or a blank before the final disclaimer. DisCo `OTHER` gets a generic recipient. Empty filtered and unfiltered lists give distinct messages and both offer a sensor link.
- Replaced the scaffold with the pitch, four actions, live counters, a clearly labelled DEMO verdict and daily chart, illustrated setup steps, limitations and footer. The hero renders while the two independent data requests load. Both use the same request time. The existing counters exclude DEMO.
- Added encoded Share on X intents, a shared public URL helper for the feeder and evidence pages, and 1200 × 630 PNG cards for the site and individual feeders. The images use the Geist font bundled in Next.js. No new dependencies.
- Shared the mark and navigation, kept the sensor in its full-screen layout, added the SVG icon and custom 404, and refined status text, keyboard focus, contrast and target size. The supply engine, measurement rules and database code are unchanged.

## Files created/changed

| Area | Paths |
| --- | --- |
| Letters and evidence | `src/lib/letter.ts`, `src/lib/letter.test.ts`, `src/components/feeder/EvidenceForm.tsx`, `src/app/feeder/[slug]/evidence/page.tsx` |
| Directory and feeder | `src/app/feeders/page.tsx`, `src/app/feeders/page.test.tsx`, `src/app/feeder/[slug]/page.tsx`, `src/components/feeder/LiveStatus.tsx`, `src/components/feeder/Timeline.tsx` |
| Sharing | `src/lib/share.ts`, `src/lib/share.test.ts`, `src/lib/server/siteUrl.ts`, `src/components/ShareCard.tsx` |
| Metadata routes | `src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`, `src/app/feeder/[slug]/opengraph-image.tsx`, `src/app/feeder/[slug]/twitter-image.tsx` |
| Landing page | `src/app/page.tsx`, `src/app/page.test.tsx`, `src/components/SensorIllustration.tsx` |
| Site identity and layout | `src/app/layout.tsx`, `src/app/globals.css`, `src/app/icon.svg`, `src/app/not-found.tsx`, `src/components/LightProofMark.tsx`, `src/components/SiteHeader.tsx` |
| Reporting and sensing | `src/app/report/page.tsx`, `src/components/report/ReportForm.tsx`, `src/components/FeederPicker.tsx`, `src/components/sensor/SetupForm.tsx`, `src/components/sensor/SensorApp.tsx`, `src/components/sensor/SensorScreen.tsx` |
| Removed scaffold assets | `src/app/favicon.ico`, `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg` |
| Report | `docs/codex/reports/09-landing-share.md` |

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- src/lib/letter.test.ts src/app/feeders/page.test.tsx` | Five expected failures before the fixes. All 10 passed afterwards. |
| `npm test -- src/lib/share.test.ts` | Failed first on the absent module. All six passed after implementation, including exact kept and broken wording, whole-hour formatting, insufficient data, DEMO and parameter encoding. |
| `npm test -- src/app/page.test.tsx` | Passed with mocked zero counters and no DEMO feeder. |
| `npm run typecheck` | Passed after correcting the test's optional search parameter type. |
| `npm run lint` | Passed. |
| `npm test` | 115 tests passed across 21 files. |
| `npm run build` | Passed. The landing page and both feeder images are dynamic. Both site images and the SVG icon are static. |
| `node --import tsx --input-type=module -` | Rendered local long-name and kept fixtures with external fetches blocked. Checked all three live status labels with a fixed WAT timestamp. |
| `node -` with local production Next.js and Playwright | Read-only browser checks and image comparisons described below. X intents were fulfilled locally. |
| `rg`, `git status`, `git diff --check` | Confirmed no scaffold references before deletion, reviewed scope and checked whitespace. |

## Manual check

I opened the production build locally in Chrome at **375 px and 1366 px**. Only GET and HEAD requests were allowed. No sensor was started, no report was submitted and nothing was written to the database.

| Page | Observed |
| --- | --- |
| `/` | The headline and actions appeared before live data. The snapshot showed 1 sensor online, 1 feeder tracked and 0.0 hours of outages logged this week. The dot pulsed normally and stopped with reduced motion. The amber DEMO preview matched the feeder verdict and daily chart. |
| `/feeders` | The field test appeared and DEMO was excluded. A nonmatching query showed “No feeders match your search.” and the sensor link. Automated checks also cover a DisCo-only filter and an empty unfiltered list. |
| `/feeder/demo` | Amber warning, live state “Unknown” during inspection and a broken Band A promise. The synthetic week showed 13.7 h/day against 20 over seven days, three sensors and 100% coverage. |
| `/feeder/other-field-test-outside-nigeria` | The field-test label was visible. Live supply showed “Light on” with a WAT time. The weekly verdict said “Not enough data yet” with zero sufficient days. |
| `/report` and `/sensor` | The picker, report actions, setup checklist and start control fit both screens. The sensor kept its separate header with the same mark. Also checked `/sensor?demo=1`. |
| `/feeder/demo/evidence` | Confirmed the new recipient and live fictional signature before the disclaimer. The printed view hid navigation, buttons and inputs. The DEMO watermark remained visible. The displayed feeder URL matched the share URL. |
| `/unknown-task9` | HTTP 404 with “We couldn't find that page.” and Home and Find your feeder links. |

I clicked **Share on X** for DEMO and the field test. Each opened a new tab with the expected text and absolute feeder URL. No request reached X. The DEMO prefix and the stored feeder name both include “DEMO”. The decoded text was

> DEMO: DEMO — LightProof test feeder (Other) is Band A: promised at least 20 h of light a day, measured 13.7 h/day over 7 days. Independent proof by LightProof.

The field-test intent contained no numerical claims.

> Tracking light on Field test (outside Nigeria) (Other) with LightProof. Add a sensor to help build the record.

I inspected the site, DEMO and field-test Open Graph PNGs. The site showed the two-line headline and mark. DEMO had a full-width amber warning and coral measurement. The field-test card showed “Not enough data yet” without supply figures. All three routes and an unknown feeder returned 1200 × 630 PNGs. Their Twitter images matched byte for byte. The unknown feeder returned the site card. The HTML contained absolute image URLs and `summary_large_image`.

An isolated kept fixture showed a mint measurement and “1 sensor”. An accented long name and an 80-character unbroken name each stopped at two lines with an ellipsis. The offline renders made zero external requests. A separate fixed-time render confirmed “Light on”, “Light gone” and “Unknown” with “since 21:04 WAT”.

The layout checks covered 320, 360, 375, 390, 412, 640, 768, 1024 and 1366 px. I fixed wrapping on the desktop actions, improved disabled report button contrast and restricted the start button transition to its background so keyboard focus appears immediately. The final run found no horizontal overflow, undersized visible targets or missing mint focus outlines on the tested screens. Checkbox measurements included the clickable label. Computed HTML text colours passed the contrast checks at 375 and 1366 px. No browser page errors occurred.

## Deviations from the plan

The two Superpowers workflows named in the plan were unavailable locally. I followed the numbered steps directly, with an independent read-only accessibility and mobile review. No functional requirement was skipped.

## Open questions / risks

- X's live preview and cache were not tested. The local checks cover the intent, page metadata and image responses.
- The image renderer replaces characters outside the local font's supported Latin text and punctuation with an ellipsis to avoid remote font or emoji lookups. Full names remain intact on the page and in the share text.
- Browser checks used headless Chrome and the available data. The kept verdict, zero counters, missing DEMO and “Light gone” were verified with isolated inputs. The contrast checks cover visible HTML text in the inspected states and do not constitute a full accessibility audit.
