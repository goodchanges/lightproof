# Review 05 — Feeder page

**Verdict: PASS**

## Checked by Claude
- Read `feeders.ts` (loader), the page and all seven components.
  - Pagination: pages of 1,000 via `.range`, stops on a short page; sensor ids also paginated; batches of 100 sensor ids; results re-sorted by id. The engine sorts per sensor anyway, so order cannot change results.
  - `loadFeederView`: window = Lagos midnight − 7 days, readings from 15 min before; band mismatch via `claimed_band ≠ band`; unknown slug → `null` → `notFound()`.
  - `force-dynamic`; one `cache()`d snapshot shared by metadata and page; `nowMs` taken once per request.
  - Copy matches spec §3.5 (promise line, verdict texts, "Needs 3 full days with at least 80% coverage — N so far", confidence line, "mostly one sensor", band-mismatch line, "about", "ongoing", empty outage state, demo banner).
  - Dates: Lagos date strings formatted in UTC, so weekday labels cannot shift with the server timezone.
  - Timeline compresses minutes into runs; today's future part is left empty.
  - No sensor ids, user agents or tokens rendered.
- Local checks: typecheck ✅ (exit 0), lint ✅ (exit 0), tests 74/74 ✅, build ✅ (`/feeder/[slug]` dynamic).
- Browser, production build against the **live database**:
  - `/feeder/other-field-test-outside-nigeria` (the builder's real field-test sensor): "On since 18:03 WAT · 1 sensor online", "Not enough data yet — 0 so far", today's strip shows unknown then on from 18:03, no outages.
  - `/feeder/demo`: demo banner, "Unknown", outage log "about Mon 14 · 15:01 → about Mon 14 · 15:27, 26 min" from the earlier simulator test.
  - 375 px: single column, no horizontal overflow (scrollWidth = 375). 1366 px: verdict and chart side by side.
  - Unknown slug → HTTP 404.

## Notes for later tasks
- The 404 page and any page without its own metadata still show the scaffold title "Create Next App" → fixed in Task 6 (root layout metadata).
- "0 sensors · 0% covered" on a brand-new feeder is correct (confidence counts the 7 complete days only); it fills in from tomorrow.
