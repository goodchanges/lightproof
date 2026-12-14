# Review 11 — React Bits visual polish

**Verdict: PASS**, with three small visual tweaks I made myself (listed below).

## What I checked
- **Code.** I read every new wrapper.
  - The six React Bits files are unmodified apart from the licence header. They are scoped out of ESLint only, and TypeScript still checks them.
  - The pages stay server components. No component is passed across the server/client boundary.
  - Reduced motion is respected everywhere.
  - The evidence pack keeps a static verdict (`animate` defaults to false).
  - `THIRD_PARTY_NOTICES.md` and the README credit are present.
- **Checks.** Typecheck, lint, tests (128/128) and the build all pass.
- **Browser (Playwright with Chrome, local production build).**
  - Pages: `/`, `/feeder/demo` and `/feeder/other-field-test-outside-nigeria`, at 320, 375, 768 and 1366 px.
  - 0 px horizontal overflow and 0 console errors on every page and width.
  - Every split-flap board fits its container.
  - Once the count finishes, the verdict number reads 13.7, the same as the static value.
- **Live flip rehearsal on DEMO.**
  1. Registered a simulated demo sensor and sent "on". The board showed mint LIGHT ON.
  2. Sent "off". After 28.5 s the page's own 30-second refresh fired.
  3. The **same board element** (no remount) flipped tile by tile to coral LIGHT GONE.
  4. The screen-reader label changed from "Light on" to "Light gone", and the sensor-count line updated.
  5. I then reset DEMO with `npm run seed:demo -- --all`: 3 seed sensors, 6,891 readings, no rehearsal sensor left.

## Changes I made
1. **The feeder live board was too small on phones** (about 16 px tiles at 375 px), and it is the thing filmed on the phone.
   - Changed `StatusBoard` `fontSize` from `clamp(15px, 4.4vw, 28px)` to `clamp(18px, 7vw, 30px)`.
   - At 375 px the board now fills 259 of 343 px. At 320 px it fills 229 of 288 px.
2. **The hero board on phones** was also small. Changed its `fontSize` from `clamp(17px, 5.2vw, 40px)` to `clamp(18px, 6.2vw, 40px)`. At 320 px it now fills 200 of 288 px.
3. **The Threads background was almost invisible.**
   - Raised `opacity` from 0.45 to 0.6 and `brightness` from 0.9 to 1.
   - Made the desktop scrim fade to transparent behind the board (`lg:via-zinc-950/75 lg:to-transparent`).
   - The text column keeps its solid zinc-950 backing on desktop. On mobile the scrim is unchanged, and the hero text stays clearly readable in the screenshots.

## Notes
- In a throttled background tab (requestAnimationFrame at about 2 fps), the CountUp numbers roll slowly. The DOM and the screen-reader text hold the true value throughout, and normal tabs finish in about 1.2–1.6 s.
- The landing DEMO verdict counts only when scrolled into view (`trigger="view"`), so a full-page screenshot taken without scrolling can catch it at 0.0.
