# LightProof Task 2 — Review fixes and ingest API

## Summary

Removed both cache flags, kept the Tailwind rule and fixed accent folding for feeder names and slugs.
Implemented sensor registration, authenticated reading uploads and non-DEMO feeder search. Typecheck, lint, all 34 tests and the production build passed.

## Files created/changed

- Updated `next.config.ts`, `src/lib/feederName.ts` and `src/lib/feederName.test.ts` for review 01.
- Updated `src/lib/constants.ts` with the battery bounds, feeder name lengths, search limit, slug suffix length and token byte count.
- Added `src/lib/readings/schema.ts`, `src/lib/readings/accept.ts`, `src/lib/readings/schema.test.ts` and `src/lib/readings/accept.test.ts`.
- Added `src/lib/server/tokens.ts`, `src/lib/server/tokens.test.ts`, `src/lib/server/sensors.ts` and `src/lib/server/feeders.ts`.
- Added `src/app/api/sensors/route.ts`, `src/app/api/readings/route.ts` and `src/app/api/feeders/route.ts`.
- Created `docs/codex/reports/02-ingest-api.md`. No pages, migrations or existing documentation changed.

## Commands run

Ran in PowerShell from `E:\zura`. Repeated inspections and checks are grouped below.

| Command | Result |
| --- | --- |
| `Get-Content`, `Get-ChildItem`, `Select-String`, `git status --short --branch` | Passed. Read the prompt, instructions, spec, updated plan, review, installed Next.js guidance and relevant source. The starting tree was clean. |
| `Set-Content`, `Add-Content`, `New-Item` | Applied the review fixes first. Created the three new test files before implementing their modules. |
| `npm run build` after removing the flags | Passed. The Tailwind Turbopack rule stayed intact. |
| `npm test -- feederName` | Expected failure before the fix, with 1 failed and 3 passed. Passed 4/4 after NFKD decomposition and mark removal. Both `Ọ̀bá Road` assertions passed. |
| `npm test` before Task 2 implementation | Expected failure. Three suites could not resolve the missing schema, classifier and token modules. All 13 tests in the four existing suites passed. |
| `npm test` after implementation | Passed 32/32 in seven files, including the specified boundaries, original indexes and token checks. |
| `npm test -- schema` | Passed 12/12 after adding two registration guard tests. |
| `npm.cmd exec --offline --yes --package=@electric-sql/pglite --call='node --conditions=react-server --import tsx --input-type=module -'` | Passed 30 handler response checks with 43 intercepted Supabase REST requests. Used an inline adapter, dummy settings and the migration in memory. |
| `npm run typecheck` | Passed both runs, including route type generation. |
| `npm run lint` | Passed both runs. |
| `npm test` in the full checks | Passed 32/32 initially and **34/34 in seven files** on the final run. |
| `npm run build` in the full checks | Passed both runs. Next.js listed all three API endpoints as dynamic. |
| `git check-ignore -v -- .env.local`, `git diff --check`, `git diff --exit-code -- docs src/app/page.tsx src/app/layout.tsx supabase`, `git diff --cached --exit-code`, `git status --short --branch --untracked-files=all` | Passed. Git ignores the local env file. All five server files start with the server-only import. No logging calls or trailing whitespace found in changed source. Nothing staged or committed. |

The offline checks covered feeder reuse, concurrent creation, slug collisions, separate claimed bands, hash-only storage, invalid credentials, mixed and entirely rejected batches, DEMO isolation, search ordering and limits, and generic database errors. Retrying 500 readings returned 0 accepted, 500 duplicates and 0 rejected. A missing DEMO row returned 500 and stayed missing.

## Deviations from the plan

- Registration also rejects names that normalize to an empty key and the reserved DEMO key under `OTHER`. This avoids merging unrelated punctuation-only names and keeps DEMO registration explicit. Both cases have regression tests.
- The sequence validator uses positive PostgreSQL-compatible 32-bit integers. An oversized sequence counts as one invalid reading instead of failing the database write for the entire batch.
- The two Superpowers workflows named in the plan were unavailable. Followed the numbered steps directly with independent read-only reviews.

## Open questions / risks

- Hosted Supabase and PostgREST remain unverified. Claude should confirm the joined feeder flag, duplicate counts and missing-DEMO behavior against the real service after review. The inline adapter exercised the actual handlers and Supabase client locally.
- The 201 registration response supplies the newly generated token once as required. Only the hash goes to storage. No supplied credentials or hashes are echoed in errors or logs.
- An ignored `.env.local` appeared during the task. I did not create, edit or inspect its contents. The first full build passed without it. Next.js detected it on the final build. The route checks used only intercepted requests.
