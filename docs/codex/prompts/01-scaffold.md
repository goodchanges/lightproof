# Codex Task 01 — Scaffold, shared rules, database schema

You are implementing **Task 1** of the LightProof project in `E:\zura` (Windows, PowerShell, Node 25, npm).

## Read first (in this order)
1. `docs/superpowers/specs/2026-12-14-lightproof-design.md` — what the product is.
2. `docs/superpowers/plans/2026-12-14-lightproof.md` — read **Global Constraints**, **Review Focus**, **File map**, and **Task 1** carefully.

## Your job
Do **Task 1 only**, step by step, exactly as written in the plan:
- Scaffold the Next.js app in `E:\zura` (root). Keep `docs/` and `.gitignore` intact; if `create-next-app` overwrites `.gitignore`, make sure the result still ignores `node_modules/`, `.next/` and `.env*` while allowing `.env.example`.
- Add Vitest, the `typecheck` and `test` scripts, and the vitest aliases described in the plan.
- Write the tests from Task 1 Step 2 first, see them fail, then implement `src/lib/{constants,types,bands,discos,feederName,time,format}.ts` and `src/lib/server/db.ts`.
- Write `supabase/migrations/0001_init.sql` exactly per the spec §5.2 plus the extra constraints, RLS and DEMO feeder row listed in Task 1 Step 5. The DEMO `name_key` must equal `feederNameKey('DEMO — LightProof test feeder')`.
- Write `.env.example` (names only, no values).

Do **not** start Task 2 or build any pages beyond what `create-next-app` generates.

## Rules
- Do **not** run `git commit`, `git push`, or anything that rewrites git history. Leave all changes uncommitted.
- Do not edit anything under `docs/` except creating your report (below).
- Never write real secrets anywhere. Do not create `.env.local`.
- Use npm (not pnpm/yarn). Commands must work in PowerShell.
- You need internet for `npx create-next-app` and `npm install` — request approval if your sandbox blocks it.
- If anything in the plan is impossible or clearly wrong, do the closest safe thing and list it under **Deviations** in your report. Do not silently change names, signatures or values from the plan.

## Done when
All of these pass, run from `E:\zura`:
```
npm run typecheck
npm run lint
npm test
npm run build
```
and every test listed in Task 1 Step 2 exists and passes.

## Report
Create `docs/codex/reports/01-scaffold.md` with:
1. **Summary** — 2–3 lines.
2. **Files created/changed** — list.
3. **Commands run** — each command with its result (pass/fail, test counts).
4. **Deviations from the plan** — with reasons (write "None" if none).
5. **Open questions / risks** — anything Claude should check.
