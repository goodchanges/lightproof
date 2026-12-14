# Codex Task 11 — Visual polish with React Bits (landing page + feeder live board)

You are polishing LightProof in `E:\zura` (Windows, PowerShell, npm). Tasks 1–10 are done, reviewed, committed and live at https://lightproof-1imi.vercel.app. This task is **visual only**. Do **not** change any measurement or data logic: `src/lib/supply/*`, `src/lib/server/*`, `src/lib/letter.ts`, `src/lib/share.ts`, the API routes, the OG image routes, the sensor client and the database stay untouched.

**Goal:** make the landing page memorable, and make the filmed moment (the feeder board flipping to **LIGHT GONE**) look spectacular. It must stay fast on cheap Android phones on mobile data, honest and accessible. Claude researched [React Bits](https://reactbits.dev) and chose exactly the six components below. **Use only these, with the props given.** Do not add other effects, libraries or animations.

## Read first
1. `AGENTS.md`. This is Next.js 16.5. Before wiring client components into server pages, read the Server and Client Components guide in `node_modules/next/dist/docs/`.
2. `docs/superpowers/specs/2026-12-14-lightproof-design.md`: §3.1 (landing), §3.5 (feeder page), §7 (honesty), §11 (demo script: the board flip is filmed).
3. Current code:
   - Landing: `src/app/page.tsx` and `src/app/page.test.tsx`
   - Feeder: `src/components/feeder/LiveStatus.tsx`, `src/components/feeder/VerdictCard.tsx` and `src/components/feeder/AutoRefresh.tsx`
   - Shared: `src/components/SensorIllustration.tsx`, `src/components/SiteHeader.tsx`, `src/app/globals.css`, `src/lib/format.ts` (`formatHours` = `toFixed(1)`)

## 1. Bring in the components as source code
Do not run `shadcn init` and do not create a `components.json`. For each name below:
1. Download `https://reactbits.dev/r/<Name>-TS-TW.json`.
2. Write `files[0].content` to `src/components/reactbits/<Name>.tsx`.

| Name | Used for | npm dependency |
|---|---|---|
| `Threads` | hero background | none |
| `SplitFlapText` | hero board and feeder live board | none |
| `ElectricBorder` | frame around the hero board | none |
| `StarBorder` | primary call-to-action | none |
| `SpotlightCard` | DEMO preview card and how-it-works cards | none |
| `CountUp` | landing counters and feeder verdict number | `motion` |

- Install only `motion@^12.23.12`, the version CountUp's `dependencies` lists. **Do not install gsap, three, ogl or anything else.**
- Every file starts with `'use client';`. Directly **below** that line, insert:
  ```ts
  // From React Bits (https://reactbits.dev) by David Haz.
  // Licensed under MIT + Commons Clause, see THIRD_PARTY_NOTICES.md. Not covered by this repo's MIT licence.
  ```
- Otherwise leave the files unmodified.
- If `npm run lint` fails only inside these files, add `src/components/reactbits/**` to the ignores in `eslint.config.mjs` and say so in your report. Do not relax any rule for the rest of the project. `npm run typecheck` must still pass with these files included.
- Create `THIRD_PARTY_NOTICES.md` at the repo root. It must contain:
  - the full React Bits licence text, fetched from `https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md`
  - the six file paths
  - the source URL
- In `README.md` → Credits, add this line: "UI effects from [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause; see THIRD_PARTY_NOTICES.md)."

**Client/server boundary:** `src/app/page.tsx` and the feeder page stay **server components**.
- Every React Bits component is used only inside small client wrappers that you create under `src/components/landing/` or `src/components/feeder/`.
- Pass only plain data (strings, numbers, booleans, children) from server to client.
- **Never pass a component as a prop across the boundary.** For example, `StarBorder as={Link}` must live inside a client file that imports `Link` itself.

## 2. Landing page (`src/app/page.tsx`)
This is a visual upgrade, not a rewrite. Keep every existing section, sentence, link, `aria-*` attribute and `Suspense` fallback.

**Colours:**
- background: zinc-950 (`#09090b`)
- mint `#87c7a5`: light
- coral `#cb8a7c`: no light
- amber: DEMO only

### 2a. Full-bleed hero (layout change)
At present, everything sits inside `mx-auto max-w-[76rem] px-4 sm:px-8`. Restructure `Home()` like this:

```
<div className="flex min-h-full flex-col">                     // full width
  <div className="relative isolate overflow-hidden">            // hero band, full width
    <HeroBackground />                                          // client, absolute inset-0 -z-10
    <div className="mx-auto w-full max-w-[76rem] px-4 sm:px-8">
      <SiteHeader />
      <Hero />
    </div>
  </div>
  <div className="mx-auto w-full max-w-[76rem] px-4 sm:px-8">   // everything else exactly as now
    <main>…counters, preview, guide…</main> <footer/>
  </div>
</div>
```

- Keep exactly one `<main>`. It may start at the hero: if it does, put `<main>` around both blocks and leave `SiteHeader` outside it. Whichever structure you choose, `SiteHeader` must stay outside `<main>`.
- **Do not use `w-screen` or `100vw`.** They cause horizontal scrolling on Windows desktop browsers that show scrollbars.

### 2b. `HeroBackground` (`src/components/landing/HeroBackground.tsx`, client)
- A wrapper with `pointer-events-none absolute inset-0 -z-10 print:hidden` and `aria-hidden="true"`.
- **Layer 1: `Threads`.** Props:
  - `color="#87c7a5"`, `accentColor="#cb8a7c"`, `enableMouseInteraction={false}`
  - `amplitude={1.1}`, `distance={0.3}`, `thickness={0.5}`, `speed={0.35}`, `angle={-12}`
  - `brightness={0.9}`, `opacity={0.45}`
  - `lineCount` = **36 below 640 px, 64 at 640 px and above**. Decide this on the client with `matchMedia('(min-width: 640px)')`, and render `Threads` only after mount, so the server and client HTML match.
  - Before mount, and whenever WebGL2 is unavailable, the hero must look complete with the dark background and scrim alone.
- **Layer 2: readability scrim**, above Threads.
  - Mobile: `bg-gradient-to-b from-zinc-950/30 via-zinc-950/80 to-zinc-950`.
  - At `lg` and above: `bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/20`.
  - Plus a 96 px bottom fade into `zinc-950`, so the hero has no hard lower edge.
  - All hero text must meet **WCAG AA contrast** against the darkest and the lightest point behind it.

### 2c. Hero content (`Hero` in `page.tsx`, server)
- **Left column:** keep the eyebrow, the headline and the paragraph as they are. The headline is "You pay for 20 hours." in white and "Prove what you got." in mint.
  - The `<h1>` stays plain, server-rendered text. **Do not animate it**, because it is the LCP element.
- **Primary action:** render "Turn an old phone or laptop into a sensor" through a client `PrimaryCta` (`src/components/landing/PrimaryCta.tsx`).
  - It renders `StarBorder as={Link} href="/sensor" prefetch={false}`.
  - StarBorder sets its fill, text and radius through **props, not classes**: `backgroundColor="#87c7a5"`, `textColor="#09090b"`, `borderColor="rgba(255,255,255,0.35)"` and `radius={12}` (to match the current `rounded-xl`). Keep the current size, padding, font and arrow icon through `className`, with a minimum height of 56 px. Hover brightens it.
  - Star props: `color="#ffffff"`, `trailColor="#ffffff"`, `glow={0.8}`, `duration={6}`, `hover="brighten"`, `clickPulse`. The trail is white, because a mint trail would be invisible on the mint fill.
  - It must render a real `<a>`, with a visible focus ring when tabbed to.
  - Keep "Report light now", "Find your feeder" and "Try the demo →" exactly as they are.
- **Right column:** a `HeroBoard` (`src/components/landing/HeroBoard.tsx`, client). It replaces `<SensorIllustration />` in the hero.
  - Do not delete `SensorIllustration.tsx` if anything still imports it. If nothing does, delete it.
  - **Frame:** `ElectricBorder` with `color="#87c7a5"`, `speed={0.6}`, `chaos={0.35}`, `strands={2}`, `intensity={0.6}`, `glow={0.5}`, `borderRadius={24}`, `interactive={false}`. Inside the frame, a panel with `rounded-[24px] bg-[#0d0d10] p-5 sm:p-7`.
  - **Caption row:** monospace, `text-xs`, uppercase, `tracking-widest`, zinc-400.
    - Left: "Feeder status".
    - Right: a small mint dot with `motion-safe:animate-pulse`, then the word "illustration". This is the honesty label: this board is not live data.
  - **Board:** `SplitFlapText` with these props:
    - `words={["LIGHT ON", "LIGHT GONE", "PROOF READY"]}`, `padTo={11}`, `charset="alpha"`, `align="left"`
    - `flipDuration={0.1}`, `stagger={0.045}`, `cycleDelay={2600}`
    - `tileColor="#17171c"`, `textColor="#f4f4f5"`, `tileRadius={6}`, `glare={0.15}`, `tileStyle="board"`
    - `fontSize="clamp(17px, 5.2vw, 40px)"`, `gap="clamp(3px, 0.7vw, 6px)"`
    - `aria-hidden="true"`
  - Next to the board, add an `sr-only` sentence: "Illustration: a feeder board switching between light on, light gone and proof ready."
  - **Under the board:** one zinc-400 line with a mint link: "Every feeder page has a live board. **See the demo feeder →**", linking to `/feeder/demo` with `prefetch={false}`.
  - **The 11-tile board must fit inside the frame at 320 px** with no clipped tiles and no horizontal overflow. If it doesn't, reduce the `fontSize` clamp's minimum. Do not reduce `padTo`.

### 2d. Live counters (`Counters`)
- Render each number through a client `CounterNumber` (`src/components/landing/CounterNumber.tsx`) that takes `value: number` and `decimals: 0 | 1`.
  - It renders `<span aria-hidden="true"><CountUp to={value} decimals={decimals} duration={1.6} trigger="view" /></span>`, followed by `<span className="sr-only">{text}</span>`.
  - `text` is `value.toFixed(decimals)`. For outage hours, that is identical to `formatHours`.
  - If `value === 0`, render plain text with no animation.
- The final visible number must equal the real value exactly. Never animate to a value that differs from what the server loaded.
- Keep the same classes as now (`font-mono … tabular-nums`) so the layout doesn't jump while counting.

### 2e. See it working (DEMO preview)
- Wrap the existing preview card, the `div.overflow-hidden.rounded-2xl` element, in `SpotlightCard`. Use a client wrapper if needed, passing the card as `children`.
- Props: `spotlightColor="rgba(135,199,165,0.30)"`, `intensity={0.18}`, `spotlightSize={320}`, `borderGlow={0.5}`, `theme="dark"`, `className="rounded-2xl"`.
- Keep the DEMO banner, `VerdictCard`, `DayChart` and the "Open the demo feeder →" link unchanged and visible. `VerdictCard` here gets `animate` (see §3b).

### 2f. How it works
- Inside each existing `<li>`, wrap the `li`'s content in `SpotlightCard` with the same props as §2e, plus `spotlightSize={220}` and `className="h-full rounded-2xl p-5 sm:p-6"`.
- Keep the `<ol>`/`<li>` semantics. The card goes **inside** the `li`.

### 2g. Section reveals
- Create a client `Reveal` (`src/components/landing/Reveal.tsx`) using `motion/react`:
  - `initial={{ opacity: 0, y: 16 }}`, `whileInView={{ opacity: 1, y: 0 }}`
  - `transition={{ duration: 0.5, ease: "easeOut" }}`, `viewport={{ once: true, amount: 0.2 }}`
  - If `useReducedMotion()` is true, render children with no motion at all.
- Apply it to the counters, "See it working", "How it works" and "What this is, and isn't".
- **Never apply it to the hero or the `Suspense` fallbacks.**
- Content must be in the server HTML. `Reveal` only animates opacity and position, so text stays in the DOM for search engines and screen readers.

## 3. Feeder page (the filmed moment)

### 3a. Live board (`src/components/feeder/LiveStatus.tsx`)
- Keep `LiveStatus` a server component. Inside it, replace the coloured dot-and-word line with a client `StatusBoard` (`src/components/feeder/StatusBoard.tsx`) that takes `state: "on" | "off" | "unknown"`.
- `StatusBoard` renders `SplitFlapText` with these props:
  - `text`: `"LIGHT ON"` (on), `"LIGHT GONE"` (off) or `"UNKNOWN"` (unknown)
  - `loop={false}`, `intro={false}`, `padTo={10}`, `charset="alpha"`, `align="left"`
  - `flipDuration={0.1}`, `stagger={0.05}`, `tileColor="#17171c"`, `tileRadius={5}`, `glare={0.12}`
  - `textColor`: `#87c7a5` (on), `#cb8a7c` (off) or `#d4d4d8` (unknown)
  - `fontSize="clamp(15px, 4.4vw, 28px)"`, `aria-hidden="true"`
- Export the mapping as a pure function `statusBoardFace(state): { text: string; color: string }` so it can be tested.
- **Behaviour Claude verified in the component source:**
  - With `intro={false}` the first render shows the word immediately, with no flip on page load.
  - When `text` changes, the board flips from the old word to the new one.
  - `AutoRefresh` calls `router.refresh()` every 30 s. **`StatusBoard` must keep the same React identity across refreshes:** no `key` that changes with state, and no remount. That way, a refresh that changes the state flips the board on screen.
  - Do not change `AutoRefresh`.
- **Keep the accessible text.** The existing `section` keeps `aria-live="polite"` and `aria-label="Current supply"`, and contains `<span className="sr-only">{label}</span>`, where `label` is "Light on", "Light gone" or "Unknown". Tests and screen readers keep working.
- Keep the "since HH:MM WAT · N sensors online" line exactly as it is now.
- The board must fit at 320 px. Within the current flex layout it may sit below the feeder name on mobile, as `LiveStatus` already does.

### 3b. Verdict number (`VerdictCard`)
- Add an optional prop `animate?: boolean`, default `false`.
- When `animate` is true and the verdict is `kept` or `broken`, render the big hours number with a client `VerdictNumber`. It uses `CountUp` with `to={averageHours rounded to 1 decimal}`, `decimals={1}`, `duration={1.2}` and `trigger="view"`, inside `aria-hidden`, plus an `sr-only` `formatHours(averageHours)`.
- When `animate` is false, the output is **byte-for-byte what it is today**.
- Pass `animate` **only** from `src/app/feeder/[slug]/page.tsx` and the landing DEMO preview. **Never pass it from the evidence pack**, which must print static numbers.

## 4. Hard rules
- **Performance.**
  - Effects are client-only leaf components. Server pages stay server components.
  - Text must never wait for an effect: the hero heading, paragraph and buttons appear in the server HTML.
  - The WebGL components already pause when off-screen or when the tab is hidden. Keep that.
  - Measure the landing route's first-load JavaScript before and after your change (the `next build` output, or the gzipped size of the chunks `/` loads in `.next/static`). **The increase must be under 90 KB gzipped.** Report both numbers.
- **Reduced motion** (`prefers-reduced-motion: reduce`):
  - Threads and ElectricBorder render a static frame or nothing.
  - Split-flap boards show their word with no flipping. The hero board shows "LIGHT ON" and stays on it.
  - CountUp shows the final value.
  - `Reveal` does not move.
  - The StarBorder star stays still.
  - Verify all of this in Playwright with `reducedMotion: 'reduce'`.
- **No WebGL2.** In a Playwright run, make `HTMLCanvasElement.prototype.getContext` return `null` for `webgl2`. The landing page must still look complete and show no console errors.
- **Print.** Every effect wrapper has `print:hidden`, or renders plain content in print. The evidence pack is unchanged.
- **Honesty.** The hero board is labelled "illustration". No number anywhere differs from the server data. DEMO stays amber and labelled.
- **No layout shift.** Reserve the board and counter sizes so nothing jumps when client code mounts.
- **Accessibility.**
  - Every new link or button has a visible mint focus ring.
  - Every target is at least 44 px.
  - Decorative effects are `aria-hidden`.
  - Text contrast is AA or better.

## 5. Tests (Vitest)
- `src/app/page.test.tsx`: keep it passing. Mock `src/components/reactbits/*` and `motion/react` if the Node test environment needs it. Add tests for:
  - the hero `<h1>` text is present
  - the "illustration" label is present
  - the sr-only counter values equal the real counters (for example `sensorsOnline: 3` renders `3`, and `outageHours: 12.34` renders `12.3`)
  - the "See the demo feeder" link points to `/feeder/demo`
- `src/components/feeder/StatusBoard.test.ts`: `statusBoardFace("on" | "off" | "unknown")` returns the three exact words and colours from §3a.
- A `VerdictCard` test: with `animate` false (the default), the output contains no CountUp markup and still shows `formatHours(averageHours)`.

## 6. Manual check (read-only)
- Never open, print or copy `.env.local`. Make no database writes. Do not run `seed:demo`.
- Run the production build locally (`npm run build`, then `next start`) and check in Chrome with Playwright at **320, 375, 768 and 1366 px**:
  - `/`
  - `/feeder/demo`
  - `/feeder/other-field-test-outside-nigeria`
  - `/feeder/demo/evidence` (use print emulation)
- For each page and width, record:
  - horizontal overflow (must be 0)
  - console errors (must be 0)
  - whether the hero or live board fits without clipped tiles
  - hero text contrast
- Also record:
  - reduced-motion behaviour
  - the no-WebGL2 fallback
  - the JS size before and after
- **Flip check without the database:** create a temporary Playwright fixture page that renders `StatusBoard` with `state="on"` and switches it to `"off"` after 2 s, then confirm the tiles flip to LIGHT GONE in coral. **Delete the fixture before you finish**, and confirm it is deleted in your report.
- Save 2 screenshots of the new landing page for Claude: `docs/codex/reports/11-landing-1366.png` and `docs/codex/reports/11-landing-375.png`. These are review evidence only; do not replace `docs/screenshots/*`.

## Rules
- Do **not** commit, push or rewrite git history.
- Do not edit `docs/` except your report and the two review screenshots.
- If something here is impossible or clearly wrong (for example, a prop that doesn't exist in the downloaded source), do the closest safe thing and list it under **Deviations**.

## Done when
- `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` all pass.
- The six components are in `src/components/reactbits/` with the header.
- `THIRD_PARTY_NOTICES.md` and the README credit exist.
- Every manual check is recorded.

## Report
Create `docs/codex/reports/11-reactbits-polish.md` with these sections:
- **Summary**
- **Files created/changed**
- **Commands run**, with results
- **Manual check**: a table of page × width
- **JS size before/after**
- **Deviations** ("None" if there are none)
- **Open questions / risks**
