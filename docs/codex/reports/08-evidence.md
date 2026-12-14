# Task 08 — Evidence pack and report cooldown

## Summary

Fixed the report cooldown first. The lookup, descending sort and remaining-time calculation now use the server-written `at` timestamp. The inclusive ten-minute cutoff returns a one-second wait, and the maximum `Retry-After` is 600 seconds.

Added a dynamic evidence page for the last seven complete Lagos days. Its metadata and content share one request-scoped feeder view. The pack uses the feeder verdict, confidence, daily estimates and outage record. It excludes outages starting today. A continuing outage stops at “Period end (00:00)” in the pack, with only its in-period duration and confirmations of its actual start. A genuine restoration exactly at midnight keeps its recorded end.

The five optional fields live in React state. The complaint letter and copy action appear only for a broken promise. The letter uses a fixed template, leaves visible blanks and explains when rounding makes a shortfall look like an exact match. Download PDF uses the browser print dialog. The DEMO banner appears on screen and a diagonal watermark repeats on every printed DEMO page.

## Files created/changed

| File | Change |
| --- | --- |
| `src/lib/server/reports.ts` | Fixed the timestamp source and clamped retry seconds. |
| `src/lib/server/reports.test.ts` | Checked the column, inclusive boundary, upward rounding and future-time cap. |
| `src/lib/letter.ts` | Added the pure complaint template and formatting helpers. |
| `src/lib/letter.test.ts` | Tested wording, forbidden patterns, customer blanks, Band C, singular/plural counts and rounding. |
| `src/app/feeder/[slug]/evidence/page.tsx` | Added the server-rendered pack, metadata, period handling, measurement tables and limitations. |
| `src/app/feeder/[slug]/evidence/evidence.module.css` | Added route-scoped table, A4 print and watermark styles. |
| `src/components/feeder/EvidenceForm.tsx` | Added browser-only fields, live letter, verdict explanations, clipboard and print controls. |
| `docs/codex/reports/08-evidence.md` | Added this report. |

## Commands run

| Command | Result |
| --- | --- |
| `npm test -- src/lib/server/reports.test.ts` | Three cooldown cases failed against the old implementation. All six tests passed after the fix. The mocked retry values were 1, 61 and 600 seconds. |
| `npm test -- src/lib/letter.test.ts` | First failed because the letter module did not exist. All five tests passed after implementation. |
| `npm run typecheck` | Passed, including Next route type generation. |
| `npm run lint` | Passed. |
| `npm test` | Passed all 103 tests in 18 files. |
| `npm run build` | Passed. Next classified `/feeder/[slug]/evidence` as dynamic. |
| `node node_modules/next/dist/bin/next start --hostname localhost --port 3000` with Playwright and Chrome | Verified the production build against the requested pages with GET-only browser requests, then used an isolated local fixture server for edge cases. Temporary servers stopped and port 3000 was clear. |
| `pdftoppm` and `python -B -` using PyMuPDF and pypdf | Rendered and inspected all nine final A4 pages. Verified watermark presence, absence of controls, filled and blank fields, and all 84 stress-test rows. |
| `git diff --check`, `git diff --cached --quiet`, `git status --short --branch --untracked-files=all` | No whitespace errors or staged changes. Git printed Windows line-ending warnings. The engine was unchanged. |

## Manual check

### Read-only browser checks

- [DEMO evidence](http://localhost:3000/feeder/demo/evidence) matched [the feeder page](http://localhost:3000/feeder/demo) for Mon 07 Dec – Sun 13 Dec 2026. The **simulated** record showed a broken Band A promise, 13.7 h/day over 7 days against 20, 3 sensors and 100% coverage. The daily hours matched in order (13.8, 15.0, 13.5, 13.9, 14.1, 13.1, 12.6). All 15 outage rows matched the feeder log. The feeder page had three additional entries for today.
- [Field-test evidence](http://localhost:3000/feeder/other-field-test-outside-nigeria/evidence) showed 0 of 3 sufficient days, the insufficient-data explanation, no recorded outages, no letter and no copy button. This is the field test outside Nigeria.
- Both pages fit at **375 px** and **1366 px** without horizontal overflow. An unknown slug returned HTTP 404. Verified the title, generated WAT time, feeder URL, back link and conditional DEMO banner.
- Fictional values for all five fields appeared immediately in the letter. Editing and copying produced no requests, storage writes or URL changes. Reload restored five blanks. Intercepted clipboard text matched the displayed letter, clipboard denial showed manual-copy guidance and Download PDF called `window.print()`.
- The initial print inspection caught a repeated “feeder” suffix and a missing separator in the summary. Both were corrected and rechecked. The blank and completed DEMO previews each had two white A4 pages with black text, no controls and a light-grey diagonal DEMO watermark on both pages. The one-page field-test preview showed the entered value and four blanks without a watermark.

### Local fixtures

- A kept Band C promise showed the required explanation without a letter or copy action. A broken average that rounded to 20.0 retained the engine verdict and explained the rounding.
- A 23:50 start continuing past midnight contributed 10 minutes. The clipped and ongoing cases counted one start confirmation. The actual midnight restoration counted both start and end confirmations. Today's separate outage was excluded.
- An 84-outage DEMO fixture printed all rows over four A4 pages, with repeated table headers, intact rows and the watermark on every page. Each fixture used one feeder lookup for the page and its metadata.

## Deviations from the plan

The named Superpowers workflows were unavailable locally. I followed the numbered steps directly and used an independent read-only review. No functional requirements were skipped. The print styles are in a route-local CSS module to avoid changing other pages.

## Open questions / risks

- The cooldown was verified using mocked database responses. No live report was submitted and no database writes were made.
- Chrome PDF output was verified using Playwright. Physical printers and other browsers may paginate differently.
- The optional fields are intentionally lost on reload. A user-initiated copy or print includes the entered details.
