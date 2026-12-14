import Link from "next/link";
import { cache, Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { DayChart } from "@/components/feeder/DayChart";
import { DemoBanner } from "@/components/feeder/DemoBanner";
import { VerdictCard } from "@/components/feeder/VerdictCard";
import { CounterNumber } from "@/components/landing/CounterNumber";
import { HeroBackground } from "@/components/landing/HeroBackground";
import { HeroBoard } from "@/components/landing/HeroBoard";
import { PrimaryCta } from "@/components/landing/PrimaryCta";
import { Reveal } from "@/components/landing/Reveal";
import { Spotlight } from "@/components/landing/Spotlight";
import { DEMO_FEEDER_SLUG } from "@/lib/constants";
import { loadCounters, loadFeederView } from "@/lib/server/feeders";

export const dynamic = "force-dynamic";

const requestTime = cache(() => Date.now());
const secondary = "flex min-h-12 items-center justify-center rounded-xl border border-zinc-700 px-2 text-center text-sm font-medium text-zinc-100 hover:bg-zinc-800 sm:px-4 sm:text-base";
const textLink = "inline-flex min-h-11 items-center rounded-md text-sm font-medium text-[#87c7a5] hover:underline";
const heading = "text-2xl font-semibold tracking-tight sm:text-3xl";

function Hero() {
  return (
    <section aria-labelledby="pitch" className="grid items-center gap-6 py-11 sm:py-16 lg:grid-cols-[minmax(0,1fr)_29rem] lg:py-20">
      <div>
        <p className="flex items-center gap-3 font-mono text-xs tracking-widest text-[#87c7a5] uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-current" />
          Band A electricity, measured
        </p>
        <h1 id="pitch" className="mt-5 text-[clamp(2.125rem,9.9vw,4rem)] leading-[1.07] font-semibold tracking-[-0.045em] text-balance text-zinc-50 lg:text-[clamp(3.25rem,5.15vw,4.25rem)]">
          You pay for 20 hours.{" "}
          <span className="block text-[#87c7a5]">Prove what you got.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-zinc-300 sm:mt-6 sm:text-lg">
          LightProof turns an old phone or laptop on charge into a power sensor, so your street gets independent proof of how many hours of light it really gets.
        </p>
        <div className="mt-7 grid max-w-md grid-cols-2 gap-3 sm:mt-8 sm:w-fit sm:max-w-none sm:grid-cols-[auto_auto_auto]">
          <PrimaryCta />
          <Link href="/report" prefetch={false} className={secondary}>Report light now</Link>
          <Link href="/feeders" prefetch={false} className={secondary}>Find your feeder</Link>
          <Link href="/sensor?demo=1" prefetch={false} className={`${textLink} col-span-full justify-center sm:col-span-1 sm:px-1`}>Try the demo →</Link>
        </div>
      </div>
      <HeroBoard />
    </section>
  );
}

async function Counters() {
  const { sensorsOnline, feedersTracked, outageHours } = await loadCounters(requestTime());
  const number = "font-mono text-2xl font-medium tracking-tight text-zinc-100 tabular-nums sm:text-3xl";
  return (
    <Reveal>
      <section aria-label="Live counters" className="grid grid-cols-2 gap-y-3 border-y border-zinc-800 py-6 text-sm text-zinc-300 sm:grid-cols-[1fr_1fr_1.4fr] sm:py-8 lg:text-base">
        <p className="flex flex-wrap items-center gap-x-2">
          <span className={number}><CounterNumber value={sensorsOnline} decimals={0} /></span>
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="size-2 rounded-full bg-[#87c7a5] ring-4 ring-[#87c7a5]/10 motion-safe:animate-pulse" />
            {sensorsOnline === 1 ? "sensor" : "sensors"} online
          </span>
        </p>
        <p className="flex flex-wrap items-center gap-x-2 border-l border-zinc-800 pl-5 lg:pl-10">
          <span className={number}><CounterNumber value={feedersTracked} decimals={0} /></span> {feedersTracked === 1 ? "feeder" : "feeders"} tracked
        </p>
        <p className="col-span-full flex flex-wrap items-center gap-x-2 sm:col-span-1 sm:border-l sm:border-zinc-800 sm:pl-5 lg:pl-10">
          <span className={number}><CounterNumber value={outageHours} decimals={1} /></span> hours of outages logged this week
        </p>
      </section>
    </Reveal>
  );
}

const steps = [
  {
    title: "Plug in an old phone or laptop",
    detail: "Open LightProof in Chrome or Edge, pick your feeder, leave it charging.",
    icon: <path d="M10 4h16a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM15 8h6m-6 24h6m-3 4v2a5 5 0 0 0 5 5h10a6 6 0 0 0 6-6v-6m-4-9h8v5a4 4 0 0 1-8 0zm2 0v-5m4 5v-5" />,
  },
  {
    title: "It notices when the light goes",
    detail: "When the socket loses power, the device switches to battery. LightProof records the minute.",
    icon: <path d="M4 24h10l5-13 7 26 5-18 3 5h10M8 15V9a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v6m0 18v6a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-6" />,
  },
  {
    title: "Get proof, not guesses",
    detail: "Hours per day, every outage, and a printable complaint letter when the promise is broken.",
    icon: <path d="M11 5h18l9 9v26a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm17 0v10h10M15 34h16m-16-6v-4m7 4V17m7 11v-7" />,
  },
];

function Guide() {
  return (
    <>
      <Reveal>
        <section className="py-12 sm:py-16" aria-labelledby="steps">
          <h2 id="steps" className={heading}>How it works</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-6">
            {steps.map(({ title, detail, icon }) => (
              <li key={title}>
                <Spotlight step>
                  <div className="grid grid-cols-[auto_1fr] items-start gap-x-4 sm:block">
                    <svg aria-hidden="true" className="row-span-2 mb-4 text-[#87c7a5]" width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      {icon}
                    </svg>
                    <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 leading-relaxed text-zinc-400">{detail}</p>
                  </div>
                </Spotlight>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>
      <Reveal>
        <section aria-labelledby="limitations" className="grid gap-5 border-t border-zinc-800 py-10 sm:py-14 lg:grid-cols-[1fr_2fr]">
          <h2 className={heading} id="limitations">What this is, and isn&apos;t</h2>
          <ul className="list-disc space-y-3 pl-5 leading-relaxed text-zinc-300 marker:text-[#87c7a5]">
            <li>Independent evidence, not an official meter record.</li>
            <li>Sensing needs a battery and a Chromium browser such as Chrome or Edge. iPhones, iPads and desktops without batteries can only report manually.</li>
            <li>Generator, inverter or solar power can mask an outage. The grid-only checklist and a majority vote across sensors help reduce this risk.</li>
            <li>If a battery dies during an outage, those minutes are left out. This can raise the average in the DisCo’s favour.</li>
          </ul>
        </section>
      </Reveal>
    </>
  );
}

async function DemoPreview() {
  const demo = await loadFeederView(DEMO_FEEDER_SLUG, requestTime());
  if (!demo) return null;
  return (
    <Reveal>
      <section aria-labelledby="preview" className="border-b border-zinc-800 py-10 sm:py-14">
        <h2 className={heading} id="preview">See it working</h2>
        <div className="mt-6">
          <Spotlight>
            <div className="overflow-hidden rounded-2xl border border-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 px-5 py-4 sm:px-7 lg:px-8">
                <DemoBanner />
                <Link href="/feeder/demo" prefetch={false} className={`${textLink} order-last`}>Open the demo feeder →</Link>
              </div>
              <div className="grid divide-y divide-zinc-800 lg:grid-cols-[2fr_3fr] lg:divide-x lg:divide-y-0">
                <VerdictCard animate verdict={demo.supply.verdict} confidence={demo.supply.confidence} bandMismatch={demo.bandMismatch} />
                <DayChart days={demo.supply.days} bandMinimum={demo.supply.verdict.bandMinimum} />
              </div>
            </div>
          </Spotlight>
        </div>
      </section>
    </Reveal>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <div className="relative isolate overflow-hidden">
        <HeroBackground />
        <div className="mx-auto w-full max-w-[76rem] px-4 sm:px-8">
          <SiteHeader />
          <Hero />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[76rem] px-4 sm:px-8">
        <main>
          <Suspense fallback={
            <p role="status" className="flex min-h-32 items-center border-y border-zinc-800 text-sm text-zinc-400 sm:min-h-26">
              Loading live counters…
            </p>
          }>
            <Counters />
          </Suspense>
          <Suspense fallback={
            <p role="status" className="min-h-96 border-b border-zinc-800 py-10 text-sm text-zinc-400">
              Loading the demo feeder…
            </p>
          }>
            <DemoPreview />
          </Suspense>
          <Guide />
        </main>
        <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-800 py-6 text-sm text-zinc-400">
          <p className="w-full sm:mr-auto sm:w-auto">Built for Zura Hack: Beta Edition</p>
          <a className={textLink} href="https://github.com/goodchanges/lightproof">Source code</a>
          <p>All times in WAT</p>
        </footer>
      </div>
    </div>
  );
}
