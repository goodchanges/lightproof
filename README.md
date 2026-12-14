# LightProof

**You pay for 20 hours. Prove what you got.**

LightProof turns a charging phone or laptop into a power sensor so neighbours in Nigeria can build an independent record of electricity supply on their feeder.

[Live app](https://lightproof-1imi.vercel.app) · [Demo feeder](https://lightproof-1imi.vercel.app/feeder/demo) · [Try sensing](https://lightproof-1imi.vercel.app/sensor?demo=1)

## The problem

Band A customers pay Nigeria’s highest electricity tariff for a promise of at least 20 hours of supply per day, averaged over a week. When the light goes out, a household can tell its electricity distribution company (DisCo) what happened. The harder question is how many hours the whole street received that week. Customers lack an independent record to check against the DisCo’s figures.

## How it works

1. **Plug in an old phone or laptop.** Open LightProof in Chrome or Edge, pick your feeder and leave the device charging on a grid-only socket.
2. **It notices when the light goes.** When the socket loses power, the device switches to battery. LightProof records the minute.
3. **Get proof, not guesses.** Check the daily hours and outage log. If the measured supply falls short, print a complaint letter with the record.

The browser’s Battery Status API sends a `chargingchange` event when charging starts or stops. The engine takes a majority vote across reporting sensors each minute. A reading expires after 15 minutes. Ties and quiet minutes are left out, which can favour the DisCo during a long outage.

A complete day needs at least **80% coverage**. LightProof estimates daily hours by multiplying the share of covered minutes with power by 24. A verdict needs at least **3 of the last 7 complete days** to qualify. It compares the average of those qualifying days with the band minimum. All days and times use West Africa Time (WAT).

## What you can do

| Action | What happens |
| --- | --- |
| [Run a sensor](https://lightproof-1imi.vercel.app/sensor) | Keep the browser window open and the device charging. Tap **Pause** before unplugging it on purpose. |
| [Report light](https://lightproof-1imi.vercel.app/report) | Tap **Light don go / Light don come**. Neighbour reports mark the timeline without changing measured hours. |
| [Find your feeder](https://lightproof-1imi.vercel.app/feeders) | Search by name or DisCo. Feeders with the largest measured shortfall appear first. |
| [Read a feeder page](https://lightproof-1imi.vercel.app/feeder/demo) | See the current status, daily chart, coverage, timeline and outage log. |
| [Print an evidence pack](https://lightproof-1imi.vercel.app/feeder/demo/evidence) | Save the last seven complete days as a PDF. A complaint letter appears only for a broken promise. |
| Share a feeder | **Share on X** opens a draft with the feeder link. The preview card shows the comparison or says when there is too little data. |

## Screenshots

These screenshots come from the deployed app. The DEMO feeder’s synthetic week shows how a shortfall appears on the dashboard and in the evidence pack.

![LightProof landing page with the three actions and live counters](docs/screenshots/landing.png)

![DEMO feeder comparing 13.7 hours per day with the 20-hour Band A promise](docs/screenshots/feeder-demo.png)

![DEMO evidence pack with its reporting period, coverage and Download PDF button](docs/screenshots/evidence-demo.png)

| Feeder on a phone | Manual reporting |
| --- | --- |
| ![Mobile DEMO feeder verdict and daily supply chart](docs/screenshots/feeder-demo-mobile.png) | ![Mobile feeder picker with Light don go and Light don come buttons](docs/screenshots/report-mobile.png) |

## Honesty and limitations

- The measurements provide independent evidence. They do not replace an official meter record.
- Sensing needs a battery and a Chromium browser such as Chrome, Edge, Opera or Samsung Internet on an Android phone, laptop or Chromebook. iPhones and iPads can only report manually. A desktop without a battery cannot sense power.
- A generator, inverter or solar installation can keep the socket on during a grid outage. The grid-only checklist and majority voting across sensors reduce that risk.
- If a battery dies during a long outage, the missing minutes are left out. This can raise the measured average in the DisCo’s favour.

**DEMO data is synthetic and always labelled.** The directory and live counters exclude it. The separate field test is outside Nigeria and says nothing about electricity supply in Nigeria.

## Privacy

LightProof requires no account. The application database stores no personal names, phone numbers, street addresses, GPS coordinates or IP addresses. Feeder names are public. A manual report uses a random device key to limit repeat submissions.

The sensor keeps its token in the device’s browser. The server stores only a SHA-256 hash of that token. Optional customer details in the evidence pack stay in the browser and disappear on reload. LightProof never receives them. A letter you copy or print includes the details you enter.

## Run it locally

Use **Node.js 24** and npm, or Node.js 22.13+ on the 22.x line. The Next.js baseline is Node 20+ (20.9 or later), but the locked Supabase client requires Node 22 or newer and ESLint requires at least 22.13 on that line.

1. Install the dependencies from the repository root and create a local configuration file. In PowerShell, the copy command below preserves any existing file.

   ```powershell
   npm install
   if (-not (Test-Path -LiteralPath .env.local)) {
     Copy-Item -LiteralPath .env.example -Destination .env.local
   }
   ```

2. Set these variables in `.env.local` for a fresh development project. Keep that file private.

   | Variable | Value |
   | --- | --- |
   | `SUPABASE_URL` | Your development project’s Supabase URL |
   | `SUPABASE_SECRET_KEY` | Its server-only secret key |
   | `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` |

3. Run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) in the Supabase SQL editor. It creates the tables and the DEMO feeder.
4. Start the development server and open [localhost:3000](http://localhost:3000).

   ```powershell
   npm run dev
   ```

5. To populate synthetic history, use a second terminal in the same folder. **Use a development database.** The `--all` option replaces all existing DEMO sensors and their readings, including devices registered through the demo screen.

   ```powershell
   npm run seed:demo -- --all
   ```

Run all four checks from the repository root.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

## Project structure

```text
src/app/          Pages, HTTP endpoints and social preview images
src/lib/supply/   Minute-by-minute supply engine, verdicts and tests
src/lib/sensor/   Battery events, local queue and uploads
src/lib/server/   Database access, sensor authentication and reports
scripts/          DEMO history setup
supabase/         Database migrations
docs/             Design, plan, prompts, reports, reviews and screenshots
```

## Roadmap

- Build a native Android sensor that works with the screen off.
- Give estates and residents’ associations dashboards for their feeders.
- Let customers select a billing month for an evidence pack.
- Add data exports for journalists and regulators.
- Recruit more sensor hosts in Nigeria to cover more feeders.

## Built for Zura Hack: Beta Edition

December 2026 · Social impact track

**Team** — Ayush Kumar Verma

## Credits

- **Application** — Next.js, React, TypeScript, Tailwind CSS, Supabase (`@supabase/supabase-js`), Zod and Geist through `next/font` and `next/og`.
- UI effects from [React Bits](https://reactbits.dev) by David Haz (MIT + Commons Clause; see THIRD_PARTY_NOTICES.md).
- **Development and testing** — Vitest, tsx and ESLint. Playwright was used only for screenshots and quality checks.
- **Claude (Anthropic)** developed the idea, design, implementation plan and every task prompt, and reviewed the code.
- **Codex (OpenAI)** implemented each task.
- **Process** — [Task prompts](docs/codex/prompts/), [Codex reports](docs/codex/reports/) and [Code reviews](docs/codex/reviews/).
- **Band A supply rules** — Nigerian Electricity Regulatory Commission (NERC).

## License

[MIT](LICENSE) © 2026 Ayush Kumar Verma.
