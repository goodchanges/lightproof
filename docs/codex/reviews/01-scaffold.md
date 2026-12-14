# Review 01 — Scaffold, shared rules, database schema

**Verdict: PASS** (two small follow-ups carried into prompt 02 as Step 0)

## Checked by Claude (not from the report)
- Read every new source file, `package.json`, `next.config.ts`, `vitest.config.ts`, `.gitignore`, `.env.example` and the migration.
- Ran on this machine: `npm run typecheck` ✅, `npm run lint` ✅, `npm test` ✅ (12/12 in 4 files), `npm run build` ✅.
- `.env*` ignored, `.env.example` allowed; no secrets in the tree.
- Constants match Global Constraints (15 min stale, 5 min heartbeat, 60 s upload, 5,000 cap, 500 batch, 2 min off, 0.8 coverage, 3 days, 7 days, 10 min cooldown, ±15 min, 5 min future).
- Lagos time helpers correct at the midnight edges (tests + read).
- Migration matches spec §5.2: checks on band, claimed_band, kind, state; `(state is null) = (kind = 'pause')`; unique `(sensor_id, client_seq)` and `(disco, name_key)`; RLS on with no policies; idempotent DEMO row whose `name_key` equals `feederNameKey(DEMO_FEEDER_NAME)`.

## Follow-ups (do in prompt 02, Step 0)
1. **Turn Cache Components off.** `create-next-app` (Next 16.5.1) enabled `cacheComponents` + `partialPrefetching`. Per `node_modules/next/dist/docs/app/api-reference/file-conventions/route-segment-config/index.md`, `export const dynamic` is removed when Cache Components is on, which conflicts with the plan's `force-dynamic` rule for database pages. Remove both flags from `next.config.ts` (keep the Tailwind turbopack rule).
2. **Fold accents in feeder names.** `feederNameKey` keeps accented letters, so "Ọba Road" and "Oba Road" would become two different feeders and slugs would contain non-ASCII. Normalise with NFKD and strip combining marks before the existing rules.

## Accepted deviations
- `pretypecheck: next typegen` (needed for route types on a fresh checkout) and `"type": "module"` — fine.
- `formatClock` re-exports `lagosClock` — fine.
- ESLint 10 peer-range warnings — acceptable while lint passes.
