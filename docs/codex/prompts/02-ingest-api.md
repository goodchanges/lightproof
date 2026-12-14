# Codex Task 02 — Review fixes + sensor registration, readings ingest, feeder search API

You are implementing **Task 2** of LightProof in `E:\zura` (Windows, PowerShell, npm). Task 1 is done and committed.

## Read first
1. `AGENTS.md` (Next.js 16 note).
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — especially §4.2, §4.3, §5.2, §5.3.
3. `docs/superpowers/plans/2026-12-14-lightproof.md` — **Global Constraints** (updated), **Review Focus**, **File map**, **Task 2**.
4. `docs/codex/reviews/01-scaffold.md` — the review of your Task 1.

## Step 0 — fixes from review 01 (do these first)
1. In `next.config.ts`, remove `cacheComponents: true` and `partialPrefetching: true`. Keep the Tailwind turbopack rule. Confirm `npm run build` still passes.
2. In `src/lib/feederName.ts`, make `feederNameKey` normalise with `NFKD` and strip combining marks (`\p{M}`) before the existing rules. Add this test to `src/lib/feederName.test.ts` and keep the existing three passing:
   ```ts
   expect(feederNameKey('Ọ̀bá Road')).toBe('oba road');
   expect(feederSlug('IBEDC', 'Ọ̀bá Road')).toBe('ibedc-oba-road');
   ```

## Then do Task 2 exactly as written in the plan
- Write the Task 2 Step 1 tests first and see them fail, then implement `src/lib/readings/schema.ts`, `src/lib/readings/accept.ts`, `src/lib/server/tokens.ts`, `src/lib/server/sensors.ts`, `src/lib/server/feeders.ts` (only `searchFeeders` in this task) and the three route handlers.
- Use the exact names, signatures, status codes and rules from the plan's Task 2 **Interfaces** block. Use the constants from `src/lib/constants.ts`; never inline the numbers.
- zod v4 is installed — use its v4 APIs.
- Every `src/lib/server/*` module starts with `import 'server-only'`.
- Route handlers return JSON errors as `{ "error": "<short message>" }`. Never echo tokens or token hashes in responses or logs.
- `POST /api/readings`: individual bad readings are **rejected and counted**, never a 400 for the whole batch. Only a bad envelope is a 400.
- The DEMO feeder already exists in the migration; `registerSensor({demo:true})` must never create it.

Do **not** build any pages or start Task 3.

## Rules
- Do **not** commit, push or rewrite git history. Leave changes uncommitted.
- Do not edit `docs/` except creating your report.
- No real secrets anywhere; do not create `.env.local`. There is no live database yet — that is fine; Claude will test the routes against the real database after review.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations**.

## Done when
From `E:\zura`, all pass:
```
npm run typecheck
npm run lint
npm test
npm run build
```
and every test listed in Task 2 Step 1 plus the Step 0 test exists and passes.

## Report
Create `docs/codex/reports/02-ingest-api.md` with: **Summary**, **Files created/changed**, **Commands run** (with results), **Deviations from the plan** ("None" if none), **Open questions / risks**.
